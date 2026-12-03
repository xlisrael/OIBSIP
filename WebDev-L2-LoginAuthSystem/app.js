/**
 * SecureAuth - Client-side Login Authentication System
 * Oasis Infobyte Web Development & Designing Internship - Level 2 Task 4
 *
 * Features:
 * - Registration/Login view switching
 * - Form validation with clear feedback
 * - Password hashing using Web Crypto API (SHA-256)
 * - User storage in localStorage (hashed passwords only)
 * - Duplicate account detection
 * - Generic login errors to avoid credential enumeration
 * - Session management via sessionStorage
 * - Route/view protection on page load
 * - Logout with session cleanup
 */

(function () {
  'use strict';

  // =========================================
  // Constants & Storage Keys
  // =========================================
  const USERS_KEY = 'secureauth_users';
  const SESSION_KEY = 'secureauth_session';
  const MIN_PASSWORD_LENGTH = 8;

  // =========================================
  // DOM References
  // =========================================
  const authCard = document.getElementById('auth-card');
  const loginView = document.getElementById('login-view');
  const registerView = document.getElementById('register-view');
  const dashboardView = document.getElementById('dashboard-view');

  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');

  const loginEmail = document.getElementById('login-email');
  const loginPassword = document.getElementById('login-password');
  const loginFeedback = document.getElementById('login-feedback');
  const loginBtn = document.getElementById('login-btn');

  const registerName = document.getElementById('register-name');
  const registerEmail = document.getElementById('register-email');
  const registerPassword = document.getElementById('register-password');
  const registerConfirm = document.getElementById('register-confirm');
  const registerFeedback = document.getElementById('register-feedback');
  const registerBtn = document.getElementById('register-btn');

  const dashboardName = document.getElementById('dashboard-name');
  const dashboardEmail = document.getElementById('dashboard-email');
  const dashboardSession = document.getElementById('dashboard-session');
  const dashboardCreated = document.getElementById('dashboard-created');
  const logoutBtn = document.getElementById('logout-btn');

  // =========================================
  // Utility Functions
  // =========================================

  /**
   * Normalize email/username input for consistent storage and lookup.
   */
  function normalizeEmail(email) {
    return String(email || '').trim().toLowerCase();
  }

  /**
   * Format a date string/timestamp for display in the dashboard.
   */
  function formatDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Display a feedback message inside a form.
   * @param {HTMLElement} el - Feedback container element
   * @param {string} message - Message to display
   * @param {'error'|'success'} type - Visual style
   */
  function showFeedback(el, message, type) {
    el.textContent = message;
    el.className = 'feedback is-visible feedback--' + type;
  }

  /**
   * Clear a feedback message.
   */
  function clearFeedback(el) {
    el.textContent = '';
    el.className = 'feedback';
  }

  /**
   * Set button loading/disabled state during async operations.
   */
  function setButtonLoading(btn, isLoading, loadingText) {
    const label = btn.querySelector('span');
    if (!btn.dataset.originalText && label) {
      btn.dataset.originalText = label.textContent;
    }
    btn.disabled = isLoading;
    if (label) {
      label.textContent = isLoading ? loadingText : btn.dataset.originalText;
    }
  }

  // =========================================
  // Storage Helpers
  // =========================================

  /**
   * Read all registered users from localStorage.
   * Returns an array; gracefully handles corrupt data.
   */
  function getUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  /**
   * Persist the users array to localStorage.
   */
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  /**
   * Find a user by normalized email.
   */
  function findUserByEmail(email) {
    const normalized = normalizeEmail(email);
    return getUsers().find((u) => u.email === normalized) || null;
  }

  /**
   * Read the active session from sessionStorage.
   */
  function getSession() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.email === 'string' && parsed.email) {
        return parsed;
      }
      return null;
    } catch {
      return null;
    }
  }

  /**
   * Store an active session.
   */
  function setSession(session) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  }

  /**
   * Clear the active session.
   */
  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  // =========================================
  // Cryptography - SHA-256 Password Hashing
  // =========================================

  /**
   * Hash a password string using SHA-256 via the Web Crypto API.
   * Returns a hex-encoded hash string.
   * IMPORTANT: Passwords are never stored in plain text.
   */
  async function hashPassword(password) {
    if (!window.crypto || !window.crypto.subtle) {
      throw new Error(
        'Secure hashing is not available in this browser context. Please use a modern browser over HTTPS or localhost.'
      );
    }

    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);

    // Convert ArrayBuffer to hex string for storage
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  // =========================================
  // Validation
  // =========================================

  /**
   * Validate registration inputs. Returns an error message or null if valid.
   */
  function validateRegistration({ name, email, password, confirmPassword }) {
    if (!name) return 'Full name is required.';
    if (name.length < 2) return 'Full name must be at least 2 characters.';
    if (!email) return 'Email address is required.';
    if (!isValidEmail(email)) return 'Please enter a valid email address.';
    if (!password) return 'Password is required.';
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    }
    if (!/\d/.test(password)) {
      return 'Password must include at least 1 number.';
    }
    if (!confirmPassword) return 'Please confirm your password.';
    if (password !== confirmPassword) return 'Passwords do not match.';
    return null;
  }

  /**
   * Validate login inputs. Returns an error message or null if valid.
   */
  function validateLogin({ email, password }) {
    if (!email) return 'Email address is required.';
    if (!isValidEmail(email)) return 'Please enter a valid email address.';
    if (!password) return 'Password is required.';
    return null;
  }

  /**
   * Basic email format check.
   */
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // =========================================
  // View Management & Route Protection
  // =========================================

  /**
   * Show a specific view and hide others.
   * @param {'login'|'register'|'dashboard'} viewName
   */
  function showView(viewName) {
    // Hide all views
    loginView.hidden = true;
    loginView.classList.remove('active');
    registerView.hidden = true;
    registerView.classList.remove('active');
    dashboardView.hidden = true;
    dashboardView.classList.remove('active');

    // Auth card is visible for login/register, hidden for dashboard
    const isAuthView = viewName === 'login' || viewName === 'register';
    authCard.hidden = !isAuthView;

    if (viewName === 'login') {
      loginView.hidden = false;
      loginView.classList.add('active');
      clearFeedback(loginFeedback);
    } else if (viewName === 'register') {
      registerView.hidden = false;
      registerView.classList.add('active');
      clearFeedback(registerFeedback);
    } else if (viewName === 'dashboard') {
      dashboardView.hidden = false;
      dashboardView.classList.add('active');
    }
  }

  /**
   * Render dashboard with the authenticated user's data.
   */
  function renderDashboard(user, session) {
    dashboardName.textContent = user.name || 'User';
    dashboardEmail.textContent = user.email;
    dashboardSession.textContent = formatDate(session.createdAt);
    dashboardCreated.textContent = formatDate(user.createdAt);
  }

  /**
   * Route protection: verify session on page load.
   * If a valid session exists and the user is found, show dashboard.
   * Otherwise, clear any stale session and show login.
   */
  function protectRoute() {
    const session = getSession();

    if (session && session.email) {
      const user = findUserByEmail(session.email);
      if (user) {
        renderDashboard(user, session);
        showView('dashboard');
        return;
      }
      // Stale session (user no longer exists) - clear it
      clearSession();
    }

    showView('login');
  }

  // =========================================
  // Authentication Handlers
  // =========================================

  /**
   * Handle registration form submission.
   * Validates input, checks for duplicates, hashes password, stores user.
   */
  async function handleRegister(event) {
    event.preventDefault();
    clearFeedback(registerFeedback);

    const name = registerName.value.trim();
    const email = normalizeEmail(registerEmail.value);
    const password = registerPassword.value;
    const confirmPassword = registerConfirm.value;

    // Validate all fields
    const validationError = validateRegistration({ name, email, password, confirmPassword });
    if (validationError) {
      showFeedback(registerFeedback, validationError, 'error');
      return;
    }

    // Check for duplicate account
    if (findUserByEmail(email)) {
      showFeedback(registerFeedback, 'An account with this email address already exists. Please sign in instead.', 'error');
      return;
    }

    setButtonLoading(registerBtn, true, 'Creating account...');

    try {
      // Hash password using SHA-256 - never store plain text
      const passwordHash = await hashPassword(password);

      const newUser = {
        id: generateId(),
        name: name,
        email: email,
        passwordHash: passwordHash,
        createdAt: new Date().toISOString()
      };

      const users = getUsers();
      users.push(newUser);
      saveUsers(users);

      // Reset form and redirect to login with success message
      registerForm.reset();
      showView('login');
      showFeedback(loginFeedback, 'Account created successfully. Please sign in with your credentials.', 'success');
      loginEmail.value = email;
      loginPassword.focus();
    } catch (err) {
      showFeedback(registerFeedback, err.message || 'Registration failed. Please try again.', 'error');
    } finally {
      setButtonLoading(registerBtn, false, 'Creating account...');
    }
  }

  /**
   * Handle login form submission.
   * Verifies credentials against stored hash using a generic error message.
   */
  async function handleLogin(event) {
    event.preventDefault();
    clearFeedback(loginFeedback);

    const email = normalizeEmail(loginEmail.value);
    const password = loginPassword.value;

    // Validate fields
    const validationError = validateLogin({ email, password });
    if (validationError) {
      showFeedback(loginFeedback, validationError, 'error');
      return;
    }

    setButtonLoading(loginBtn, true, 'Signing in...');

    try {
      const user = findUserByEmail(email);

      // Generic error for all credential failures to prevent enumeration
      const genericError = 'Invalid username or password.';

      if (!user) {
        // Perform a dummy hash to reduce timing side-channel differences
        await hashPassword(password);
        showFeedback(loginFeedback, genericError, 'error');
        return;
      }

      const enteredHash = await hashPassword(password);
      if (enteredHash !== user.passwordHash) {
        showFeedback(loginFeedback, genericError, 'error');
        return;
      }

      // Credentials verified - create session
      const session = {
        email: user.email,
        createdAt: new Date().toISOString()
      };
      setSession(session);

      loginForm.reset();
      renderDashboard(user, session);
      showView('dashboard');
    } catch (err) {
      showFeedback(loginFeedback, err.message || 'Sign in failed. Please try again.', 'error');
    } finally {
      setButtonLoading(loginBtn, false, 'Signing in...');
    }
  }

  /**
   * Handle logout: clear session and return to login view.
   */
  function handleLogout() {
    clearSession();
    loginForm.reset();
    registerForm.reset();
    clearFeedback(loginFeedback);
    clearFeedback(registerFeedback);
    showView('login');
  }

  /**
   * Generate a simple unique ID for user records.
   */
  function generateId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
      return window.crypto.randomUUID();
    }
    return 'usr_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 10);
  }

  // =========================================
  // Password Visibility Toggles
  // =========================================

  function initPasswordToggles() {
    document.querySelectorAll('.field__toggle[data-toggle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const inputId = btn.getAttribute('data-toggle');
        const input = document.getElementById(inputId);
        if (!input) return;

        const isHidden = input.type === 'password';
        input.type = isHidden ? 'text' : 'password';
        btn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
      });
    });
  }

  // =========================================
  // View Switch Links
  // =========================================

  function initViewSwitchers() {
    document.querySelectorAll('[data-switch]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-switch');
        if (target === 'register') {
          clearFeedback(loginFeedback);
          loginForm.reset();
          showView('register');
          registerName.focus();
        } else if (target === 'login') {
          clearFeedback(registerFeedback);
          registerForm.reset();
          showView('login');
          loginEmail.focus();
        }
      });
    });
  }

  // =========================================
  // Event Binding & Initialization
  // =========================================

  function init() {
    initPasswordToggles();
    initViewSwitchers();

    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);
    logoutBtn.addEventListener('click', handleLogout);

    // Route protection: check session on page load
    protectRoute();
  }

  // Run initialization when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
