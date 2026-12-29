/**
- NiyomScript Playground
- Main application controller
 */

// Compiler modules
import { preprocess } from "./src/preprocessor.js";
import { tokenize } from "./src/tokenizer.js";
import { parse } from "./src/parser.js";
import { generate } from "./src/generator.js";
import { runJavaScript } from "./src/executor.js";
import { validateAST } from "./src/astValidator.js";

// DOM Elements
const codeEditor = document.getElementById("codeEditor");
const lineNumbers = document.getElementById("lineNumbers");
const highlightLayer = document.getElementById("highlightLayer");
const outputConsole = document.getElementById("outputConsole");
const generatedCode = document.getElementById("generatedCode");

const runBtn = document.getElementById("runBtn");
const clearBtn = document.getElementById("clearBtn");
const clearOutputBtn = document.getElementById("clearOutputBtn");
const copyJsBtn = document.getElementById("copyJsBtn");
const exampleSelector = document.getElementById("exampleSelector");

// Footer status
const footerStatus = document.querySelector(".footer-status");

// ==========================================
// SAMPLE PROGRAMS - NEW NIYOMSCRIPT SYNTAX
// ==========================================

const examples = {
  hello: `niyom_start

lekho "Hello, World!"
lekho "Welcome to NiyomScript"

niyom_end`,

  variables: `niyom_start

man name = "Farhan"
man age = 22
man cgpa = 3.78

lekho name
lekho age
lekho cgpa

niyom_end`,

  condition: `niyom_start

man age = 20

jodi age >= 18 tahole
    lekho "You are an adult"
noyto
    lekho "You are a minor"
bondho

niyom_end`,

  loop: `niyom_start

man count = 1

totokkhon count <= 5 tahole
    lekho count
    count = count + 1
bondho

niyom_end`,

  evenodd: `niyom_start

man number = 10

jodi number % 2 == 0 tahole
    lekho "Even number"
noyto
    lekho "Odd number"
bondho

niyom_end`,
};

// Current generated JavaScript
let lastGeneratedCode = "";

// ==========================================
// SYNTAX HIGHLIGHTING
// ==========================================

function escapeHTML(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function highlightCode(code) {
  const tokenPattern =
    /\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:niyom_start|niyom_end|man|lekho|jodi|nahole_jodi|noyto|totokkhon|tahole|bondho|kaj|ferot|nao)\b|\b(?:ebong|othoba|na|shotto|mittha|true|false)\b|\b\d+(?:\.\d+)?\b|(?:==|!=|>=|<=|&&|\|\||[+\-*/%=<>!])|\b[a-zA-Z_]\w*(?=\s*\()/g;

  let result = "";
  let lastIndex = 0;
  let match;

  while ((match = tokenPattern.exec(code)) !== null) {
    result += escapeHTML(code.slice(lastIndex, match.index));

    const token = match[0];
    let className;

    if (token.startsWith("//")) {
      className = "ns-comment";
    } else if (
      token.startsWith('"') ||
      token.startsWith("'") ||
      token.startsWith("`")
    ) {
      className = "ns-string";
    } else if (/^\d/.test(token)) {
      className = "ns-number";
    } else if (
      /^(ebong|othoba|na|shotto|mittha|true|false)$/.test(token)
    ) {
      className = "ns-boolean";
    } else if (
      /^(niyom_start|niyom_end|man|lekho|jodi|nahole_jodi|noyto|totokkhon|tahole|bondho|kaj|ferot|nao)$/.test(
        token,
      )
    ) {
      className = "ns-keyword";
    } else if (/^[a-zA-Z_]\w*(?=\s*\()/.test(token)) {
      className = "ns-function";
    } else {
      className = "ns-operator";
    }

    result += `<span class="${className}">${escapeHTML(token)}</span>`;
    lastIndex = tokenPattern.lastIndex;
  }

  result += escapeHTML(code.slice(lastIndex));

  return result;
}

function updateHighlight() {
  if (!highlightLayer) return;

  highlightLayer.innerHTML = highlightCode(codeEditor.value) + "\n";
  syncEditorLayers();
}

function syncEditorLayers() {
  if (!highlightLayer) return;

  highlightLayer.scrollTop = codeEditor.scrollTop;
  highlightLayer.scrollLeft = codeEditor.scrollLeft;
}

// ==========================================
// INITIALIZE APP
// ==========================================

function init() {
  codeEditor.value = examples.hello;

  updateLineNumbers();
  updateHighlight();

  setStatus("Ready", "ready");

  bindEvents();
}

// ==========================================
// EVENT LISTENERS
// ==========================================

function bindEvents() {
  runBtn.addEventListener("click", runCode);

  clearBtn.addEventListener("click", clearCode);

  clearOutputBtn.addEventListener("click", clearOutput);

  copyJsBtn.addEventListener("click", copyGeneratedCode);

  exampleSelector.addEventListener("change", loadExample);

  codeEditor.addEventListener("input", () => {
    updateLineNumbers();
    updateHighlight();
  });

  codeEditor.addEventListener("scroll", () => {
    syncLineNumberScroll();
    syncEditorLayers();
  });

  codeEditor.addEventListener("keydown", handleEditorKeydown);
}

// ==========================================
// LOAD EXAMPLE
// ==========================================

function loadExample() {
  const selected = exampleSelector.value;

  if (examples[selected]) {
    codeEditor.value = examples[selected];

    updateLineNumbers();
    updateHighlight();

    clearOutput();

    generatedCode.textContent = "// Generated JavaScript will appear here";

    lastGeneratedCode = "";

    setStatus("Example loaded", "ready");
  }
}

// ==========================================
// CONSOLE INPUT PROMPT (IN-CONSOLE)
// ==========================================

function requestConsoleInput(promptText) {
  removePlaceholder();

  return new Promise((resolve) => {
    const row = document.createElement("div");
    row.className = "output-input-row";
    row.style.cssText = `
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 6px 0;
      font-family: "Fira Code", "Consolas", monospace;
    `;

    const label = document.createElement("span");
    label.textContent = promptText ? `${promptText} ` : "> ";
    label.style.cssText = `
      color: #a78bfa;
      white-space: pre-wrap;
    `;

    const input = document.createElement("input");
    input.type = "text";
    input.placeholder = "Type and press Enter...";
    input.style.cssText = `
      flex: 1;
      min-width: 80px;
      background: rgba(15, 23, 42, 0.45);
      border: none;
      border-bottom: 1.5px solid #6366f1;
      border-radius: 4px 4px 0 0;
      color: #f8fafc;
      padding: 4px 8px;
      outline: none;
      font-family: inherit;
      font-size: inherit;
    `;

    row.append(label, input);
    outputConsole.appendChild(row);
    outputConsole.scrollTop = outputConsole.scrollHeight;
    input.focus();

    setStatus("Waiting for input...", "running");

    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        const value = input.value;
        input.disabled = true;
        input.style.background = "transparent";
        input.style.borderBottom = "none";
        input.style.color = "#36d399";
        input.placeholder = "";

        setStatus("Executing...", "running");
        resolve(value);
      }
    });
  });
}

