"use strict";

const display = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const currentEl = document.getElementById("current");

const OPERATORS = ["+", "−", "×", "÷"];
const MAX_EXPRESSION_LENGTH = 24;
const ERROR_MESSAGES = {
  divisionByZero: "Error: Cannot divide by zero",
  invalid: "Error: Invalid expression",
  range: "Error: Number out of range"
};

let expression = "";
let lastExpression = "";
let errorMessage = "";
let justEvaluated = false;
let caret = 0;

function isOperator(char) {
  return OPERATORS.includes(char);
}

function isUnaryPosition(index) {
  if (index <= 0) {
    return true;
  }
  return isOperator(expression[index - 1]);
}

function formatResult(value) {
  if (!Number.isFinite(value)) {
    throw new Error("range");
  }
  const rounded = parseFloat(value.toPrecision(12));
  let text;
  if (Math.abs(rounded) >= 1e21) {
    text = BigInt(Math.trunc(rounded)).toString();
  } else if (rounded !== 0 && Math.abs(rounded) < 1e-6) {
    text = rounded.toFixed(20).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
  } else {
    text = String(rounded);
  }
  return text.startsWith("-") ? "−" + text.slice(1) : text;
}

function evaluate(input) {
  let index = 0;

  function parseFactor() {
    while (index < input.length && input[index] === " ") {
      index++;
    }
    let sign = 1;
    while (index < input.length && (input[index] === "+" || input[index] === "−")) {
      if (input[index] === "−") {
        sign = -sign;
      }
      index++;
      while (index < input.length && input[index] === " ") {
        index++;
      }
    }
    const start = index;
    while (index < input.length && /[\d.]/.test(input[index])) {
      index++;
    }
    const token = input.slice(start, index);
    if (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      throw new Error("invalid");
    }
    const value = parseFloat(token);
    if (Number.isNaN(value)) {
      throw new Error("invalid");
    }
    return sign * value;
  }

  function parseTerm() {
    let value = parseFactor();
    while (index < input.length && (input[index] === "×" || input[index] === "÷")) {
      const operator = input[index];
      index++;
      const right = parseFactor();
      if (operator === "÷" && right === 0) {
        throw new Error("divisionByZero");
      }
      value = operator === "×" ? value * right : value / right;
    }
    return value;
  }

  function parseExpression() {
    let value = parseTerm();
    while (index < input.length && (input[index] === "+" || input[index] === "−")) {
      const operator = input[index];
      index++;
      const right = parseTerm();
      value = operator === "+" ? value + right : value - right;
    }
    return value;
  }

  const result = parseExpression();
  while (index < input.length && input[index] === " ") {
    index++;
  }
  if (index !== input.length) {
    throw new Error("invalid");
  }
  return result;
}

function formatExpression(text) {
  if (text.length <= MAX_EXPRESSION_LENGTH) {
    return text;
  }
  return "…" + text.slice(-(MAX_EXPRESSION_LENGTH - 1));
}

/* ---------- Editable display ---------- */

function getSelection() {
  const start = currentEl.selectionStart;
  const end = currentEl.selectionEnd;
  if (start === null || end === null) {
    return { start: caret, end: caret };
  }
  return {
    start: Math.min(start, expression.length),
    end: Math.min(end, expression.length)
  };
}

function focusField(position) {
  const pos = Math.max(0, Math.min(position ?? expression.length, expression.length));
  currentEl.focus();
  currentEl.setSelectionRange(pos, pos);
  caret = pos;
}

function render() {
  display.classList.toggle("error", Boolean(errorMessage));
  if (errorMessage) {
    expressionEl.textContent = errorMessage;
  } else {
    expressionEl.textContent = justEvaluated && lastExpression
      ? formatExpression(lastExpression + "=")
      : "";
  }
  currentEl.value = expression;
  const pos = Math.min(caret, currentEl.value.length);
  currentEl.setSelectionRange(pos, pos);
}

function sanitizeInput(raw, rawCaret) {
  const aliases = { "-": "−", "*": "×", "/": "÷", ",": "." };
  let value = "";
  let nextCaret = rawCaret;
  for (let index = 0; index < raw.length; index++) {
    const char = Object.hasOwn(aliases, raw[index]) ? aliases[raw[index]] : raw[index];
    if (!/^[0-9.+−×÷]$/.test(char)) {
      if (index < rawCaret) {
        nextCaret--;
      }
      continue;
    }
    value += char;
  }
  return { value: value, caret: Math.max(0, Math.min(nextCaret, value.length)) };
}

function clearError() {
  errorMessage = "";
}

function leadingZeroRange(position) {
  const before = expression.slice(0, position);
  const after = expression.slice(position);
  if (after && !isOperator(after[0])) {
    return null;
  }
  if (!/(?:^|[+−×÷])−?0$/.test(before)) {
    return null;
  }
  let start = position - 1;
  if (start > 0 && expression[start - 1] === "−" && isUnaryPosition(start - 1)) {
    start--;
  }
  return { start: start, end: position };
}

/* ---------- Actions ---------- */

function clearAll() {
  expression = "";
  lastExpression = "";
  errorMessage = "";
  justEvaluated = false;
  caret = 0;
  render();
  focusField(0);
}

function backspace() {
  clearError();
  if (justEvaluated) {
    justEvaluated = false;
    lastExpression = "";
  }
  const selection = getSelection();
  if (selection.start !== selection.end) {
    expression = expression.slice(0, selection.start) + expression.slice(selection.end);
    caret = selection.start;
  } else if (selection.start > 0) {
    expression = expression.slice(0, selection.start - 1) + expression.slice(selection.start);
    caret = selection.start - 1;
  }
  render();
  focusField(caret);
}

