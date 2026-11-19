
/**
 * NiyomScript JavaScript Code Generator
 *
 * Converts NiyomScript AST into standard JavaScript.
 */

export class Generator {
    constructor() {
        this.indentLevel = 0;
    }

    // Generate JavaScript from AST
    generate(ast) {
        if (!ast || ast.type !== "Program") {
            throw new Error("Invalid AST: Expected Program node.");
        }

        this.indentLevel = 0;

        return this.generateProgram(ast);
    }

    // Program
    generateProgram(node) {
        return node.body
            .map(statement => this.generateStatement(statement))
            .join("\n");
    }

    // Indentation
    indent() {
        return "    ".repeat(this.indentLevel);
    }

    // Statements
    generateStatement(node) {
        switch (node.type) {
            case "VariableDeclaration":
                return this.indent() +
                    `let ${node.name} = ${this.generateExpression(node.initializer)};`;

            case "PrintStatement":
                return this.indent() +
                    `console.log(${this.generateExpression(node.expression)});`;

            case "Assignment":
                return this.indent() +
                    `${node.name} = ${this.generateExpression(node.value)};`;

            case "IfStatement":
                return this.generateIfStatement(node);

            case "WhileStatement":
                return this.generateWhileStatement(node);

            case "BlockStatement":
                return this.generateBlock(node);

            default:
                throw new Error(
                    `Unknown statement type: ${node.type}`
                );
        }
    }

    // If / else-if / else
    generateIfStatement(node) {
        let code = "";

        node.branches.forEach((branch, index) => {
            const condition = this.generateExpression(branch.condition);

            if (index === 0) {
                code += `${this.indent()}if (${condition}) `;
            } else {
                code += `${this.indent()}else if (${condition}) `;
            }

            code += this.generateBlock(branch.body, true);
            code += "\n";
        });

        if (node.alternate) {
            code += `${this.indent()}else `;
            code += this.generateBlock(node.alternate, true);
        }

        return code.trimEnd();
    }

    // While loop
    generateWhileStatement(node) {
        const condition = this.generateExpression(node.condition);

        return (
            `${this.indent()}while (${condition}) ` +
            this.generateBlock(node.body, true)
        );
    }

    // Block
    generateBlock(node, inline = false) {
        let code = "{\n";

        this.indentLevel++;

        for (const statement of node.body) {
            code += this.generateStatement(statement) + "\n";
        }

        this.indentLevel--;

        code += this.indent() + "}";

        return inline ? code : this.indent() + code;
    }

    // Expressions
    generateExpression(node) {
        switch (node.type) {
            case "NumberLiteral":
                return String(node.value);

            case "StringLiteral":
                return JSON.stringify(node.value);

            case "BooleanLiteral":
                return node.value ? "true" : "false";

            case "Identifier":
                return node.name;

            case "BinaryExpression":
                return (
                    `(${this.generateExpression(node.left)} ` +
                    `${node.operator} ` +
                    `${this.generateExpression(node.right)})`
                );

            case "UnaryExpression":
                return (
                    `(${node.operator}` +
                    `${this.generateExpression(node.argument)})`
                );

            default:
                throw new Error(
                    `Unknown expression type: ${node.type}`
                );
        }
    }
}

// Convenient function
export function generate(ast) {
    const generator = new Generator();
    return generator.generate(ast);
}