// ==========================================
// RUN CODE
// ==========================================

async function runCode() {
  const source = codeEditor.value.trim();

  if (!source) {
    showError(
      "Editor is empty. Write some NiyomScript code first.",
      "",
      "Input Error",
    );

    setStatus("Empty code", "error");
    return;
  }

  runBtn.disabled = true;
  runBtn.innerHTML = "<span>⏳</span> Running...";

  clearOutput();

  lastGeneratedCode = "";

  generatedCode.textContent = "// Transpiling your NiyomScript...";

  setStatus("Compiling...", "running");

  try {
    // Stage 1: Preprocessor
    const cleanedSource = preprocess(source);

    // Stage 2: Tokenizer
    const tokens = tokenize(cleanedSource);

    // Stage 3: Parser - AST generation
    const ast = parse(tokens);

    // Stage 4: AST validation
    validateAST(ast);

    // Stage 5: JavaScript generation
    const javascript = generate(ast);

    lastGeneratedCode = javascript;
    generatedCode.textContent = javascript;

    setStatus("Executing...", "running");

    // Stage 6: Execution Engine (with in-console input)
    const result = await runJavaScript(javascript, 2000, requestConsoleInput);

    // Display captured output
    if (result.output && result.output.length > 0) {
      result.output.forEach((line) => {
        addOutput(line);
      });
    }

    // Runtime error or timeout
    if (result.error) {
      const errorType = result.timedOut
        ? "Execution Timeout"
        : "Runtime Error";

      showError(result.error, source, errorType);

      if (result.timedOut) {
        setStatus("Execution timed out", "error");
      } else {
        setStatus("Runtime error", "error");
      }

      return;
    }

    // No output
    if (!result.output || result.output.length === 0) {
      addInfo("Program executed successfully. No output.");
    }

    setStatus("Execution completed", "success");
  } catch (error) {
    // Compiler / syntax error
    showError(error.message || String(error), source, "Syntax Error");

    generatedCode.textContent = "// JavaScript generation failed";

    setStatus("Compilation failed", "error");
  } finally {
    runBtn.disabled = false;
    runBtn.innerHTML = "<span>▶</span> Run Code";
  }
}

// ==========================================
// OUTPUT FUNCTIONS
// ==========================================

