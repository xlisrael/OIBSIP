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

function isOperator(char) {
  return OPERATORS.includes(char);
}

function isUnaryPosition(index) {
  if (index <= 0) {
    return true;
  }
  return isOperator(expression[index - 1]);
}

function getTrailingNumber() {
  const end = expression.length;
  let start = end;
  while (start > 0 && /[\d.]/.test(expression[start - 1])) {
    start--;
  }
  if (start === end) {
    return null;
  }
  if (start > 0 && expression[start - 1] === "−" && isUnaryPosition(start - 1)) {
    start--;
  }
  return { start: start, end: end, text: expression.slice(start, end) };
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

function render() {
  display.classList.toggle("error", Boolean(errorMessage));
  if (errorMessage) {
    expressionEl.textContent = "";
    currentEl.textContent = errorMessage;
    return;
  }
  expressionEl.textContent = lastExpression ? formatExpression(lastExpression + "=") : formatExpression(expression);
  const trailing = getTrailingNumber();
  currentEl.textContent = trailing ? trailing.text : expression || "0";
}

function clearAll() {
  expression = "";
  lastExpression = "";
  errorMessage = "";
  justEvaluated = false;
  render();
}

function backspace() {
  if (errorMessage) {
    clearAll();
    return;
  }
  if (justEvaluated) {
    justEvaluated = false;
    lastExpression = "";
  }
  expression = expression.slice(0, -1);
  if (expression === "−") {
    expression = "";
  }
  render();
}

function inputDigit(digit) {
  if (errorMessage || justEvaluated) {
    expression = digit;
    errorMessage = "";
    justEvaluated = false;
    lastExpression = "";
    render();
    return;
  }
  const trailing = getTrailingNumber();
  if (trailing && trailing.text.replace("−", "") === "0") {
    const sign = trailing.text.startsWith("−") ? "−" : "";
    expression = expression.slice(0, trailing.start) + sign + digit;
    render();
    return;
  }
  expression += digit;
  render();
}

function inputDecimal() {
  if (errorMessage || justEvaluated) {
    expression = "0.";
    errorMessage = "";
    justEvaluated = false;
    lastExpression = "";
    render();
    return;
  }
  const trailing = getTrailingNumber();
  if (trailing) {
    if (trailing.text.includes(".")) {
      return;
    }
    expression += ".";
  } else {
    expression += "0.";
  }
  render();
}

function inputOperator(operator) {
  if (errorMessage) {
    return;
  }
  if (justEvaluated) {
    justEvaluated = false;
    lastExpression = "";
  }
  if (expression === "") {
    if (operator === "−") {
      expression = "−";
      render();
    }
    return;
  }
  const trailing = getTrailingNumber();
  if (trailing) {
    if (trailing.text.endsWith(".")) {
      expression = expression.slice(0, -1);
    }
    expression += operator;
  } else {
    const lastIndex = expression.length - 1;
    if (expression[lastIndex] === "−" && isUnaryPosition(lastIndex)) {
      return;
    }
    expression = expression.slice(0, -1) + operator;
  }
  render();
}

function calculate() {
  if (errorMessage || expression === "") {
    return;
  }
  if (!getTrailingNumber()) {
    return;
  }
  const input = expression;
  try {
    const formatted = formatResult(evaluate(input));
    lastExpression = input;
    expression = formatted;
    justEvaluated = true;
    errorMessage = "";
    render();
  } catch (error) {
    errorMessage = ERROR_MESSAGES[error.message] || ERROR_MESSAGES.invalid;
    expression = "";
    lastExpression = "";
    justEvaluated = false;
    render();
  }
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

const KEY_MAP = {
  "+": "+",
  "-": "−",
  "*": "×",
  "/": "÷",
  ".": ".",
  ",": ".",
  "=": "=",
  "Enter": "="
};

document.addEventListener("keydown", (event) => {
  const key = event.key;
  if (event.target && event.target.tagName === "BUTTON" && (key === "Enter" || key === " ")) {
    return;
  }
  if (/^\d$/.test(key)) {
    event.preventDefault();
    handleAction("digit", key);
    return;
  }
  if (Object.hasOwn(KEY_MAP, key)) {
    event.preventDefault();
    const mapped = KEY_MAP[key];
    if (mapped === ".") {
      handleAction("decimal");
    } else if (isOperator(mapped)) {
      handleAction("operator", mapped);
    } else if (mapped === "=") {
      handleAction("equals");
    }
    return;
  }
  switch (key) {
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