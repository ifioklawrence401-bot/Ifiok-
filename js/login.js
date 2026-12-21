/**
 * Simple login page — UI validation + demo submit only
 * No real authentication backend
 */

(() => {
  const form = document.getElementById("login-form");
  const email = document.getElementById("email");
  const password = document.getElementById("password");
  const emailError = document.getElementById("email-error");
  const passwordError = document.getElementById("password-error");
  const status = document.getElementById("form-status");
  const submitBtn = document.getElementById("submit-btn");
  const btnText = submitBtn?.querySelector(".btn-text");
  const btnLoading = submitBtn?.querySelector(".btn-loading");
  const toggleBtn = document.getElementById("toggle-password");
  const eyeShow = toggleBtn?.querySelector(".eye-show");
  const eyeHide = toggleBtn?.querySelector(".eye-hide");
  const forgotLink = document.getElementById("forgot-link");
  const signupLink = document.getElementById("signup-link");

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  const setError = (input, errorEl, message) => {
    if (!input || !errorEl) return;
    if (message) {
      input.classList.add("is-invalid");
      errorEl.hidden = false;
      errorEl.textContent = message;
    } else {
      input.classList.remove("is-invalid");
      errorEl.hidden = true;
      errorEl.textContent = "";
    }
  };

  const validateEmail = () => {
    const value = email.value.trim();
    if (!value) {
      setError(email, emailError, "Email is required.");
      return false;
    }
    if (!emailPattern.test(value)) {
      setError(email, emailError, "Enter a valid email address.");
      return false;
    }
    setError(email, emailError, "");
    return true;
  };

  const validatePassword = () => {
    const value = password.value;
    if (!value) {
      setError(password, passwordError, "Password is required.");
      return false;
    }
    if (value.length < 6) {
      setError(password, passwordError, "Password must be at least 6 characters.");
      return false;
    }
    setError(password, passwordError, "");
    return true;
  };

  email?.addEventListener("blur", validateEmail);
  password?.addEventListener("blur", validatePassword);

  email?.addEventListener("input", () => {
    if (email.classList.contains("is-invalid")) validateEmail();
  });
  password?.addEventListener("input", () => {
    if (password.classList.contains("is-invalid")) validatePassword();
  });

  /* Show / hide password */
  toggleBtn?.addEventListener("click", () => {
    const isPassword = password.type === "password";
    password.type = isPassword ? "text" : "password";
    toggleBtn.setAttribute("aria-label", isPassword ? "Hide password" : "Show password");
    if (eyeShow && eyeHide) {
      eyeShow.hidden = isPassword;
      eyeHide.hidden = !isPassword;
    }
  });

  /* Demo-only links */
  const demoMsg = (text) => {
    if (!status) return;
    status.classList.remove("is-success", "is-error");
    status.textContent = text;
  };

  forgotLink?.addEventListener("click", (e) => {
    e.preventDefault();
    demoMsg("Password reset is not connected yet.");
  });

  signupLink?.addEventListener("click", (e) => {
    e.preventDefault();
    demoMsg("Sign-up is not connected yet.");
  });

  /* Submit — demo only */
  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    status.classList.remove("is-success", "is-error");
    status.textContent = "";

    const okEmail = validateEmail();
    const okPassword = validatePassword();
    if (!okEmail || !okPassword) {
      status.textContent = "Please fix the errors above.";
      status.classList.add("is-error");
      return;
    }

    submitBtn.disabled = true;
    if (btnText) btnText.hidden = true;
    if (btnLoading) btnLoading.hidden = false;

    /* Simulated network delay — replace with real API later */
    window.setTimeout(() => {
      submitBtn.disabled = false;
      if (btnText) btnText.hidden = false;
      if (btnLoading) btnLoading.hidden = true;

      status.textContent =
        "Demo only: form looks good. Connect a real auth backend (e.g. Firebase, Supabase, or your API) to sign users in.";
      status.classList.add("is-success");
    }, 900);
  });
})();
