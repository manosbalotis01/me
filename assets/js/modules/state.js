// Path: me/assets/js/modules/state.js

// Shared tiny state across modules (keeps the rest decoupled)
// Each language has its own address, so the page's <html lang> decides.
// (The document check lets scripts/build-el.mjs import the strings in Node.)
export let currentLang =
  typeof document !== "undefined" && document.documentElement.lang === "el" ? "el" : "en";
export function setCurrentLang(lang){ currentLang = (lang === "el") ? "el" : "en"; }
