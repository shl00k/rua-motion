const WHATSAPP_NUMBER = "919950584429";

const selectedServices = new Set();
const serviceCards = [...document.querySelectorAll(".service-card")];
const selectedContainer = document.getElementById("selected-services");
const selectedCount = document.getElementById("selected-count");

document.querySelectorAll(".service-card li").forEach((item) => {
  const icon = document.createElement("i");
  icon.className = "fa-solid fa-arrow-turn-down list-icon";
  icon.setAttribute("aria-hidden", "true");
  item.prepend(icon);
});

function renderSelection() {
  selectedContainer.innerHTML = "";
  if (selectedServices.size === 0) {
    const empty = document.createElement("span");
    empty.className = "empty-selection";
    empty.textContent = "Your selected services will appear here.";
    selectedContainer.append(empty);
  } else {
    selectedServices.forEach((service) => {
      const chip = document.createElement("span");
      chip.className = "service-chip";
      chip.append(document.createTextNode(service));
      const remove = document.createElement("button");
      remove.type = "button";
      remove.setAttribute("aria-label", `Remove ${service}`);
      const icon = document.createElement("i");
      icon.className = "fa-solid fa-xmark icon-inline";
      icon.setAttribute("aria-hidden", "true");
      remove.append(icon);
      remove.addEventListener("click", () => toggleService(service, false));
      chip.append(remove);
      selectedContainer.append(chip);
    });
  }
  selectedCount.textContent = `${selectedServices.size} SERVICE${selectedServices.size === 1 ? "" : "S"} SELECTED`;
}

function toggleService(service, forceState) {
  const shouldAdd = forceState ?? !selectedServices.has(service);
  if (shouldAdd) selectedServices.add(service);
  else selectedServices.delete(service);
  serviceCards.forEach((card) => {
    const button = card.querySelector(".select-service");
    const active = selectedServices.has(button.dataset.service);
    card.classList.toggle("is-selected", active);
    button.firstChild.textContent = active
      ? "Added to project "
      : "Add to project ";
    const icon = button.querySelector(".select-service-icon");
    icon.classList.toggle("fa-check", active);
    icon.classList.toggle("fa-plus", !active);
  });
  renderSelection();
}

document.querySelectorAll(".select-service").forEach((button) => {
  button.addEventListener("click", () => toggleService(button.dataset.service));
});

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const light = theme === "light";
  document
    .querySelectorAll(".theme-toggle")
    .forEach((button) => {
      button.setAttribute(
        "aria-label",
        light ? "Switch to dark theme" : "Switch to light theme",
      );
      const icon = button.querySelector(".theme-icon");
      if (icon) {
        icon.classList.toggle("fa-moon", light);
        icon.classList.toggle("fa-sun", !light);
      }
      const label = button.querySelector(".theme-label");
      if (label) label.textContent = light ? "Dark" : "Light";
    });
  try {
    localStorage.setItem("rua-motion-theme", theme);
  } catch (_) {}
}
let savedTheme = "dark";
try {
  savedTheme = localStorage.getItem("rua-motion-theme") || "dark";
} catch (_) {}
setTheme(savedTheme);
document.querySelectorAll(".theme-toggle").forEach((button) => {
  button.addEventListener("click", () =>
    setTheme(
      document.documentElement.dataset.theme === "dark" ? "light" : "dark",
    ),
  );
});

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector(".mobile-nav");

function setMobileNavOpen(open) {
  mobileNav.classList.toggle("is-open", open);
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menuToggle.addEventListener("click", () => {
  setMobileNavOpen(menuToggle.getAttribute("aria-expanded") !== "true");
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMobileNavOpen(false));
});

document.addEventListener("click", (event) => {
  if (!header.contains(event.target)) setMobileNavOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (
    event.key === "Escape" &&
    menuToggle.getAttribute("aria-expanded") === "true"
  ) {
    setMobileNavOpen(false);
    menuToggle.focus();
  }
});

window.addEventListener("resize", () => {
  if (window.innerWidth > 650) setMobileNavOpen(false);
});

document.getElementById("whatsapp-send").addEventListener("click", () => {
  if (!/^\d{10,15}$/.test(WHATSAPP_NUMBER)) {
    alert(
      "Set your WhatsApp number in script.js first (country code + number, digits only).",
    );
    return;
  }
  const services = [...selectedServices];
  const note = document.getElementById("project-note").value.trim();
  const lines = [
    "Hello RUA MOTION!",
    "",
    "I'd like to discuss a project.",
    services.length
      ? `Services I'm interested in:\n${services.map((item) => `• ${item}`).join("\n")}`
      : "I'm not sure which service I need yet. I'd like to discuss my project.",
    note ? `\nA little about my project:\n${note}` : "",
    "",
    "Please let me know the next steps.",
  ].filter(Boolean);
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  window.open(url, "_blank", "noopener,noreferrer");
});

// Reveal-on-scroll animation, with a reduced-motion fallback.
const revealItems = document.querySelectorAll(".reveal");
if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 },
  );
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

// Header hides while scrolling down and returns on a small upward movement.
let lastScrollY = window.scrollY;
window.addEventListener(
  "scroll",
  () => {
    const current = window.scrollY;
    if (current < 80 || current < lastScrollY - 5)
      header.classList.remove("header-hidden");
    else if (current > lastScrollY + 5) {
      header.classList.add("header-hidden");
      setMobileNavOpen(false);
    }
    lastScrollY = current;
  },
  { passive: true },
);

document.getElementById("year").textContent = new Date().getFullYear();
renderSelection();
