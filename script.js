const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "harsh-portfolio-theme";

function setTheme(theme, persist = false) {
  const isDark = theme === "dark";
  root.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeColor.setAttribute("content", isDark ? "#08080A" : "#FAF8F5");

  if (persist) {
    try {
      localStorage.setItem(themeStorageKey, theme);
    } catch {
      // The toggle still works for this visit when storage is unavailable.
    }
  }
}

let savedTheme = null;
try {
  savedTheme = localStorage.getItem(themeStorageKey);
} catch {
  // Fall back to the visitor's system preference.
}

const preferredTheme = window.matchMedia ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : "dark";
setTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme);

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});

const recruiterToggle = document.querySelector(".recruiter-toggle");
const recruiterPanel = document.querySelector("#recruiter-panel");
const recruiterClose = document.querySelector(".recruiter-close");
function setRecruiterMode(open) {
  recruiterPanel.hidden = !open;
  recruiterToggle.setAttribute("aria-expanded", String(open));
  recruiterToggle.setAttribute("aria-pressed", String(open));
  if (open) recruiterClose.focus();
  else recruiterToggle.focus();
}
recruiterToggle.addEventListener("click", () => setRecruiterMode(recruiterPanel.hidden));
recruiterClose.addEventListener("click", () => setRecruiterMode(false));

document.querySelectorAll(".copy-email").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      const status = button.closest(".recruiter-actions, .email-actions")?.querySelector(".copy-status");
      if (status) status.textContent = "Copied";
      button.setAttribute("aria-label", "Email address copied");
      window.setTimeout(() => button.setAttribute("aria-label", "Copy email address"), 1800);
    } catch {
      const status = button.closest(".recruiter-actions, .email-actions")?.querySelector(".copy-status");
      if (status) status.textContent = "Copy unavailable. Select the email link to write instead.";
    }
  });
});

const WEB3FORMS_ACCESS_KEY = "c2f37ba5-63c2-48ff-8a1b-7803c72035ad";
const contactForm = document.querySelector("#contact-form");
if (contactForm) {
  const accessKeyField = contactForm.querySelector('[name="access_key"]');
  const honeypot = contactForm.querySelector('[name="botcheck"]');
  const submitButton = contactForm.querySelector('[type="submit"]');
  const formStatus = document.querySelector("#contact-form-status");
  let successDismissTimer = null;

  function clearSuccessFeedback() {
    if (successDismissTimer !== null) {
      window.clearTimeout(successDismissTimer);
      successDismissTimer = null;
    }
    if (formStatus.dataset.state === "success") {
      formStatus.textContent = "";
      delete formStatus.dataset.state;
    }
  }

  contactForm.addEventListener("input", clearSuccessFeedback);
  contactForm.addEventListener("change", clearSuccessFeedback);
  accessKeyField.value = WEB3FORMS_ACCESS_KEY;

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearSuccessFeedback();
    if (!contactForm.reportValidity()) return;

    formStatus.dataset.state = "sending";
    formStatus.textContent = "Sending message…";
    submitButton.disabled = true;
    contactForm.setAttribute("aria-busy", "true");

    try {
      const formData = new FormData(contactForm);
      formData.set("access_key", WEB3FORMS_ACCESS_KEY);
      if (honeypot.checked) formData.set("botcheck", "on");

      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(Object.fromEntries(formData))
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        throw new Error(result.message || "The message could not be sent.");
      }

      contactForm.reset();
      accessKeyField.value = WEB3FORMS_ACCESS_KEY;
      formStatus.dataset.state = "success";
      formStatus.textContent = "Message sent. Thank you for getting in touch.";
      successDismissTimer = window.setTimeout(() => {
        if (formStatus.dataset.state === "success") {
          formStatus.textContent = "";
          delete formStatus.dataset.state;
        }
        successDismissTimer = null;
      }, 2000);
    } catch {
      formStatus.dataset.state = "error";
      formStatus.replaceChildren(
        document.createTextNode("Unable to send your message. Email ")
      );
      const fallbackLink = document.createElement("a");
      fallbackLink.href = "mailto:harshtiwari.swe@gmail.com";
      fallbackLink.textContent = "harshtiwari.swe@gmail.com";
      formStatus.append(fallbackLink, document.createTextNode(" instead."));
    } finally {
      submitButton.disabled = false;
      contactForm.removeAttribute("aria-busy");
    }
  });
}

const navLinks = [...document.querySelectorAll(".primary-nav a[href^='#']")];
const observedSections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    const current = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

    if (!current) return;

    navLinks.forEach((link) => {
      if (link.getAttribute("href") === `#${current.target.id}`) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }, { rootMargin: "-16% 0px -68% 0px", threshold: [0, 0.1, 0.35, 0.65] });

  observedSections.forEach((section) => sectionObserver.observe(section));
}
