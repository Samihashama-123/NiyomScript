
import assert from "node:assert/strict";

import { preprocess } from "../src/preprocessor.js";
import { tokenize } from "../src/tokenizer.js";
import { parse } from "../src/parser.js";
import { generate } from "../src/generator.js";

// Complete pipeline up to JavaScript generation
function transpile(source) {
    const cleaned = preprocess(source);
    const tokens = tokenize(cleaned);
    const ast = parse(tokens);

    return generate(ast);
}

console.log("Testing NiyomScript Step 3...\n");

// Test 1: Variable
const variableCode = transpile(`
niyom_start
man x = 10
niyom_end
`);

assert.ok(variableCode.includes("let x = 10;"));
console.log("PASS: Variable generation");

// Test 2: Print
const printCode = transpile(`
niyom_start
lekho("Hello")
niyom_end
`);

assert.ok(printCode.includes('console.log("Hello");'));
console.log("PASS: Print generation");

// Test 3: Arithmetic
const mathCode = transpile(`
niyom_start
lekho(10 + 5 * 2)
niyom_end
`);

assert.ok(mathCode.includes("(10 + (5 * 2))"));
console.log("PASS: Arithmetic generation");

// Test 4: Assignment
const assignmentCode = transpile(`
niyom_start
man x = 10
x = 20
niyom_end
`);

assert.ok(assignmentCode.includes("x = 20;"));
console.log("PASS: Assignment generation");

// Test 5: If-else
const ifCode = transpile(`
niyom_start
man x = 10
jodi x > 5 tahole
    lekho("Big")
noyto
    lekho("Small")
bondho
niyom_end
`);

assert.ok(ifCode.includes("if ((x > 5))"));
assert.ok(ifCode.includes("else"));
console.log("PASS: If-else generation");

// Test 6: Else-if
const elseIfCode = transpile(`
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

assert.ok(elseIfCode.includes("else if"));
console.log("PASS: Else-if generation");

// Test 7: While
const whileCode = transpile(`
niyom_start
man x = 0
totokkhon x < 5 tahole
    x = x + 1
bondho
niyom_end
`);

assert.ok(whileCode.includes("while ((x < 5))"));
assert.ok(whileCode.includes("x = (x + 1);"));
console.log("PASS: While generation");

// Test 8: Boolean
const boolCode = transpile(`
niyom_start
man active = shotto
lekho(active)
niyom_end
`);

assert.ok(boolCode.includes("let active = true;"));
console.log("PASS: Boolean generation");

// Test 9: Logical operators
const logicalCode = transpile(`
niyom_start
man x = 10
jodi x > 5 ebong x < 20 tahole
    lekho(x)
bondho
niyom_end
`);

assert.ok(logicalCode.includes("&&"));
console.log("PASS: Logical operator generation");

console.log("\nAll Step 3 tests passed!");
