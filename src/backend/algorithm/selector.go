package algorithm

import (
	"regexp"
	"strings"

	"tubes2/backend/parser"
)

// MatchSelector mencocokkan node dengan selector yang mendukung
// kombinasi tag / .class / #id / [attr] / [attr=value] dalam satu simple selector
// dan grouping via koma ("h1, .card"). Ini sengaja dibuat selaras dengan
// implementasi matchSelector/matchSingle di frontend src/lib/parser.js.
//
// Kombinator (space, >, +, ~) belum didukung; itu bisa jadi extension nanti
// kalau spesifikasi tubes memintanya.
func MatchSelector(node *parser.JSONNode, selector string) bool {
	sel := strings.TrimSpace(selector)
	if sel == "" || node == nil {
		return false
	}
	for _, part := range strings.Split(sel, ",") {
		if matchSingle(node, strings.TrimSpace(part)) {
			return true
		}
	}
	return false
}

var tokenRe = regexp.MustCompile(`([a-zA-Z][\w-]*)|\.([\w-]+)|#([\w-]+)|\[([^\]]+)\]`)

func matchSingle(node *parser.JSONNode, sel string) bool {
	if sel == "" {
		return false
	}
	tokens := tokenRe.FindAllString(sel, -1)
	if len(tokens) == 0 {
		return false
	}
	classes := strings.Fields(node.Attrs["class"])
	for _, t := range tokens {
		switch {
		case strings.HasPrefix(t, "."):
			if !contains(classes, t[1:]) {
				return false
			}
		case strings.HasPrefix(t, "#"):
			if node.Attrs["id"] != t[1:] {
				return false
			}
		case strings.HasPrefix(t, "["):
			inner := t[1 : len(t)-1]
			key, value, hasEq := splitAttr(inner)
			if !hasEq {
				if _, ok := node.Attrs[key]; !ok {
					return false
				}
			} else if node.Attrs[key] != value {
				return false
			}
		default:
			if !strings.EqualFold(node.Tag, t) {
				return false
			}
		}
	}
	return true
}

func splitAttr(inner string) (key, value string, hasEq bool) {
	eq := strings.Index(inner, "=")
	if eq < 0 {
		return strings.TrimSpace(inner), "", false
	}
	key = strings.TrimSpace(inner[:eq])
	raw := strings.TrimSpace(inner[eq+1:])
	raw = strings.Trim(raw, `"'`)
	return key, raw, true
}

func contains(list []string, s string) bool {
	for _, v := range list {
		if v == s {
			return true
		}
	}
	return false
}
