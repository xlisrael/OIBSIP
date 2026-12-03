# Browser Calculator

A clean, dependency-free calculator that runs entirely in the browser. It handles basic arithmetic, chained expressions with correct operator precedence, decimals, backspace/clear, and friendly error handling — built with **HTML5**, **CSS3 Grid**, and **Vanilla JavaScript**, with **no `eval()`**, no framework, and no build step.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![No dependencies](https://img.shields.io/badge/dependencies-none-22c55e?style=flat-square)

## Highlights

- **Zero setup** — open `calculator.html` in a browser and start calculating.
- **Editable display** — click into the expression, fix a digit or operator with the keyboard or buttons, and solve again.
- **Clean display** — the full expression stays in the main field while you type; the smaller top line only appears after `=` (or for an error).
- **No `eval()`** — expressions are parsed by a small custom recursive-descent parser.
- **Correct precedence** — `×` and `÷` are evaluated before `+` and `−`, so `5 + 3 × 2 = 11`.
- **Chained operations** — keep operating on the last result without pressing clear.
- **Graceful errors** — division by zero, malformed input, and out-of-range results show readable messages above the display while your input stays editable.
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
| `0`–`9` | Insert a digit at the cursor (replaces a leading zero or selected text) |
| `.` | Add a decimal point; only one per number |
| `+`, `−`, `×`, `÷` | Insert an operation at the cursor; a neighbouring operator is replaced |
| `=` | Evaluate the expression and show the result |
| `C` | Reset everything (the display shows `0` again) |
| `⌫` | Delete the character before the cursor (or the selection) |

### Editing directly

The large display is a real text field. Click anywhere in it, move the cursor, and type to correct a typo: `-`, `*`, and `/` are automatically converted to `−`, `×`, and `÷`, invalid characters are ignored, and `Enter` or `=` solves the edited expression. Buttons insert at the same cursor position, so you can mix clicking and typing.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `0`–`9` | Enter a digit |
| `+`, `-`, `*`, `/` | Add, subtract, multiply, divide (`-` → `−`, `*` → `×`, `/` → `÷`) |
| `.` or `,` | Decimal point |
| `Enter` or `=` | Evaluate |
| `Backspace` or `Delete` | Delete the last character (native editing inside the display) |
| `Esc`, `c`, or `C` | Clear |

With focus outside the display, the same digit/operator keys and shortcuts work globally. `Ctrl`/`Cmd` shortcuts such as copy and paste are left untouched.

While you type, the large field holds the entire expression. The smaller top line stays empty until you press `=` or `Enter` — it then shows the expression you just solved with a trailing `=`, while the answer remains in the large field. Press an operator next to keep calculating from that answer, and the top line clears again.

## How It Works

### State

Five variables in `script.js` drive the UI:

- `expression` — the raw input string, using `−`, `×`, and `÷` symbols.
- `lastExpression` — the expression that produced the last result, shown above the answer after `=`.
- `errorMessage` — the active error text shown above the display when a calculation fails.
- `justEvaluated` — tracks whether `=` was just pressed, so a digit or decimal starts fresh but an operator continues from the result.
- `caret` — the cursor position kept in sync so button input and direct typing insert at the same place.

Every change calls `render()`, which keeps the display, error state, and caret in sync.

### Evaluation without `eval()`

`evaluate(input)` is a hand-written parser with three layered functions:

1. `parseExpression()` handles `+` and `−` (lowest precedence).
2. `parseTerm()` handles `×` and `÷`.
3. `parseFactor()` reads numbers and unary `+`/`−` signs, converting tokens with `parseFloat()`.

That layering enforces standard arithmetic precedence and supports expressions such as `2 + 3 × 4 − 6 ÷ 2 = 11`. Finite results are tidied by `formatResult()` (rounded to 12 significant digits, with special handling for very small and very large numbers), and negative values use the typographic minus sign.

### Input rules

- A leading `0` is replaced when you type another digit; `0.` is allowed.
- A second decimal point in the same number is ignored.
- Typing a new operator next to an existing operator replaces it.
- The large display is editable: you can place the cursor anywhere to insert, overwrite, or delete just the character that is wrong.
- After a result, typing a digit or `.` begins a new expression; typing an operator continues from the result and clears the top summary line.

### Errors

| Error message | Trigger |
| --- | --- |
| `Error: Cannot divide by zero` | Any division by `0` |
| `Error: Invalid expression` | Input that cannot be parsed |
| `Error: Number out of range` | A non-finite result |

The invalid expression remains in the large field so you can fix just the mistake (for example, change the `0` in `8÷0` to a `2`) and press `=`. Typing, pressing `⌫`, or pressing `C` clears the error message.

### Events

All buttons are registered with `addEventListener()` on the `#keys .key` collection — there are no inline `onclick` attributes in the HTML. A single `handleAction()` function uses a `switch` statement to dispatch `digit`, `decimal`, `operator`, `equals`, `clear`, and `backspace` actions. The display input also listens for `input` so direct typing is normalized in place (`- * / ,` → `− × ÷ .`, invalid chars removed) at the current caret. A global `keydown` listener maps physical keys to the same actions when focus is outside the display, while leaving normal editing and `Ctrl`/`Cmd` shortcuts alone inside it.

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
- [x] Bonus: correct operator precedence, editable display/cursor insertion, keyboard shortcuts, accessible labels, responsive layout

## Manual Test Cases

| Sequence | Expected result |
| --- | --- |
| `7` `+` `8` `=` | `15` |
| `5` `+` `3` `×` `2` `=` | `11` (multiplication before addition) |
| `2` `+` `3` `×` `4` `−` `6` `÷` `2` `=` | `11` |
| `10` `÷` `4` `=` | `2.5` |
| `−` `3` `+` `5` `=` | `2` (unary minus) |
| `8` `÷` `0` `=` | `Error: Cannot divide by zero` shown on top line; `8÷0` stays editable below |
| Edit `8÷0` to `8÷2`, press `=` | `4` (fix only the mistake) |
| `1` `.` `5` `×` `2` `=` | `3` |
| `1` `.` `.` | Second decimal point ignored |
| `9` `⌫` | Display becomes empty and shows placeholder `0` |
| `C` at any time | Display resets and errors clear |
| `5` `+` `3` `×` `2` `=` then `+` `4` `=` | `15` (result remains on main line, continues the operation) |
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
