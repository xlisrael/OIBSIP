# SecureAuth - Login Authentication System

A modern, responsive, client-side login authentication system built with **HTML5**, **CSS3**, and **Vanilla JavaScript (ES6+)**. This project demonstrates registration, login, password hashing, session management, and protected dashboard access using browser-native APIs.

## Oasis Infobyte Submission Metadata

- **Internship:** Oasis Infobyte - Web Development & Designing Internship
- **Level:** 2
- **Task:** 4 - Login Authentication System
- **Project Folder:** `OIBSIP/WebDev-L2-LoginAuthSystem/`
- **Stack:** HTML5, CSS3, Vanilla JavaScript (ES6+), Web Crypto API, localStorage/sessionStorage

## Feature Checklist

- [x] **Single-page view switching** between Login, Register, and Dashboard views
- [x] **Registration form** with Full Name, Email, Password, and Confirm Password fields
- [x] **Login form** with Email and Password fields
- [x] **Protected dashboard** hidden by default, shown only with an active session
- [x] **Welcome message** displaying the logged-in user's name
- [x] **User metadata** on dashboard (email, session start, account creation date)
- [x] **Simulated protected content cards** on the dashboard
- [x] **Logout button** that clears session and returns to login view
- [x] **Form validation** with clear feedback for empty/invalid submissions
- [x] **Password rules:** minimum 8 characters and at least 1 number
- [x] **SHA-256 password hashing** using the Web Crypto API (`crypto.subtle.digest`)
- [x] **No plain-text passwords** stored in browser storage
- [x] **Duplicate account check** prevents registering an existing email
- [x] **Generic login error** ("Invalid username or password") to avoid credential enumeration
- [x] **Session management** using `sessionStorage`
- [x] **Route/view protection** on page load - dashboard inaccessible without a valid session
- [x] **Modern glassmorphism UI** with gradients, focus states, and smooth transitions
- [x] **Mobile-responsive design** for desktop, tablet, and mobile screens

## Technical Architecture

### 1. View Management (SPA-style)
The application uses a single `index.html` file with three logical views:
- **Login View** - default entry point for unauthenticated users
- **Register View** - account creation form
- **Dashboard View** - protected content visible only after authentication

View switching is handled in `app.js` by toggling the `hidden` attribute and active classes, with CSS transitions for smooth appearance.

### 2. Password Hashing (SHA-256)
Passwords are never stored in plain text. Before storing or comparing credentials, the app hashes passwords using the browser's Web Crypto API:

```js
const data = new TextEncoder().encode(password);
const hashBuffer = await crypto.subtle.digest('SHA-256', data);
// ArrayBuffer converted to hex string for storage/comparison
```

- **Registration:** the password is hashed and the hex digest is stored in `localStorage` as `passwordHash`.
- **Login:** the entered password is hashed with the same algorithm and compared against the stored hash.

> **Note:** SHA-256 client-side hashing demonstrates the principle of never storing plain-text passwords. In a production system, password hashing should be performed server-side using a slow, salted algorithm such as bcrypt, scrypt, or Argon2.

### 3. Data Storage
- **`localStorage` (`secureauth_users`)**: Stores registered user records as a JSON array. Each record contains `id`, `name`, `email`, `passwordHash`, and `createdAt`. No plain-text passwords are stored.
- **`sessionStorage` (`secureauth_session`)**: Stores the active session object (`email`, `createdAt`) after successful login. Using `sessionStorage` means the session is scoped to the browser tab and cleared when the tab is closed.

### 4. Session Protection & Route Guard
On every page load, `protectRoute()` runs:
1. Reads the session from `sessionStorage`.
2. Verifies the session email maps to an existing registered user in `localStorage`.
3. If valid, renders and shows the dashboard.
4. If missing or stale, clears the session and shows the login view.

This prevents direct access to the protected dashboard view without an authenticated session.

### 5. Security-Conscious Behaviors
- **Generic login errors:** Failed logins display "Invalid username or password" regardless of whether the email or password was incorrect, reducing credential enumeration risk.
- **Duplicate check:** Registration rejects already-registered email addresses.
- **Input validation:** Empty submissions, invalid email format, weak passwords, and mismatched confirmations are blocked with clear user feedback.
- **Dummy hash on missing user:** On login, if the user is not found, a hash operation is still performed to reduce timing side-channel differences.

## File Structure

```text
OIBSIP/WebDev-L2-LoginAuthSystem/
├── index.html    # App structure: auth forms + protected dashboard
├── style.css     # Glassmorphism styling, layout, responsiveness
├── app.js        # Validation, hashing, storage, session, route protection
└── README.md     # Project documentation
```

## Setup & Usage Instructions

1. **Clone or download** the repository.
2. Navigate to the project folder:
   ```bash
   cd OIBSIP/WebDev-L2-LoginAuthSystem
   ```
3. **Run the app** using any static file server (recommended for consistent browser behavior):

   Using Python:
   ```bash
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000` in your browser.

   Or using VS Code, install the **Live Server** extension and click "Go Live".

4. **Test the flow:**
   - Register a new account (password must be 8+ chars and include a number).
   - Sign in with the registered credentials.
   - Verify the protected dashboard displays your name, metadata, and content cards.
   - Refresh the page - the session should persist and keep you on the dashboard.
   - Click **Logout** - session is cleared and login view is shown.
   - Try accessing dashboard state after logout by refreshing; you should remain on login.

## Browser Compatibility

- Works in modern browsers that support the **Web Crypto API** (`crypto.subtle`), ES6+, CSS Grid/Flexbox, and `backdrop-filter`.
- `crypto.subtle` is available in secure contexts (HTTPS or `localhost`).

## Screenshots

_Add screenshots of the Login, Register, and Dashboard views here before submission._

## Author

Created as part of the **Oasis Infobyte Web Development & Designing Internship** (Level 2, Task 4).
