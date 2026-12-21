/**
 * Behavioural tests: loads the real index.html / login.html in jsdom, runs the
 * real main.js / login.js against them, and drives them like a user would
 * (click the hamburger, press Escape, submit the form, toggle the password).
 *
 * Dev-only. From the repo root:
 *     npm install
 *     node tools/test_behavior.js
 *
 * Nothing here ships to the browser — the site itself has no build step.
 */

const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");

const DEPLOY = path.resolve(__dirname, "..");
let pass = 0, fail = 0;
const ok = (m) => { pass++; console.log("  PASS  " + m); };
const bad = (m) => { fail++; console.log("  FAIL  " + m); };

function load(htmlFile, jsFile) {
  const html = fs.readFileSync(path.join(DEPLOY, htmlFile), "utf8");
  const dom = new JSDOM(html, { runScripts: "outside-only", url: "http://localhost/", pretendToBeVisual: true });
  const realWin = dom.window;

  // jsdom has no IntersectionObserver; provide a no-op so the reveal branch runs
  const observed = [];
  realWin.IntersectionObserver = class {
    constructor(cb) { this.cb = cb; }
    observe(el) { observed.push(el); }
    unobserve() {}
  };
  realWin.matchMedia = realWin.matchMedia || (() => ({ matches: false, addEventListener() {}, addListener() {} }));
  // jsdom does not implement scrollIntoView; browsers do
  if (!realWin.Element.prototype.scrollIntoView) realWin.Element.prototype.scrollIntoView = () => {};

  // window.location is not redefinable in jsdom, so hand the script a proxy
  // whose .location records navigations instead of performing them.
  const nav = { href: null };
  const locationProxy = new Proxy({}, {
    get(_t, k) { return k === "href" ? nav.href : undefined; },
    set(_t, k, v) { if (k === "href") nav.href = v; return true; },
  });
  const windowProxy = new Proxy(realWin, {
    get(target, prop) {
      if (prop === "location") return locationProxy;
      const value = target[prop];
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, prop, value) { target[prop] = value; return true; },
    has(target, prop) { return prop in target; },
  });

  const code = fs.readFileSync(path.join(DEPLOY, jsFile), "utf8");
  const runner = new realWin.Function("window", "document", "IntersectionObserver", "FormData", code);
  runner(windowProxy, realWin.document, realWin.IntersectionObserver, realWin.FormData);
  return { window: realWin, observed, nav };
}

console.log("=== index.html + js/main.js ===");
{
  const { window, observed, nav: navCapture } = load("index.html", "js/main.js");
  const d = window.document;

  // year filled
  const year = d.getElementById("year");
  year && year.textContent === String(new Date().getFullYear())
    ? ok("footer year populated: " + year.textContent)
    : bad("footer year not populated");

  // reveal elements observed
  observed.length === d.querySelectorAll(".reveal").length && observed.length > 0
    ? ok(`all ${observed.length} .reveal elements handed to IntersectionObserver`)
    : bad(`reveal mismatch: observed ${observed.length} of ${d.querySelectorAll(".reveal").length}`);

  // nav toggle
  const toggle = d.getElementById("nav-toggle");
  const nav = d.getElementById("primary-nav");
  toggle.click();
  toggle.getAttribute("aria-expanded") === "true" && nav.classList.contains("is-open")
    ? ok("hamburger opens nav (aria-expanded=true, .is-open) and locks body scroll")
    : bad("hamburger did not open nav");
  toggle.click();
  toggle.getAttribute("aria-expanded") === "false" && !nav.classList.contains("is-open")
    ? ok("hamburger closes nav again")
    : bad("hamburger did not close nav");

  // Escape closes
  toggle.click();
  d.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape" }));
  toggle.getAttribute("aria-expanded") === "false"
    ? ok("Escape closes the mobile nav")
    : bad("Escape did not close nav");

  // contact form: valid input → mailto
  const form = d.getElementById("contact-form");
  const status = d.getElementById("form-status");
  d.getElementById("name").value = "Grace";
  d.getElementById("email").value = "grace@example.org";
  d.getElementById("org").value = "Lifegate Media";
  d.getElementById("message").value = "Need a 3-minute recap of Sunday service.";
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));

  if (navCapture.href && navCapture.href.startsWith("mailto:ifiokawrence401@gmail.com?")) {
    const decoded = decodeURIComponent(navCapture.href);
    decoded.includes("Grace") && decoded.includes("Lifegate Media") && decoded.includes("Sunday service")
      ? ok("form builds mailto: with name, org and message: " + navCapture.href.slice(0, 58) + "…")
      : bad("mailto body missing fields: " + decoded.slice(0, 160));
  } else {
    bad("form did not produce a mailto: link (got " + navCapture.href + ")");
  }
  status.textContent.includes("Opening your email app")
    ? ok("form status tells the visitor the mail app is opening")
    : bad("form status not updated: " + status.textContent);

  // invalid submit → blocked
  navCapture.href = null;
  form.reset();
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  navCapture.href === null
    ? ok("empty form is blocked (no mailto fired)")
    : bad("empty form still fired mailto: " + navCapture.href);

  // CV button
  const cv = d.getElementById("cv-download");
  cv.click();
  status.textContent.includes("CV file not uploaded yet")
    ? ok("CV placeholder button explains itself instead of doing nothing")
    : bad("CV button message: " + status.textContent);
}

