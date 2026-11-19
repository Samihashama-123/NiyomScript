import assert from "node:assert/strict";

import { preprocess } from "../src/preprocessor.js";
import { tokenize } from "../src/tokenizer.js";

console.log("Testing NiyomScript Step 1...\n");

// Test 1: Single-line comments
const singleComment = preprocess(`
man x = 10 // comment
`);

assert.ok(!singleComment.includes("comment"));
console.log("PASS: Single-line comments");

// Test 2: Multiline comments
const multiComment = preprocess(`
man x = 10
/*
Hidden comment
*/
lekho x
`);

assert.ok(!multiComment.includes("Hidden comment"));
console.log("PASS: Multiline comments");

// Test 3: Comment symbols inside string
const stringCode = preprocess(`
lekho("https://example.com")
`);

assert.ok(stringCode.includes("https://example.com"));
console.log("PASS: Strings preserved");

// Test 4: Variable tokens
const tokens = tokenize(
    preprocess("man age = 20")
);

assert.deepEqual(
    tokens.slice(0, 4).map(t => [t.type, t.value]),
    [
        ["KEYWORD", "man"],
        ["IDENTIFIER", "age"],
        ["OPERATOR", "="],
        ["NUMBER", 20]
    ]
);

console.log("PASS: Variable tokenization");

// Test 5: Boolean tokens
const booleanTokens = tokenize(
    preprocess("shotto mittha")
);

assert.deepEqual(
    booleanTokens.slice(0, 2).map(t => t.value),
    [true, false]
);

console.log("PASS: Boolean tokenization");

// Test 6: Logical operators
const logicalTokens = tokenize(
    preprocess("ebong othoba na")
);

assert.deepEqual(
    logicalTokens.slice(0, 3).map(t => t.value),
    ["&&", "||", "!"]
);

console.log("PASS: Logical operators");

// Test 7: Unterminated multiline comment
assert.throws(
    () => preprocess("/* unfinished comment"),
  SyntaxError
);

console.log("PASS: Comment error handling");

// Test 8: Invalid character
assert.throws(
    () => tokenize("@"),
    Error
);

console.log("PASS: Invalid character handling");

console.log("\nAll Step 1 tests passed!");