
# NiyomScript

A beginner-friendly programming language inspired by Bangla words, designed to make programming concepts easier to understand through familiar syntax.

## Overview

NiyomScript is a custom programming language with its own syntax, tokenizer, parser, Abstract Syntax Tree (AST), validator, JavaScript code generator, and execution environment.

Instead of traditional English keywords, NiyomScript uses Bangla-inspired keywords.

## Features

- Bangla-inspired programming syntax
- Variable declaration and assignment
- Arithmetic expressions
- Output statements
- Boolean values
- Conditional statements (`jodi`, `noyto`, `nahole_jodi`)
- While loops (`totokkhon`)
- Logical operators
- Syntax validation
- Error reporting with line and column information
- JavaScript code generation
- Browser-based playground
- Syntax highlighting
- Documentation and code examples

## Example

```text
niyom_start

man name = "Farhan"
man age = 22

lekho "Hello, World!"
lekho name

jodi age >= 18 tahole
    lekho "Adult"
noyto
    lekho "Minor"
bondho

niyom_end
```

## Language Syntax

| NiyomScript | Meaning |
|---|---|
| `niyom_start` | Start of program |
| `niyom_end` | End of program |
| `man` | Declare variable |
| `lekho` | Print output |
| `jodi` | If |
| `nahole_jodi` | Else if |
| `noyto` | Else |
| `totokkhon` | While loop |
| `tahole` | Condition separator |
| `bondho` | Close a block |
| `shotto` | True |
| `mittha` | False |
| `ebong` | Logical AND |
| `othoba` | Logical OR |
| `na` | Logical NOT |

## Operators

### Arithmetic

`+` `-` `*` `/` `%`

### Comparison

`>` `<` `>=` `<=` `==` `!=`

### Logical

`ebong` `othoba` `na`

## Compiler Pipeline

NiyomScript processes source code through the following stages:

```text
Source Code
     |
     v
Preprocessor
     |
     v
Tokenizer
     |
     v
Parser
     |
     v
AST
     |
     v
AST Validator
     |
     v
JavaScript Generator
     |
     v
Executor
     |
     v
Output
```

## Project Structure

```text
NiyomScript/
|
├── src/
│   ├── preprocessor.js
│   ├── tokenizer.js
│   ├── parser.js
│   ├── astValidator.js
│   ├── generator.js
│   └── executor.js
|
├── tests/
│   ├── step1-test.js
│   ├── step2-test.js
│   └── step3-test.js
|
├── index.html
├── style.css
├── app.js
├── package.json
└── README.md
```

## Testing

Run the individual test suites:

```bash
npm run test:step1
npm run test:step2
npm run test:step3
```

### Test Coverage

- Preprocessor and tokenizer
- Parser and AST
- JavaScript code generation
- Variables and assignment
- Arithmetic expressions
- Conditional statements
- Else-if
- While loops
- Boolean values
- Logical operators
- Error handling

## Technologies Used

- JavaScript
- HTML5
- CSS3
- Node.js

## Project Status

The core language pipeline and browser playground have been implemented. The current version includes preprocessing, tokenization, parsing, AST validation, JavaScript generation, and execution.

---

Made as an academic programming language project.
