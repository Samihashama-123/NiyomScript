
import assert from "node:assert/strict";

import { preprocess } from "../src/preprocessor.js";
import { tokenize } from "../src/tokenizer.js";
import { parse } from "../src/parser.js";

// Helper function
function compileToAST(source) {
    const cleaned = preprocess(source);
    const tokens = tokenize(cleaned);
    return parse(tokens);
}

console.log("Testing NiyomScript Step 2...\n");

// Test 1: Program structure
const program = compileToAST(`
niyom_start
man x = 10
niyom_end
`);

assert.equal(program.type, "Program");
assert.equal(program.body.length, 1);
assert.equal(program.body[0].type, "VariableDeclaration");
console.log("PASS: Program structure");

// Test 2: Variable declaration
const variableAST = compileToAST(`
niyom_start
man age = 20
niyom_end
`);

assert.equal(variableAST.body[0].name, "age");
assert.equal(variableAST.body[0].initializer.value, 20);
console.log("PASS: Variable declaration");

// Test 3: Print statement
const printAST = compileToAST(`
niyom_start
lekho("Hello")
niyom_end
`);

assert.equal(printAST.body[0].type, "PrintStatement");
assert.equal(printAST.body[0].expression.value, "Hello");
console.log("PASS: Print statement");

// Test 4: Arithmetic expression
const arithmeticAST = compileToAST(`
niyom_start
lekho(10 + 5 * 2)
niyom_end
`);

const expression = arithmeticAST.body[0].expression;

assert.equal(expression.operator, "+");
assert.equal(expression.right.operator, "*");
console.log("PASS: Operator precedence");

// Test 5: Assignment
const assignmentAST = compileToAST(`
niyom_start
man x = 10
x = 20
niyom_end
`);

assert.equal(assignmentAST.body[1].type, "Assignment");
assert.equal(assignmentAST.body[1].name, "x");
assert.equal(assignmentAST.body[1].value.value, 20);
console.log("PASS: Assignment");

// Test 6: If statement
const ifAST = compileToAST(`
niyom_start
man x = 10
jodi x > 5 tahole
    lekho("Greater")
noyto
    lekho("Smaller")
bondho
niyom_end
`);

assert.equal(ifAST.body[1].type, "IfStatement");
assert.equal(ifAST.body[1].branches.length, 1);
assert.ok(ifAST.body[1].alternate);
console.log("PASS: If-else");

// Test 7: Else-if
const elseIfAST = compileToAST(`
niyom_start
man x = 10
jodi x > 10 tahole
    lekho("A")
nahole_jodi x > 5 tahole
    lekho("B")
noyto
    lekho("C")
bondho
niyom_end
`);

assert.equal(elseIfAST.body[1].branches.length, 2);
assert.ok(elseIfAST.body[1].alternate);
console.log("PASS: Else-if");

// Test 8: While loop
const whileAST = compileToAST(`
niyom_start
man x = 0
totokkhon x < 5 tahole
    x = x + 1
bondho
niyom_end
`);

assert.equal(whileAST.body[1].type, "WhileStatement");
assert.equal(whileAST.body[1].body.body[0].type, "Assignment");
console.log("PASS: While loop");

// Test 9: Missing program start
assert.throws(
    () => compileToAST("man x = 10 niyom_end"),
    Error
);
console.log("PASS: Missing start keyword");

// Test 10: Missing program end
assert.throws(
    () => compileToAST("niyom_start man x = 10"),
    Error
);
console.log("PASS: Missing end keyword");

console.log("\nAll Step 2 tests passed!");
