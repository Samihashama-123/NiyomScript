
const KEYWORDS = [
    "niyom_start",
    "niyom_end",
    "man",
    "lekho",
    "jodi",
    "nahole_jodi",
    "noyto",
    "totokkhon",
    "tahole",
    "bondho"
];

const BOOLEAN_VALUES = {
    shotto: true,
    mittha: false
};

const LOGICAL_OPERATORS = {
    ebong: "&&",
    othoba: "||",
    na: "!"
};

const OPERATORS = [
    "==",
    "!=",
    ">=",
    "<=",
    "&&",
    "||",
    "+",
    "-",
    "*",
    "/",
    "%",
    "=",
    ">",
    "<",
    "!"
];

const PUNCTUATION = [
    "(",
    ")",
    ","
];

function isLetter(char) {
    return /[a-zA-Z_]/.test(char);
}

function isDigit(char) {
    return /[0-9]/.test(char);
}

function isAlphaNumeric(char) {
    return isLetter(char) || isDigit(char);
}

function tokenize(source) {
    const tokens = [];

    let index = 0;
    let line = 1;
    let column = 1;

    function advance() {
        const char = source[index];

        index++;

        if (char === "\n") {
            line++;
            column = 1;
        } else {
            column++;
        }

        return char;
    }

    function addToken(type, value, tokenLine, tokenColumn) {
        tokens.push({
            type,
            value,
            line: tokenLine,
            column: tokenColumn
        });
    }

    while (index < source.length) {
        const char = source[index];

        // Ignore spaces and tabs
        if (char === " " || char === "\t" || char === "\r") {
            advance();
            continue;
        }

        // New line
        if (char === "\n") {
            advance();
            continue;
        }

        const tokenLine = line;
        const tokenColumn = column;

        // Number
        if (isDigit(char)) {
            let number = "";

            while (
                index < source.length &&
                (isDigit(source[index]) || source[index] === ".")
            ) {
                number += advance();
            }

            addToken("NUMBER", Number(number), tokenLine, tokenColumn);
            continue;
        }

        // String
        if (char === '"') {
            advance();

            let string = "";

            while (
                index < source.length &&
                source[index] !== '"'
            ) {
                if (source[index] === "\\" && index + 1 < source.length) {
                    advance();

                    const escaped = advance();

                    if (escaped === "n") {
                        string += "\n";
                    } else if (escaped === "t") {
                        string += "\t";
                    } else {
                        string += escaped;
                    }
                } else {
                    string += advance();
                }
            }

            if (index >= source.length) {
                throw new Error(
                    `Unterminated string at line ${tokenLine}, column ${tokenColumn}`
                );
            }

            advance();

            addToken("STRING", string, tokenLine, tokenColumn);
            continue;
        }

        // Identifier / keyword / boolean / logical operator
        if (isLetter(char)) {
            let word = "";

            while (
                index < source.length &&
                isAlphaNumeric(source[index])
            ) {
                word += advance();
            }

            if (Object.hasOwn(BOOLEAN_VALUES, word)) {
                addToken(
                    "BOOLEAN",
                    BOOLEAN_VALUES[word],
                    tokenLine,
                    tokenColumn
                );
            } else if (Object.hasOwn(LOGICAL_OPERATORS, word)) {
                addToken(
                    "OPERATOR",
                    LOGICAL_OPERATORS[word],
                    tokenLine,
                    tokenColumn
                );
            } else if (KEYWORDS.includes(word)) {
                addToken(
                    "KEYWORD",
                    word,
                    tokenLine,
                    tokenColumn
                );
            } else {
                addToken(
                    "IDENTIFIER",
                    word,
                    tokenLine,
                    tokenColumn
                );
            }

            continue;
        }

        // Operators
        let matchedOperator = null;

        for (const operator of OPERATORS) {
            if (source.startsWith(operator, index)) {
                matchedOperator = operator;
                break;
            }
        }

        if (matchedOperator !== null) {
            for (let i = 0; i < matchedOperator.length; i++) {
                advance();
            }

            addToken(
                "OPERATOR",
                matchedOperator,
                tokenLine,
                tokenColumn
            );

            continue;
        }

        // Punctuation
        if (PUNCTUATION.includes(char)) {
            advance();

            addToken(
                "PUNCTUATION",
                char,
                tokenLine,
                tokenColumn
            );

            continue;
        }

        throw new Error(
            `Unexpected character '${char}' at line ${line}, column ${column}`
        );
    }

    tokens.push({
        type: "EOF",
        value: null,
        line,
        column
    });

    return tokens;
}

export { tokenize };
