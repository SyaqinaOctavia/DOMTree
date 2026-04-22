package parser

type NodeType int

const (
    ELEMENTNODE NodeType = iota
    TEXTNODE
)

type Node struct {
    Type NodeType
    Tag string
	Class []string
	ID string
	Attribute map[string]string
	Content string
	Parent *Node
	PrevSibling *Node
	NextSibling *Node
    Childs []*Node
}

func makeElementNode(token Token) (*Node){
	var node *Node
	node.Type = ELEMENTNODE
	node.Tag = token.Tag
	node.Class = []string {token.Attribute["class"]} //TODO:
	node.ID = token.Attribute["id"] //TODO:
	node.Attribute = token.Attribute //TODO:
	
	return node
}

func makeTextNode(token Token) (*Node){
	var node *Node
	node.Type = TEXTNODE
	node.Content = token.Content

	return node
}