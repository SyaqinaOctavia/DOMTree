package parser

import "strings"

func Tokenize(input string) ([]Token) {
    var tokens []Token

    i, n := 0, len(input)
    for i < n {
		//Cek apakah tag
        if (input[i] == '<'){
            //Cek untuk kasus end tag
            if (i+1 < n && input[i+1] == '/'){
                j := i + 2
                for (j < n && input[j] != '>'){
                    j++
                }

                text := strings.TrimSpace(input[i+2 : j])
				tag := extractTagName(text)
				token := makeToken(ENDTAG, tag, nil, "")
                tokens = append(tokens, token)
                i = j + 1
                continue
            }

            //Untuk kasus tag lainnya
            j := i + 1
            for (j < n && input[j] != '>'){
                j++
            }

			//Cek kasus self closing tag
			text := strings.TrimSpace(input[i+1 : j])
			tag := extractTagName(text)
			if (isSelfClosing(text, tag)){
				if (strings.HasSuffix(text, "/")){
					text = strings.TrimSpace(text[:len(text)-1])
				}
				attribute := extractAttribute(text)
				token := makeToken(SELFCLOSINGTAG, tag, attribute, "")
				tokens = append(tokens, token)
			} else {
            //Kasus start tag
				attribute := extractAttribute(text)
				token := makeToken(STARTTAG, tag, attribute, "")
            	tokens = append(tokens, token)
			}

            i = j + 1

        } else {
            //Kasus text biasa
			j := i + 1
            for (j < n && input[j] != '<'){
                j++
            }

            text := strings.TrimSpace(input[i:j])
            if text != "" {
				token := makeToken(TEXTTAG, "", nil, text)
                tokens = append(tokens, token)
            }
			i = j
        }
    }

    return tokens
}


func extractTagName(text string) (string){
	for i := 0; i < len(text); i++ {
		if (text[i] == ' ') {
			return strings.ToLower(text[:i])
		}
	}
	return text
}

func extractAttribute(text string) (map[string]string){
	attributes := make(map[string]string)

	i, n := 0, len(text)

	//Skip bagian tag
	for (i < n && text[i] != ' '){
		i++
	}

	for (i < n){
		//Skip space
		for (i < n && text[i] == ' '){
			i++
		}

		//Baca key
		start := i
		for (i < n && text[i] != '=' && text[i] != ' '){
			i++
		}
		key := text[start:i]

		//Skip space
		for (i < n && text[i] == ' '){
			i++
		}

		//Cek apakah ada tanda =
		if (i == n || text[i] != '='){
			attributes[key] = "true"
			i++
			continue
		}

		i++
		//Baca value
		//Skip space
		for (i < n && text[i] == ' '){
			i++
		}

		//Kasus value diawali "
		if (i < n && text[i] == '"'){
			i++
			start = i
			for (i < n && text[i] != '"') {
				i++
			}
			attributes[key] = text[start:i]
			i++
		} else {
			start = i
			for (i < n && text[i] != ' ') {
				i++
			}
			attributes[key] = text[start:i]
		}
	}

	return attributes
}


func isSelfClosing(text string, tag string) (bool){
	return (voidElementList[tag] || strings.HasSuffix(text, "/"))
}