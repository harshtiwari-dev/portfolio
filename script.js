const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");
const themeColor = document.querySelector('meta[name="theme-color"]');
const themeStorageKey = "harsh-portfolio-theme";

function setTheme(theme, persist = false) {
  const isDark = theme === "dark";
  root.dataset.theme = isDark ? "dark" : "light";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  themeColor.setAttribute("content", isDark ? "#242320" : "#FAF8F5");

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

const preferredTheme = window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
const requestedTheme = new URLSearchParams(window.location.search).get("theme");
const validRequestedTheme = requestedTheme === "dark" || requestedTheme === "light";
setTheme(validRequestedTheme ? requestedTheme : (savedTheme === "dark" || savedTheme === "light" ? savedTheme : preferredTheme));

themeToggle.addEventListener("click", () => {
  setTheme(root.dataset.theme === "dark" ? "light" : "dark", true);
});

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

document.querySelector("#year").textContent = new Date().getFullYear();
