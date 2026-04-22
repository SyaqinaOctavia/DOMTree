package parser

func MakeDomTree(input string) (*Node){
	//Ubah HTML jadi token
	tokens := Tokenize(input)

	var root *Node
	root.Type = ELEMENTNODE
	root.Tag = "document"


	currentBranch := root
	for _, token := range tokens {
		switch token.Type{
		case STARTTAG:
			//Buat node baru
			node := makeElementNode(token)

			//Set parent dan prev sibling
			node.Parent = currentBranch
			if (len(node.Parent.Childs) > 0){
				node.PrevSibling = node.Parent.Childs[len(node.Parent.Childs)-1]
				node.PrevSibling.NextSibling = node //Ubah NextSibling dari PrevSibling
			}
			
			//Tambah node sebagai child dari currentBranch 
			root.Childs = append(root.Childs, node)
			currentBranch = node

		case ENDTAG:
			currentBranch = currentBranch.Parent


		case SELFCLOSINGTAG:


		case TEXTTAG:
			//Buat node baru
			node := makeTextNode(token)

			//Set parent dan prev sibling
			node.Parent = currentBranch
			if (len(node.Parent.Childs) > 0){
				node.PrevSibling = node.Parent.Childs[len(node.Parent.Childs)-1]
				node.PrevSibling.NextSibling = node //Ubah NextSibling dari PrevSibling
			}


		}
	}

	return root
}