package api

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"
	"time"

	"tubes2/backend/algorithm"
	"tubes2/backend/parser"
)

type SearchRequest struct {
	HTML      string `json:"html"`
	URL       string `json:"url"`
	Selector  string `json:"selector"`
	Algorithm string `json:"algorithm"` // "bfs" | "dfs"
	TopN      int    `json:"topN"`
}

type SearchResponse struct {
	Tree      *parser.JSONNode       `json:"tree"`
	Traversal *algorithm.TraversalLog `json:"traversal"`
}

type ErrorResponse struct {
	Error string `json:"error"`
}

// NewRouter memasang semua handler HTTP dan mengembalikan http.Handler
// yang siap di-serve. Di-split begini supaya gampang di-compose dengan
// middleware lain (logging, metrics, dsb) kalau nanti diperlukan.
func NewRouter() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/health", withCORS(handleHealth))
	mux.HandleFunc("/api/search", withCORS(handleSearch))
	mux.HandleFunc("/api/parse", withCORS(handleParse))
	return mux
}

func handleHealth(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

// handleParse: HTML -> DOM JSON (tanpa traversal).
// Berguna kalau frontend cuma mau refresh pohon tanpa rerun searching.
func handleParse(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var req SearchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json: "+err.Error())
		return
	}
	html, err := resolveHTML(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	tree := parser.ToJSON(parser.MakeDomTree(html))
	writeJSON(w, http.StatusOK, map[string]any{"tree": tree})
}

// handleSearch: HTML + selector + algo -> { tree, traversal }.
// Ini endpoint utama yang dipanggil frontend setelah user klik "Run".
func handleSearch(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		writeError(w, http.StatusMethodNotAllowed, "method not allowed")
		return
	}
	var req SearchRequest
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json: "+err.Error())
		return
	}
	if req.Algorithm == "" {
		req.Algorithm = "bfs"
	}
	if req.Algorithm != "bfs" && req.Algorithm != "dfs" {
		writeError(w, http.StatusBadRequest, "algorithm must be 'bfs' or 'dfs'")
		return
	}
	html, err := resolveHTML(req)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	tree := parser.ToJSON(parser.MakeDomTree(html))
	traversal := algorithm.Search(tree, req.Selector, req.Algorithm, req.TopN)
	writeJSON(w, http.StatusOK, SearchResponse{Tree: tree, Traversal: traversal})
}

// resolveHTML memilih source: body HTML mentah atau fetch dari URL.
// Fetch dibatasi timeout & ukuran supaya handler tidak bisa dipakai
// sebagai SSRF amplifier.
func resolveHTML(req SearchRequest) (string, error) {
	if strings.TrimSpace(req.HTML) != "" {
		return req.HTML, nil
	}
	if strings.TrimSpace(req.URL) == "" {
		return "", errorf("either 'html' or 'url' must be provided")
	}
	client := &http.Client{Timeout: 8 * time.Second}
	resp, err := client.Get(req.URL)
	if err != nil {
		return "", errorf("fetch failed: " + err.Error())
	}
	defer resp.Body.Close()
	const maxBytes = 4 << 20 // 4 MB
	body, err := io.ReadAll(io.LimitReader(resp.Body, maxBytes))
	if err != nil {
		return "", errorf("read body failed: " + err.Error())
	}
	return string(body), nil
}

func writeJSON(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, ErrorResponse{Error: msg})
}

// withCORS mengizinkan frontend Vite (localhost:5173) memanggil API
// saat dev. Di production sebaiknya diganti dengan whitelist eksplisit.
func withCORS(h http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "POST, GET, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		h(w, r)
	}
}

type stringError string

func (e stringError) Error() string { return string(e) }

func errorf(s string) error { return stringError(s) }
