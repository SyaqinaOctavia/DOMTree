package algorithm

// Step adalah satu event di dalam traversal log.
// Satu Step direncanakan kecil & flat agar frontend bisa langsung
// memutar animasinya frame-by-frame tanpa preprocessing.
//
// Type yang dipakai:
//   - "visit"    : node dipop dari frontier dan diinspeksi.
//   - "enqueue"  : anak-anak node didorong ke frontier (BFS: queue, DFS: stack).
//   - "match"    : node lulus pencocokan selector (emit setelah "visit").
//   - "skip"     : node tidak cocok — opsional, dipakai untuk highlight "dilewati".
//   - "done"     : traversal selesai (karena topN tercapai atau frontier kosong).
//
// ElapsedMs = waktu relatif sejak traversal dimulai, bukan timestamp absolut,
// supaya animasi bisa diputar kapanpun tanpa kebingungan zona waktu.
type Step struct {
	Type       string   `json:"type"`
	NodeID     string   `json:"nodeId,omitempty"`
	ParentID   string   `json:"parentId,omitempty"`
	Depth      int      `json:"depth,omitempty"`
	Frontier   []string `json:"frontier"`
	MatchCount int      `json:"matchCount"`
	ElapsedMs  float64  `json:"elapsedMs"`
}

// TraversalLog adalah payload lengkap yang dikirim bersama DOM tree ke frontend.
// VisitedOrder berisi urutan nodeId yang dipop (redundan dengan Steps tapi
// lebih efisien kalau frontend cuma butuh daftar akhir visited).
type TraversalLog struct {
	Algorithm    string   `json:"algorithm"`
	Selector     string   `json:"selector"`
	TopN         int      `json:"topN"`
	DurationMs   float64  `json:"durationMs"`
	NodeCount    int      `json:"nodeCount"`
	VisitedCount int      `json:"visitedCount"`
	MatchCount   int      `json:"matchCount"`
	Steps        []Step   `json:"steps"`
	Matches      []string `json:"matches"`
	VisitedOrder []string `json:"visitedOrder"`
}