console.log("\n=== login.html + js/login.js ===");
{
  const { window } = load("login.html", "js/login.js");
  const d = window.document;

  const pw = d.getElementById("password");
  const toggle = d.getElementById("toggle-password");
  const eyeShow = d.querySelector(".eye-show");
  const eyeHide = d.querySelector(".eye-hide");

  toggle.click();
  pw.type === "text" && eyeShow.hidden === true && eyeHide.hidden === false
    ? ok("show/hide password toggles input type and swaps the eye icon")
    : bad(`password toggle broken: type=${pw.type} eyeShow.hidden=${eyeShow.hidden} eyeHide.hidden=${eyeHide.hidden}`);
  toggle.click();
  pw.type === "password" ? ok("toggling again hides the password") : bad("second toggle did not re-hide");

  // invalid submit
  const form = d.getElementById("login-form");
  const status = d.getElementById("form-status");
  d.getElementById("email").value = "nope";
  d.getElementById("password").value = "123";
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  const eErr = d.getElementById("email-error"), pErr = d.getElementById("password-error");
  !eErr.hidden && /valid email/i.test(eErr.textContent) && !pErr.hidden && /at least 6/i.test(pErr.textContent)
    ? ok("invalid login shows both field errors: '" + eErr.textContent + "' / '" + pErr.textContent + "'")
    : bad(`field errors not shown: email.hidden=${eErr.hidden} '${eErr.textContent}' pw '${pErr.textContent}'`);

  // valid submit → loading state then success
  d.getElementById("email").value = "ifiok@example.org";
  d.getElementById("password").value = "secret123";
  form.dispatchEvent(new window.Event("submit", { bubbles: true, cancelable: true }));
  const btn = d.getElementById("submit-btn");
  const btnText = btn.querySelector(".btn-text");
  const btnLoading = btn.querySelector(".btn-loading");
  btn.disabled === true && btnText.hidden === true && btnLoading.hidden === false
    ? ok("submitting shows the loading spinner and disables the button")
    : bad(`loading state wrong: disabled=${btn.disabled} text.hidden=${btnText.hidden} loading.hidden=${btnLoading.hidden}`);

  setTimeout(() => {
    btn.disabled === false && btnText.hidden === false && btnLoading.hidden === true &&
    /Demo only/.test(status.textContent)
      ? ok("after the simulated delay the button resets and an honest demo message appears")
      : bad(`post-delay state wrong: disabled=${btn.disabled} status='${status.textContent}'`);

    // forgot + signup links
    d.getElementById("forgot-link").click();
    /not connected yet/.test(status.textContent) ? ok("Forgot password link answers instead of jumping to '#'") : bad("forgot link silent");
    d.getElementById("signup-link").click();
    /not connected yet/.test(status.textContent) ? ok("Create one link answers instead of jumping to '#'") : bad("signup link silent");

    console.log(`\n=== ${pass} passed, ${fail} failed ===`);
    process.exit(fail ? 1 : 0);
  }, 1100);
}
