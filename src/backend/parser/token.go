package parser

type TokenType int

const (
    STARTTAG TokenType = iota
    ENDTAG
	SELFCLOSINGTAG
    TEXTTAG
)

type Token struct {
	Type TokenType
    Tag string
	Attribute map[string]string
	Content string
}

var voidElementList = map[string]bool {
	"img": true,
	"br": true,
	"hr": true,
	"input": true,
	"meta": true,
	"link": true,
}

func makeToken(tokenType TokenType, tag string, attribute map[string]string, content string) (Token){
	var token Token;
	token.Type = tokenType
	token.Tag = tag
	token.Attribute = attribute
	token.Content = content
	return token
}