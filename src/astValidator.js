function validateAST(ast) {
    if (!ast || ast.type !== "Program") {
        throw new Error("Invalid AST: Expected Program node");
    }

    if (!Array.isArray(ast.body)) {
        throw new Error("Invalid AST: Program body must be an array");
    }

    ast.body.forEach(validateStatement);
    return true;
}

function validateStatement(node) {
    if (!node || typeof node !== "object") {
        throw new Error("Invalid AST statement");
    }

    switch (node.type) {
        case "VariableDeclaration":
            if (typeof node.name !== "string") {
                throw new Error("Invalid variable declaration name");
            }
            validateExpression(node.initializer);
            break;

        case "PrintStatement":
            validateExpression(node.expression);
            break;

        case "Assignment":
            if (typeof node.name !== "string") {
                throw new Error("Invalid assignment variable name");
            }
            validateExpression(node.value);
            break;

        case "IndexAssignment":
            if (typeof node.object !== "string") {
                throw new Error("Invalid index assignment object name");
            }
            validateExpression(node.index);
            validateExpression(node.value);
            break;

        case "FunctionDeclaration":
            if (typeof node.name !== "string" || !Array.isArray(node.params)) {
                throw new Error("Invalid function declaration");
            }
            validateBlock(node.body);
            break;

        case "ReturnStatement":
            validateExpression(node.argument);
            break;

        case "ExpressionStatement":
            validateExpression(node.expression);
            break;

        case "IfStatement":
            validateIfStatement(node);
            break;

        case "WhileStatement":
            validateExpression(node.condition);
            validateBlock(node.body);
            break;

        case "BlockStatement":
            validateBlock(node);
            break;

        default:
            throw new Error(`Unknown AST statement type: ${node.type}`);
    }
}

function validateIfStatement(node) {
    if (!Array.isArray(node.branches) || node.branches.length === 0) {
        throw new Error("Invalid IfStatement: branches are missing");
    }

    node.branches.forEach(branch => {
        if (!branch || typeof branch !== "object") {
            throw new Error("Invalid if branch");
        }
        validateExpression(branch.condition);
        validateBlock(branch.body);
    });

    if (node.alternate !== null && node.alternate !== undefined) {
        validateBlock(node.alternate);
    }
}

function validateBlock(block) {
    if (!block || block.type !== "BlockStatement") {
        throw new Error("Invalid AST: Expected BlockStatement");
    }

    if (!Array.isArray(block.body)) {
        throw new Error("Invalid AST: Block body must be an array");
    }

    block.body.forEach(validateStatement);
}

function validateExpression(node) {
    if (!node || typeof node !== "object") {
        throw new Error("Invalid AST expression");
    }

    switch (node.type) {
        case "NumberLiteral":
            if (typeof node.value !== "number" && typeof node.value !== "string") {
                throw new Error("Invalid number literal");
            }
            break;

        case "StringLiteral":
            if (typeof node.value !== "string") {
                throw new Error("Invalid string literal");
            }
            break;

        case "BooleanLiteral":
            if (typeof node.value !== "boolean" && typeof node.value !== "string") {
                throw new Error("Invalid boolean literal");
            }
            break;

        case "Identifier":
            if (typeof node.name !== "string") {
                throw new Error("Invalid identifier");
            }
            break;

        case "ArrayLiteral":
            if (!Array.isArray(node.elements)) {
                throw new Error("Invalid array literal");
            }
            node.elements.forEach(validateExpression);
            break;

        case "IndexExpression":
            validateExpression(node.object);
            validateExpression(node.index);
            break;

        case "CallExpression":
            validateExpression(node.callee);
            if (!Array.isArray(node.arguments)) {
                throw new Error("Invalid call expression arguments");
            }
            node.arguments.forEach(validateExpression);
            break;

        case "InputExpression":
            if (node.prompt !== null && node.prompt !== undefined) {
                validateExpression(node.prompt);
            }
            break;

        case "BinaryExpression":
            if (typeof node.operator !== "string") {
                throw new Error("Invalid binary operator");
            }
            validateExpression(node.left);
            validateExpression(node.right);
            break;

        case "UnaryExpression":
            if (typeof node.operator !== "string") {
                throw new Error("Invalid unary operator");
            }
            validateExpression(node.argument);
            break;

        default:
            throw new Error(`Unknown AST expression type: ${node.type}`);
    }
}

export { validateAST };