// Add output line
function addOutput(value) {
  removePlaceholder();

  const line = document.createElement("div");

  line.className = "output-line";
  line.textContent = String(value);

  outputConsole.appendChild(line);
}

// Add information message
function addInfo(message) {
  removePlaceholder();

  const line = document.createElement("div");

  line.style.color = "#8491a7";
  line.style.padding = "6px 0";
  line.textContent = message;

  outputConsole.appendChild(line);
}

// ==========================================
// ERROR CONSOLE UI
// ==========================================

// Extract line and column from parser error message
function getErrorLocation(message) {
  const match = String(message).match(
    /\bline\s+(\d+)(?:,\s*column\s+(\d+))?/i,
  );

  if (!match) {
    return null;
  }

  return {
    line: Number(match[1]),
    column: match[2] ? Number(match[2]) : null,
  };
}

// Show a styled error card
function showError(message, source = "", type = "Error") {
  removePlaceholder();

  const errorCard = document.createElement("div");

  errorCard.style.cssText = `
        margin: 8px 0;
        padding: 14px;
        border: 1px solid rgba(248, 113, 113, 0.25);
        border-left: 3px solid #f87171;
        border-radius: 10px;
        background: rgba(248, 113, 113, 0.06);
        font-family: inherit;
        overflow-wrap: anywhere;
    `;

  const location = getErrorLocation(message);

  // Error header
  const header = document.createElement("div");

  header.style.cssText = `
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 8px;
        margin-bottom: 10px;
    `;

  const badge = document.createElement("span");

  badge.textContent = type;
  badge.style.cssText = `
        display: inline-block;
        padding: 4px 8px;
        border-radius: 5px;
        background: rgba(248, 113, 113, 0.13);
        color: #f87171;
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 0.5px;
    `;

  header.appendChild(badge);

  if (location) {
    const locationText = document.createElement("span");

    locationText.textContent = location.column
      ? `Line ${location.line} · Column ${location.column}`
      : `Line ${location.line}`;

    locationText.style.cssText = `
            color: #a0aec0;
            font-size: 12px;
        `;

    header.appendChild(locationText);
  }

  // Error message
  const messageElement = document.createElement("div");

  messageElement.textContent = String(message);
  messageElement.style.cssText = `
        color: #fca5a5;
        font-size: 13px;
        line-height: 1.7;
        margin-bottom: 8px;
    `;

  errorCard.append(header, messageElement);

  // Display source line and error pointer if location exists
  if (location && source) {
    const lines = source.split(/\r?\n/);
    const errorLine = lines[location.line - 1];

    if (errorLine !== undefined) {
      const codeBox = document.createElement("div");

      codeBox.style.cssText = `
                margin-top: 8px;
                padding: 10px;
                border-radius: 7px;
                background: rgba(15, 23, 42, 0.65);
                overflow-x: auto;
                font-family: "Fira Code", "Consolas", monospace;
                font-size: 12px;
                line-height: 1.8;
            `;

      const lineRow = document.createElement("div");

      lineRow.style.cssText = `
                display: flex;
                gap: 12px;
                white-space: pre;
            `;

      const lineNumber = document.createElement("span");

      lineNumber.textContent = String(location.line);
      lineNumber.style.cssText = `
                min-width: 20px;
                color: #64748b;
                user-select: none;
            `;

      const codeText = document.createElement("span");

      codeText.textContent = errorLine;
      codeText.style.color = "#fca5a5";

      lineRow.append(lineNumber, codeText);
      codeBox.appendChild(lineRow);

      // Error pointer
      if (location.column !== null) {
        const pointerRow = document.createElement("div");

        pointerRow.style.cssText = `
                    display: flex;
                    gap: 12px;
                    white-space: pre;
                `;

        const emptyNumber = document.createElement("span");
        emptyNumber.style.minWidth = "20px";

        const pointer = document.createElement("span");

        const safeColumn = Math.max(
          1,
          Math.min(location.column, errorLine.length + 1),
        );

        pointer.textContent = " ".repeat(safeColumn - 1) + "^";

        pointer.style.cssText = `
                    color: #f87171;
                    font-weight: bold;
                `;

        pointerRow.append(emptyNumber, pointer);
        codeBox.appendChild(pointerRow);
      }

      errorCard.appendChild(codeBox);
    }
  }

  outputConsole.appendChild(errorCard);
}

// Remove console placeholder
function removePlaceholder() {
  const placeholder = outputConsole.querySelector(".console-placeholder");

  if (placeholder) {
    placeholder.remove();
  }
}

