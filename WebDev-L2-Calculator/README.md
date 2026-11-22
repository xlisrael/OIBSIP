# Browser Calculator

A clean, dependency-free calculator that runs entirely in the browser. It handles basic arithmetic, chained expressions with correct operator precedence, decimals, backspace/clear, and friendly error handling — built with **HTML5**, **CSS3 Grid**, and **Vanilla JavaScript**, with **no `eval()`**, no framework, and no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-none-22c55e?style=flat-square)

## Highlights

- **Zero setup** — open `calculator.html` in a browser and start calculating.
- **No `eval()`** — expressions are parsed by a small custom recursive-descent parser.
- **Correct precedence** — `×` and `÷` are evaluated before `+` and `−`, so `5 + 3 × 2 = 11`.
- **Chained operations** — keep operating on the last result without pressing clear.
- **Graceful errors** — division by zero, malformed input, and out-of-range results show readable messages instead of crashing.
- **Mouse, touch, and keyboard** support with accessible labels and visible focus states.
- **Responsive** — the 4-column grid adapts to narrow screens.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Usage](#usage)
- [How It Works](#how-it-works)
- [Feature Checklist](#feature-checklist)
- [Manual Test Cases](#manual-test-cases)
- [References](#references)

## Tech Stack

| Layer | Technology |
| --- | --- |
| Structure | HTML5 |
| Styling | CSS3 — Grid layout, custom properties, transitions, media queries |
| Logic | Vanilla JavaScript (ES6+), no libraries or frameworks |

## Project Structure

```text
WebDev-L2-Calculator/
├── calculator.html   # Display + button grid; links CSS and JS
├── style.css         # Theme, CSS Grid layout, button states, responsive rules
├── script.js         # State, custom parser, actions, and event listeners
└── README.md         # This documentation
```

## Getting Started

No installation, package manager, or compilation is needed.

1. Download or clone this folder so the three source files stay together.
2. Open `calculator.html` in any modern browser (double-click it or drag it into a tab).

Optional — serve the folder locally instead:

```bash
cd WebDev-L2-Calculator
python3 -m http.server 8000
```

Then visit <http://localhost:8000/calculator.html>. This is not required; the app also works from `file://`.

## Usage

### Buttons

| Button | Action |
| --- | --- |
| `0`–`9` | Enter a digit (replaces a leading zero) |
| `.` | Add a decimal point; only one per number |
| `+`, `−`, `×`, `÷` | Choose an operation; pressing another operator replaces it |
| `=` | Evaluate the expression and show the result |
| `C` | Reset everything to `0` |
| `⌫` | Delete the last entered character |

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a digit |
| `+`, `-`, `*`, `/` | Add, subtract, multiply, divide (`-` → `−`, `*` → `×`, `/` → `÷`) |
| `.` or `,` | Decimal point |
| `Enter` or `=` | Evaluate |
| `Backspace` or `Delete` | Delete last character |
| `Esc`, `c`, or `C` | Clear |

The display has two lines: the top line shows the expression being built (or the previous expression with `=` after a calculation), and the large line shows the current input or result.

## How It Works

### State

Four variables in `script.js` drive the UI:

- `expression` — the raw input string, using `−`, `×`, and `÷` symbols.
- `lastExpression` — the expression that produced the last result, shown above the answer.
- `errorMessage` — the active error text, which switches the display into error styling.
- `justEvaluated` — tracks whether `=` was just pressed, so the next digit starts a fresh calculation.

Every change calls `render()`, which keeps the display, error state, and accessibility status in sync.

### Evaluation without `eval()`

`evaluate(input)` is a hand-written parser with three layered functions:

1. `parseExpression()` handles `+` and `−` (lowest precedence).
2. `parseTerm()` handles `×` and `÷`.
3. `parseFactor()` reads numbers and unary `+`/`−` signs, converting tokens with `parseFloat()`.

That layering enforces standard arithmetic precedence and supports expressions such as `2 + 3 × 4 − 6 ÷ 2 = 11`. Finite results are tidied by `formatResult()` (rounded to 12 significant digits, with special handling for very small and very large numbers), and negative values use the typographic minus sign.

### Input rules

- A leading `0` is replaced when you type another digit; `0.` is allowed.
- A second decimal point in the same number is ignored.
- Typing a new operator after an operator replaces the previous one.
- A leading `−` is treated as a unary minus (the parser also understands unary signs after operators).
- After a result, typing a digit or `.` begins a new expression; typing an operator continues from the result.

### Errors

| Error message | Trigger |
| --- | --- |
| `Error: Cannot divide by zero` | Any division by `0` |
| `Error: Invalid expression` | Input that cannot be parsed |
| `Error: Number out of range` | A non-finite result |

Press `C`, `⌫`, or any digit to recover from an error state.

### Events

All buttons are registered with `addEventListener()` on the `#keys .key` collection — there are no inline `onclick` attributes in the HTML. A single `handleAction()` function uses a `switch` statement to dispatch `digit`, `decimal`, `operator`, `equals`, `clear`, and `backspace` actions. A global `keydown` listener maps physical keys to the same actions, so mouse and keyboard input follow identical rules.

## Feature Checklist

- [x] Display screen that shows the current input and result
- [x] Numeric buttons (`0`–`9`) and a decimal point button
- [x] Operator buttons: addition (`+`), subtraction (`−`), multiplication (`×`), division (`÷`)
- [x] Equals (`=`) button to evaluate the expression
- [x] Clear (`C`) button to reset the display
- [x] Backspace/Delete button to remove the last entered character
- [x] Prevent division by zero: display an error message instead of crashing
- [x] Operator chaining: sequential operations (e.g., `5 + 3 × 2`) without a full reset
- [x] CSS Grid used for button layout alignment
- [x] Event listeners on all buttons (no inline `onclick` attributes in HTML)
- [x] Bonus: correct operator precedence, unary minus, keyboard shortcuts, accessible labels, responsive layout

## Manual Test Cases

| Sequence | Expected result |
| --- | --- |
| `7` `+` `8` `=` | `15` |
| `5` `+` `3` `×` `2` `=` | `11` (multiplication before addition) |
| `2` `+` `3` `×` `4` `−` `6` `÷` `2` `=` | `11` |
| `10` `÷` `4` `=` | `2.5` |
| `−` `3` `+` `5` `=` | `2` (unary minus) |
| `8` `÷` `0` `=` | `Error: Cannot divide by zero` |
| `1` `.` `5` `×` `2` `=` | `3` |
| `1` `.` `.` | Second decimal point ignored |
| `9` `⌫` | Display returns to `0` |
| `C` at any time | Display resets to `0` and errors clear |
| `2` `+` `3` `=` then `4` `=` | `4` (new calculation after a result) |
| Type `1`, `+`, `-`, `3`, `=` on the keyboard | `−2` (a new operator replaces the previous one) |

## References

Sources used while researching and building this project:

1. [YouTube — search: "vanilla JavaScript calculator project tutorial"](https://www.youtube.com/results?search_query=vanilla+JavaScript+calculator+project+tutorial)
2. [MDN — `EventTarget.addEventListener()`](https://developer.mozilla.org/en-US/docs/Web/API/EventTarget/addEventListener)
3. [MDN — `switch` statement](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/switch)
4. [MDN — `parseFloat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/parseFloat)
5. [MDN — `Number.isFinite()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Number/isFinite)
6. [MDN — CSS Grid Layout](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout)

`eval()` was deliberately avoided: a custom parser is safer, predictable, and makes operator precedence explicit.

---

Built as the calculator task for the OIBSIP Web Development program (Level 2).
