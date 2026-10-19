// Path: me/assets/js/modules/navMobile.js

import { root, mainEl } from "./env.js";
import { i18n } from "./i18n.js";
import { currentLang } from "./state.js";

const menuToggle = document.getElementById("menuToggle");
const navBackdrop = document.getElementById("navBackdrop");
const siteNav = document.getElementById("siteNav");

// Desktop layout = hamburger hidden; must match the 1180px breakpoint in responsive.css
const desktopMq = window.matchMedia("(min-width: 1181px)");

export function setNavOpen(open, { restoreFocus = false } = {}){
  if (!menuToggle || !navBackdrop) return;

  root.classList.toggle("nav-open", open);
  menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
  menuToggle.setAttribute("aria-label", i18n[open ? "aria_menu_close" : "aria_menu_open"][currentLang]);
  navBackdrop.hidden = !open;

  // lock the real scroller (main), not body
  if (mainEl) mainEl.style.overflow = open ? "hidden" : "";

  // Keyboard users: move into the menu on open, back to the toggle on close
  if (open) siteNav?.querySelector("a")?.focus();
  else if (restoreFocus) menuToggle.focus();
}

export function initMobileNav(){
  if (!menuToggle || !navBackdrop) return;

  menuToggle.addEventListener("click", () => {
    const open = root.classList.contains("nav-open");
    setNavOpen(!open, { restoreFocus: true });
  });

  navBackdrop.addEventListener("click", () => setNavOpen(false, { restoreFocus: true }));

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && root.classList.contains("nav-open")) {
      setNavOpen(false, { restoreFocus: true });
    }
  });

  // Leaving the mobile layout: close the overlay (focus stays where it is,
  // links remain in the inline desktop nav)
  desktopMq.addEventListener("change", (e) => {
    if (e.matches && root.classList.contains("nav-open")) setNavOpen(false);
  });
}