// Clear output console
function clearOutput() {
  outputConsole.replaceChildren();

  const placeholder = document.createElement("div");

  placeholder.className = "console-placeholder";

  const icon = document.createElement("div");
  icon.className = "placeholder-icon";
  icon.textContent = "⌘";

  const message = document.createElement("p");
  message.textContent = "Your program output will appear here.";

  const hint = document.createElement("span");
  hint.textContent = "Press Run to execute your code.";

  placeholder.append(icon, message, hint);

  outputConsole.appendChild(placeholder);

  setStatus("Ready", "ready");
}

// ==========================================
// EDITOR FUNCTIONS
// ==========================================

// Clear editor
function clearCode() {
  codeEditor.value = "";

  updateLineNumbers();
  updateHighlight();

  clearOutput();

  generatedCode.textContent = "// Generated JavaScript will appear here";

  lastGeneratedCode = "";

  codeEditor.focus();
}

// Copy generated JavaScript
async function copyGeneratedCode() {
  if (!lastGeneratedCode) {
    setStatus("No generated code to copy", "error");
    return;
  }

  try {
    await navigator.clipboard.writeText(lastGeneratedCode);

    copyJsBtn.textContent = "Copied!";

    setTimeout(() => {
      copyJsBtn.textContent = "Copy";
    }, 1200);

    setStatus("JavaScript copied", "success");
  } catch {
    setStatus("Clipboard access denied", "error");
  }
}

// Update line numbers
function updateLineNumbers() {
  const totalLines = codeEditor.value.split("\n").length;

  let numbers = "";

  for (let i = 1; i <= totalLines; i++) {
    numbers += i + "\n";
  }

  lineNumbers.textContent = numbers;
}

// Sync line number scrolling
function syncLineNumberScroll() {
  lineNumbers.scrollTop = codeEditor.scrollTop;
}

// ==========================================
// EDITOR KEYBOARD HANDLING
// ==========================================

function handleEditorKeydown(event) {
  // Tab indentation
  if (event.key === "Tab") {
    event.preventDefault();

    const start = codeEditor.selectionStart;
    const end = codeEditor.selectionEnd;

    codeEditor.value =
      codeEditor.value.substring(0, start) +
      "    " +
      codeEditor.value.substring(end);

    codeEditor.selectionStart = codeEditor.selectionEnd = start + 4;

    updateLineNumbers();
    updateHighlight();
  }

  // Ctrl + Enter runs the code
  if (event.ctrlKey && event.key === "Enter") {
    event.preventDefault();

    runCode();
  }
}

// ==========================================
// FOOTER STATUS
// ==========================================

function setStatus(message, type = "ready") {
  footerStatus.innerHTML = "";

  const dot = document.createElement("span");
  dot.className = "status-dot";

  if (type === "error") {
    dot.style.background = "#fb7185";
  } else if (type === "running") {
    dot.style.background = "#fbbf24";
  } else if (type === "success") {
    dot.style.background = "#36d399";
  } else {
    dot.style.background = "#8491a7";
  }

  const text = document.createElement("span");
  text.textContent = message;

  footerStatus.append(dot, text);
}

// ==========================================
// START APPLICATION
// ==========================================

init();

// ==========================================
// DOCUMENTATION ACTIVE SIDEBAR
// ==========================================

const documentationArticles = document.querySelectorAll(".docs-article");
const documentationLinks = document.querySelectorAll(".docs-link");

function setActiveDocumentationLink(id) {
  documentationLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${id}`);
  });
}

if (documentationArticles.length && documentationLinks.length) {
  const observer = new IntersectionObserver(
    (entries) => {
      const visibleArticles = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

      if (visibleArticles.length > 0) {
        setActiveDocumentationLink(visibleArticles[0].target.id);
      }
    },
    {
      root: null,
      rootMargin: "-120px 0px -55% 0px",
      threshold: [0, 0.1, 0.25, 0.5],
    },
  );

  documentationArticles.forEach((article) => observer.observe(article));

  documentationLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const targetId = link.getAttribute("href")?.slice(1);

      if (targetId) {
        setActiveDocumentationLink(targetId);
      }
    });
  });
}

// ==========================================
// DOCUMENTATION CODE COPY BUTTON
// ==========================================

document.querySelectorAll(".docs-code-card").forEach((card) => {
  const code = card.querySelector("pre code, pre");

  if (!code) return;

  const header = card.querySelector(".code-card-header");

  if (!header || header.querySelector(".docs-copy-btn")) return;

  const copyButton = document.createElement("button");

  copyButton.className = "docs-copy-btn";
  copyButton.textContent = "Copy";

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(code.innerText);

      copyButton.textContent = "Copied!";

      setTimeout(() => {
        copyButton.textContent = "Copy";
      }, 1500);
    } catch {
      copyButton.textContent = "Failed";

      setTimeout(() => {
        copyButton.textContent = "Copy";
      }, 1500);
    }
  });

  header.appendChild(copyButton);
});