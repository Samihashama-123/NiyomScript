class Parser {
    constructor(tokens) {
        this.tokens = tokens;
        this.current = 0;
        this.scopeStack = [new Set()];
        this.declaredFunctions = new Set();
        this.functionDepth = 0;
    }

    enterScope() {
        this.scopeStack.push(new Set());
    }

    exitScope() {
        this.scopeStack.pop();
    }

    declareVariable(name) {
        this.scopeStack[this.scopeStack.length - 1].add(name);
    }

    isDeclaredInCurrentScope(name) {
        return this.scopeStack[this.scopeStack.length - 1].has(name);
    }

    isDeclared(name) {
        for (let i = this.scopeStack.length - 1; i >= 0; i--) {
            if (this.scopeStack[i].has(name)) return true;
        }
        return this.declaredFunctions.has(name);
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
        this.consume("niyom_start", "Program must start with 'niyom_start'");

        const body = [];

        while (!this.check("niyom_end") && !this.checkType("EOF")) {
            body.push(this.parseStatement());
        }

        this.consume("niyom_end", "Expected 'niyom_end' at the end of program");

        if (!this.checkType("EOF")) {
            throw this.error(this.peek(), "Unexpected code after 'niyom_end'");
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

        if (this.match("kaj")) {
            return this.parseFunctionDeclaration();
        }

        if (this.match("ferot")) {
            return this.parseReturnStatement();
        }

        if (this.checkType("IDENTIFIER")) {
            // Check if it's a function call statement or assignment
            const nextToken = this.tokens[this.current + 1];
            if (nextToken?.value === "(") {
                const expr = this.parsePostfix();
                return {
                    type: "ExpressionStatement",
                    expression: expr
                };
            }
            return this.parseAssignment();
        }

        throw this.error(this.peek(), `Unexpected token '${this.peek()?.value}'`);
    }

    parseVariableDeclaration() {
        if (!this.checkType("IDENTIFIER")) {
            throw this.error(this.peek(), "Expected variable name");
        }

        const name = this.advance();

        if (this.isDeclaredInCurrentScope(name.value)) {
            throw this.error(name, `Variable '${name.value}' is already declared`);
        }

        this.consume("=", "Expected '=' after variable name");

        const initializer = this.parseExpression();
        this.declareVariable(name.value);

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

    parseFunctionDeclaration() {
        if (!this.checkType("IDENTIFIER")) {
            throw this.error(this.peek(), "Expected function name");
        }

        const name = this.advance();
        this.declaredFunctions.add(name.value);

        this.consume("(", "Expected '(' after function name");

        const params = [];
        if (!this.check(")")) {
            do {
                if (!this.checkType("IDENTIFIER")) {
                    throw this.error(this.peek(), "Expected parameter name");
                }
                params.push(this.advance().value);
            } while (this.match(","));
        }

        this.consume(")", "Expected ')' after parameters");
        this.consume("tahole", "Expected 'tahole' after function signature");

        this.functionDepth++;
        this.enterScope();
        params.forEach(p => this.declareVariable(p));

        const body = this.parseBranchBody();

        this.exitScope();
        this.functionDepth--;

        this.consume("bondho", "Expected 'bondho' to close function declaration");

        return {
            type: "FunctionDeclaration",
            name: name.value,
            params,
            body
        };
    }

    parseReturnStatement() {
        if (this.functionDepth === 0) {
            throw this.error(this.previous(), "'ferot' can only be used inside a function");
        }

        const argument = this.parseExpression();
        return {
            type: "ReturnStatement",
            argument
        };
    }

    parseAssignment() {
        const name = this.advance();

        if (!this.isDeclared(name.value)) {
            throw this.error(name, `Variable '${name.value}' is not declared`);
        }

        // Array index assignment: arr[i] = val
        if (this.match("[")) {
            const index = this.parseExpression();
            this.consume("]", "Expected ']' after array index");
            this.consume("=", "Expected '=' in assignment");
            const value = this.parseExpression();

            return {
                type: "IndexAssignment",
                object: name.value,
                index,
                value
            };
        }

        this.consume("=", "Expected '=' in assignment");
        const value = this.parseExpression();

        return {
            type: "Assignment",
            name: name.value,
            value
        };
    }

    parseIfStatement() {
        const branches = [];

        const condition = this.parseCondition();
        this.consume("tahole", "Expected 'tahole' after condition");

        branches.push({
            condition,
            body: this.parseBranchBody()
        });

        while (this.match("nahole_jodi")) {
            const elseIfCondition = this.parseCondition();
            this.consume("tahole", "Expected 'tahole' after else-if condition");

            branches.push({
                condition: elseIfCondition,
                body: this.parseBranchBody()
            });
        }

        let alternate = null;
        if (this.match("noyto")) {
            alternate = this.parseBranchBody();
        }

        this.consume("bondho", "Expected 'bondho' to close if statement");

        return {
            type: "IfStatement",
            branches,
            alternate
        };
    }

    parseWhileStatement() {
        const condition = this.parseCondition();
        this.consume("tahole", "Expected 'tahole' after while condition");

        const body = this.parseBranchBody();
        this.consume("bondho", "Expected 'bondho' to close while loop");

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

            if (precedence === 0 || precedence < minPrecedence) {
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

        return this.parsePostfix();
    }

    parsePostfix() {
        let expr = this.parsePrimary();

        while (true) {
            if (this.match("[")) {
                const index = this.parseExpression();
                this.consume("]", "Expected ']' after index");
                expr = {
                    type: "IndexExpression",
                    object: expr,
                    index
                };
            } else if (this.match("(")) {
                const args = [];
                if (!this.check(")")) {
                    do {
                        args.push(this.parseExpression());
                    } while (this.match(","));
                }
                this.consume(")", "Expected ')' after arguments");
                expr = {
                    type: "CallExpression",
                    callee: expr,
                    arguments: args
                };
            } else {
                break;
            }
        }

        return expr;
    }

    parsePrimary() {
        if (this.match("(")) {
            const expression = this.parseExpression();
            this.consume(")", "Expected ')' after expression");
            return expression;
        }

        // Array Literal: [1, 2, 3]
        if (this.match("[")) {
            const elements = [];
            if (!this.check("]")) {
                do {
                    elements.push(this.parseExpression());
                } while (this.match(","));
            }
            this.consume("]", "Expected ']' after array elements");
            return {
                type: "ArrayLiteral",
                elements
            };
        }

        // User Input: nao("Prompt")
        if (this.match("nao")) {
            this.consume("(", "Expected '(' after 'nao'");
            let prompt = null;
            if (!this.check(")")) {
                prompt = this.parseExpression();
            }
            this.consume(")", "Expected ')' after 'nao' prompt");
            return {
                type: "InputExpression",
                prompt
            };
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

            if (!this.isDeclared(token.value)) {
                throw this.error(token, `Variable or function '${token.value}' is not declared`);
            }

            return {
                type: "Identifier",
                name: token.value
            };
        }

        throw this.error(this.peek(), "Expected an expression");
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