
class Parser {
    constructor(tokens) {
    this.tokens = tokens;
    this.current = 0;
    this.declaredVariables = new Set();
}

    peek() {
        return this.tokens[this.current];
    }

    previous() {
        return this.tokens[this.current - 1];
    }

    check(value) {
        return this.peek()?.value === value;
    }

    checkType(type) {
        return this.peek()?.type === type;
    }

    advance() {
        if (!this.checkType("EOF")) {
            this.current++;
        }

        return this.previous();
    }

    match(...values) {
        if (values.some(value => this.check(value))) {
            this.advance();
            return true;
        }

        return false;
    }

    consume(value, message) {
        if (this.check(value)) {
            return this.advance();
        }

        throw this.error(this.peek(), message);
    }

    error(token, message) {
        return new Error(
            `${message} at line ${token.line}, column ${token.column}`
        );
    }

    parse() {
        this.consume(
            "niyom_start",
            "Program must start with 'niyom_start'"
        );

        const body = [];

        while (
            !this.check("niyom_end") &&
            !this.checkType("EOF")
        ) {
            body.push(this.parseStatement());
        }

        this.consume(
            "niyom_end",
            "Expected 'niyom_end' at the end of program"
        );

        if (!this.checkType("EOF")) {
            throw this.error(
                this.peek(),
                "Unexpected code after 'niyom_end'"
            );
        }

        return {
            type: "Program",
            body
        };
    }

    parseStatement() {
        if (this.match("man")) {
            return this.parseVariableDeclaration();
        }

        if (this.match("lekho")) {
            return this.parsePrintStatement();
        }

        if (this.match("jodi")) {
            return this.parseIfStatement();
        }

        if (this.match("totokkhon")) {
            return this.parseWhileStatement();
        }

        if (this.checkType("IDENTIFIER")) {
            return this.parseAssignment();
        }

        throw this.error(
            this.peek(),
            `Unexpected token '${this.peek()?.value}'`
        );
    }

    parseVariableDeclaration() {
    if (!this.checkType("IDENTIFIER")) {
        throw this.error(
            this.peek(),
            "Expected variable name"
        );
    }

    const name = this.advance();

    if (this.declaredVariables.has(name.value)) {
        throw this.error(
            name,
            `Variable '${name.value}' is already declared`
        );
    }

    this.consume(
        "=",
        "Expected '=' after variable name"
    );

    const initializer = this.parseExpression();

    this.declaredVariables.add(name.value);

    return {
        type: "VariableDeclaration",
        name: name.value,
        initializer
    };
}
    parsePrintStatement() {
        const expression = this.parseExpression();

        return {
            type: "PrintStatement",
            expression
        };
    }

    parseAssignment() {
    const name = this.advance();

    if (!this.declaredVariables.has(name.value)) {
        throw this.error(
            name,
            `Variable '${name.value}' is not declared`
        );
    }

    this.consume(
        "=",
        "Expected '=' in assignment"
    );

    const value = this.parseExpression();

    return {
        type: "Assignment",
        name: name.value,
        value
    };
}

    parseIfStatement() {
        const branches = [];

        // First jodi
        const condition = this.parseCondition();

        this.consume(
            "tahole",
            "Expected 'tahole' after condition"
        );

        branches.push({
            condition,
            body: this.parseBranchBody()
        });

        // nahole_jodi
        while (this.match("nahole_jodi")) {
            const elseIfCondition = this.parseCondition();

            this.consume(
                "tahole",
                "Expected 'tahole' after else-if condition"
            );

            branches.push({
                condition: elseIfCondition,
                body: this.parseBranchBody()
            });
        }

        // noyto
        let alternate = null;

        if (this.match("noyto")) {
            alternate = this.parseBranchBody();
        }

        this.consume(
            "bondho",
            "Expected 'bondho' to close if statement"
        );

        return {
            type: "IfStatement",
            branches,
            alternate
        };
    }

    parseWhileStatement() {
        const condition = this.parseCondition();

        this.consume(
            "tahole",
            "Expected 'tahole' after while condition"
        );

        const body = this.parseBranchBody();

        this.consume(
            "bondho",
            "Expected 'bondho' to close while loop"
        );

        return {
            type: "WhileStatement",
            condition,
            body
        };
    }

    parseCondition() {
        return this.parseExpression();
    }

    parseBranchBody() {
        const body = [];

        while (
            !this.check("bondho") &&
            !this.check("noyto") &&
            !this.check("nahole_jodi") &&
            !this.checkType("EOF")
        ) {
            body.push(this.parseStatement());
        }

        return {
            type: "BlockStatement",
            body
        };
    }

    parseExpression(minPrecedence = 0) {
        let left = this.parseUnary();

        while (true) {
            const operator = this.peek()?.value;
            const precedence = this.getPrecedence(operator);

            if (
                precedence === 0 ||
                precedence < minPrecedence
            ) {
                break;
            }

            this.advance();

            const right = this.parseExpression(precedence + 1);

            left = {
                type: "BinaryExpression",
                operator,
                left,
                right
            };
        }

        return left;
    }

    parseUnary() {
        if (this.match("!", "-")) {
            const operator = this.previous().value;
            const argument = this.parseUnary();

            return {
                type: "UnaryExpression",
                operator,
                argument
            };
        }

        return this.parsePrimary();
    }

    parsePrimary() {
        if (this.match("(")) {
            const expression = this.parseExpression();

            this.consume(
                ")",
                "Expected ')' after expression"
            );

            return expression;
        }

        if (this.checkType("NUMBER")) {
            return {
                type: "NumberLiteral",
                value: this.advance().value
            };
        }

        if (this.checkType("STRING")) {
            return {
                type: "StringLiteral",
                value: this.advance().value
            };
        }

        if (this.checkType("BOOLEAN")) {
            return {
                type: "BooleanLiteral",
                value: this.advance().value
            };
        }

        if (this.checkType("IDENTIFIER")) {
    const token = this.advance();

    if (!this.declaredVariables.has(token.value)) {
        throw this.error(
            token,
            `Variable '${token.value}' is not declared`
        );
    }

    return {
        type: "Identifier",
        name: token.value
    };
}

        throw this.error(
            this.peek(),
            "Expected an expression"
        );
    }

    getPrecedence(operator) {
        const precedence = {
            "||": 1,
            "&&": 2,
            "==": 3,
            "!=": 3,
            ">": 4,
            "<": 4,
            ">=": 4,
            "<=": 4,
            "+": 5,
            "-": 5,
            "*": 6,
            "/": 6,
            "%": 6
        };

        return precedence[operator] || 0;
    }
}

function parse(tokens) {
    const parser = new Parser(tokens);
    return parser.parse();
}

export { Parser, parse };
