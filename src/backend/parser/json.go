package parser

import (
	"encoding/json"
	"fmt"
	"strings"
)

// JSONNode adalah bentuk DOM node yang dikirim ke frontend.
// Shape ini sengaja dibuat mirror dengan parser.js di frontend agar
// kedua sisi (mock lokal & hasil dari backend) bisa dipakai bergantian.
type JSONNode struct {
	ID       string            `json:"id"`
	Tag      string            `json:"tag"`
	Attrs    map[string]string `json:"attrs"`
	Text     string            `json:"text"`
	Depth    int               `json:"depth"`
	Children []*JSONNode       `json:"children"`
}

// ToJSON mengubah *Node internal menjadi *JSONNode siap-serialize.
// Text nodes (NodeType TEXTNODE) digabung menjadi field `text` milik
// elemen induknya — sama dengan perilaku DOMParser di frontend.
// ID auto-generate "n0", "n1", ... dalam urutan pre-order agar cocok
// dengan id yang dipakai di traversal log.
func ToJSON(root *Node) *JSONNode {
	if root == nil {
		return nil
	}
	counter := 0
	var walk func(n *Node, depth int) *JSONNode
	walk = func(n *Node, depth int) *JSONNode {
		if n == nil || n.Type != ELEMENTNODE {
			return nil
		}
		id := fmt.Sprintf("n%d", counter)
		counter++

		var textParts []string
		children := make([]*JSONNode, 0, len(n.Childs))
		for _, c := range n.Childs {
			if c == nil {
				continue
			}
			if c.Type == TEXTNODE {
				if s := strings.TrimSpace(c.Content); s != "" {
					textParts = append(textParts, s)
				}
				continue
			}
			if cj := walk(c, depth+1); cj != nil {
				children = append(children, cj)
			}
		}

		attrs := n.Attribute
		if attrs == nil {
			attrs = map[string]string{}
		}

		return &JSONNode{
			ID:       id,
			Tag:      n.Tag,
			Attrs:    attrs,
			Text:     strings.Join(textParts, " "),
			Depth:    depth,
			Children: children,
		}
	}
	return walk(root, 0)
}

// MarshalTree adalah helper untuk langsung mendapatkan []byte JSON dari *Node.
func MarshalTree(root *Node) ([]byte, error) {
	return json.Marshal(ToJSON(root))
}