function inputDigit(digit) {
  clearError();
  if (justEvaluated) {
    expression = digit;
    lastExpression = "";
    justEvaluated = false;
    caret = digit.length;
    render();
    focusField(caret);
    return;
  }
  const selection = getSelection();
  const zero = selection.start === selection.end ? leadingZeroRange(selection.start) : null;
  const from = zero ? zero.start : selection.start;
  const to = zero ? zero.end : selection.end;
  expression = expression.slice(0, from) + digit + expression.slice(to);
  caret = from + digit.length;
  render();
  focusField(caret);
}

function inputDecimal() {
  clearError();
  if (justEvaluated) {
    expression = "0.";
    lastExpression = "";
    justEvaluated = false;
    caret = 2;
    render();
    focusField(caret);
    return;
  }
  const selection = getSelection();
  const text = expression.slice(0, selection.start) + expression.slice(selection.end);
  let left = selection.start;
  let right = selection.start;
  while (left > 0 && /[\d.]/.test(text[left - 1])) {
    left--;
  }
  while (right < text.length && /[\d.]/.test(text[right])) {
    right++;
  }
  if (text.slice(left, right).includes(".")) {
    expression = text;
    caret = selection.start;
    render();
    focusField(caret);
    return;
  }
  const insert = left === right ? "0." : ".";
  expression = text.slice(0, selection.start) + insert + text.slice(selection.start);
  caret = selection.start + insert.length;
  render();
  focusField(caret);
}

function inputOperator(operator) {
  clearError();
  if (justEvaluated) {
    justEvaluated = false;
    lastExpression = "";
    expression += operator;
    caret = expression.length;
    render();
    focusField(caret);
    return;
  }
  const selection = getSelection();
  let text = expression;
  let from = selection.start;
  let to = selection.end;
  if (selection.start === selection.end) {
    if (from > 0 && text[from - 1] === "." && /\d/.test(text[from - 2] || "")) {
      text = text.slice(0, from - 1) + text.slice(from);
      from--;
      to = from;
    }
    if (from > 0 && isOperator(text[from - 1])) {
      from--;
      to = from + 1;
    } else if (from < text.length && isOperator(text[from])) {
      to = from + 1;
    }
  }
  expression = text.slice(0, from) + operator + text.slice(to);
  caret = from + operator.length;
  render();
  focusField(caret);
}

function calculate() {
  if (errorMessage || expression === "") {
    return;
  }
  const input = expression;
  try {
    const formatted = formatResult(evaluate(input));
    lastExpression = input;
    expression = formatted;
    justEvaluated = true;
    errorMessage = "";
  } catch (error) {
    errorMessage = ERROR_MESSAGES[error.message] || ERROR_MESSAGES.invalid;
    lastExpression = "";
    justEvaluated = false;
  }
  caret = expression.length;
  render();
  focusField(caret);
}

function handleAction(action, value) {
  switch (action) {
    case "digit":
      inputDigit(value);
      break;
    case "decimal":
      inputDecimal();
      break;
    case "operator":
      inputOperator(value);
      break;
    case "equals":
      calculate();
      break;
    case "clear":
      clearAll();
      break;
    case "backspace":
      backspace();
      break;
  }
}

/* ---------- Events ---------- */

document.querySelectorAll("#keys .key").forEach((button) => {
  button.addEventListener("click", () => {
    const value = button.dataset.value;
    if (button.dataset.action) {
      handleAction(button.dataset.action, value);
      return;
    }
    if (/^\d$/.test(value)) {
      handleAction("digit", value);
    } else if (value === ".") {
      handleAction("decimal");
    } else if (isOperator(value)) {
      handleAction("operator", value);
    } else if (value === "=") {
      handleAction("equals");
    }
  });
});

currentEl.addEventListener("input", () => {
  const raw = currentEl.value;
  const rawCaret = currentEl.selectionStart ?? raw.length;
  const sanitized = sanitizeInput(raw, rawCaret);
  expression = sanitized.value;
  caret = sanitized.caret;
  clearError();
  if (justEvaluated) {
    justEvaluated = false;
    lastExpression = "";
  }
  render();
});

["keyup", "click", "select"].forEach((type) => {
  currentEl.addEventListener(type, () => {
    if (currentEl.selectionStart !== null) {
      caret = currentEl.selectionStart;
    }
  });
});

const KEY_MAP = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  ".": ".",
  ",": ".",
  "=": "="
};

document.addEventListener("keydown", (event) => {
  if (event.target === currentEl) {
    if (event.key === "Enter" || event.key === "=") {
      event.preventDefault();
      calculate();
    } else if (
      !event.ctrlKey && !event.metaKey && !event.altKey &&
      (event.key === "Escape" || event.key === "c" || event.key === "C")
    ) {
      event.preventDefault();
      clearAll();
    }
    return;
  }
  if (event.target && event.target.tagName === "BUTTON" && (event.key === "Enter" || event.key === " ")) {
    return;
  }
  if (event.ctrlKey || event.metaKey || event.altKey) {
    return;
  }
  if (/^\d$/.test(event.key)) {
    event.preventDefault();
    handleAction("digit", event.key);
    return;
  }
  if (Object.hasOwn(KEY_MAP, event.key)) {
    event.preventDefault();
    const mapped = KEY_MAP[event.key];
    if (mapped === ".") {
      handleAction("decimal");
    } else if (isOperator(mapped)) {
      handleAction("operator", mapped);
    } else if (mapped === "=") {
      handleAction("equals");
    }
    return;
  }
  switch (event.key) {
    case "Backspace":
    case "Delete":
      event.preventDefault();
      handleAction("backspace");
      break;
    case "Escape":
    case "c":
    case "C":
      event.preventDefault();
      handleAction("clear");
      break;
  }
});

render();
