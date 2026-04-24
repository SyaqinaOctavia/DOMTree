package algorithm

import (
	"math"
	"time"

	"tubes2/backend/parser"
)

// Search menjalankan BFS/DFS pada DOM tree JSON dan menghasilkan traversal log.
// Dipisahkan dari HTTP handler supaya gampang di-unit-test.
//
// algorithm : "bfs" | "dfs"
// topN      : batas jumlah match; <= 0 berarti tanpa batas.
func Search(root *parser.JSONNode, selector, algorithm string, topN int) *TraversalLog {
	log := &TraversalLog{
		Algorithm: algorithm,
		Selector:  selector,
		TopN:      topN,
		Steps:     []Step{},
		Matches:   []string{},
		VisitedOrder: []string{},
	}
	if root == nil {
		return log
	}
	log.NodeCount = countNodes(root)

	limit := topN
	if limit <= 0 {
		limit = math.MaxInt32
	}

	start := time.Now()
	elapsed := func() float64 {
		return float64(time.Since(start).Microseconds()) / 1000.0
	}

	frontier := []*parser.JSONNode{root}
	frontierIDs := func() []string {
		ids := make([]string, len(frontier))
		for i, n := range frontier {
			ids[i] = n.ID
		}
		return ids
	}

	for len(frontier) > 0 && len(log.Matches) < limit {
		var node *parser.JSONNode
		if algorithm == "dfs" {
			node = frontier[len(frontier)-1]
			frontier = frontier[:len(frontier)-1]
		} else {
			node = frontier[0]
			frontier = frontier[1:]
		}

		log.VisitedOrder = append(log.VisitedOrder, node.ID)
		log.Steps = append(log.Steps, Step{
			Type:       "visit",
			NodeID:     node.ID,
			Depth:      node.Depth,
			Frontier:   frontierIDs(),
			MatchCount: len(log.Matches),
			ElapsedMs:  elapsed(),
		})

		if MatchSelector(node, selector) {
			log.Matches = append(log.Matches, node.ID)
			log.Steps = append(log.Steps, Step{
				Type:       "match",
				NodeID:     node.ID,
				Depth:      node.Depth,
				Frontier:   frontierIDs(),
				MatchCount: len(log.Matches),
				ElapsedMs:  elapsed(),
			})
			if len(log.Matches) >= limit {
				break
			}
		}

		// Dorong anak ke frontier. DFS didorong terbalik supaya anak
		// paling kiri di-visit lebih dulu (sesuai ekspektasi pre-order).
		if algorithm == "dfs" {
			for i := len(node.Children) - 1; i >= 0; i-- {
				c := node.Children[i]
				frontier = append(frontier, c)
				log.Steps = append(log.Steps, Step{
					Type:       "enqueue",
					NodeID:     c.ID,
					ParentID:   node.ID,
					Depth:      c.Depth,
					Frontier:   frontierIDs(),
					MatchCount: len(log.Matches),
					ElapsedMs:  elapsed(),
				})
			}
		} else {
			for _, c := range node.Children {
				frontier = append(frontier, c)
				log.Steps = append(log.Steps, Step{
					Type:       "enqueue",
					NodeID:     c.ID,
					ParentID:   node.ID,
					Depth:      c.Depth,
					Frontier:   frontierIDs(),
					MatchCount: len(log.Matches),
					ElapsedMs:  elapsed(),
				})
			}
		}
	}

	log.Steps = append(log.Steps, Step{
		Type:       "done",
		Frontier:   frontierIDs(),
		MatchCount: len(log.Matches),
		ElapsedMs:  elapsed(),
	})
	log.DurationMs = elapsed()
	log.VisitedCount = len(log.VisitedOrder)
	log.MatchCount = len(log.Matches)
	return log
}

func countNodes(n *parser.JSONNode) int {
	if n == nil {
		return 0
	}
	total := 1
	for _, c := range n.Children {
		total += countNodes(c)
	}
	return total
}
