# NiyomScript

A beginner-friendly programming language inspired by Bangla words, designed to make programming concepts easier to understand through familiar syntax.

## Overview

NiyomScript is a custom programming language built from scratch with its own preprocessor, tokenizer, parser, Abstract Syntax Tree (AST), validator, JavaScript code generator, and Web Worker-based execution environment.

Instead of traditional English keywords, NiyomScript uses Bangla-inspired keywords and includes an interactive browser playground with real-time JavaScript transpilation and in-console user input.

## Features

- Bangla-inspired programming syntax
- Variable declaration and reassignment (`man`)
- Data types: Numbers, Strings (single & double quotes), Booleans (`shotto`, `mittha`), and Arrays (`[]`)
- Interactive in-console User Input (`nao`) with automatic numeric conversion
- Functions with parameters, local scope tracking, and return values (`kaj`, `ferot`)
- Conditional statements (`jodi`, `nahole_jodi`, `noyto`)
- While loops (`totokkhon`)
- Arithmetic, comparison, and logical operators
- Single-line (`//`) and multiline (`/* ... */`) comments
- Syntax validation and AST whitelisting
- Error reporting with line and column pointers
- Async JavaScript code generation (transpiler)
- Browser-based playground with syntax highlighting and live output console
- Built-in language documentation and code examples

## Example

```text
niyom_start

man student = nao("Student er nam ki?")
man marks = [0, 0, 0]

marks[0] = nao("Bangla marks dao:")
marks[1] = nao("English marks dao:")
marks[2] = nao("Math marks dao:")

kaj mot_marks(arr) tahole
    man sum = 0
    man i = 0
    totokkhon i < 3 tahole
        sum = sum + arr[i]
        i = i + 1
    bondho
    ferot sum
bondho

kaj grade_ber_koro(total) tahole
    man avg = total / 3
    jodi avg >= 80 tahole
        ferot "A+"
    nahole_jodi avg >= 70 tahole
        ferot "A"
    nahole_jodi avg >= 60 tahole
        ferot "B"
    noyto
        ferot "C"
    bondho
bondho

man total = mot_marks(marks)
man grade = grade_ber_koro(total)

lekho "Student: " + student
lekho "Total Marks: " + total
lekho "Grade: " + grade

niyom_end
```

## Language Syntax

| NiyomScript | Meaning |
|---|---|
| `niyom_start` | Start of program |
| `niyom_end` | End of program |
| `man` | Declare variable |
| `lekho` | Print output |
| `nao("...")` | Take user input inside the console |
| `kaj` | Declare a function |
| `ferot` | Return a value from a function |
| `jodi` | If |
| `nahole_jodi` | Else if |
| `noyto` | Else |
| `totokkhon` | While loop |
| `tahole` | Condition / loop / function block starter |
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
`ebong` (`&&`) · `othoba` (`||`) · `na` (`!`)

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
JavaScript Generator (async/await)
     |
     v
Web Worker Executor (with interactive I/O)
     |
     v
Output Console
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
- Conditional statements and else-if
- While loops
- Boolean values and logical operators
- Error handling

## Technologies Used

- JavaScript (ES Modules & Web Workers)
- HTML5
- CSS3
- Node.js

## Project Status

The core language pipeline and interactive browser playground are complete. The current version supports preprocessing, tokenization, parsing, AST validation, async JavaScript generation, and safe Web Worker execution with variables, strings, arrays, functions, conditions, loops, and in-console user input.

---

Made as an academic programming language project.
