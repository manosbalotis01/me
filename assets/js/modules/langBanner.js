// Path: me/assets/js/modules/langBanner.js

import { currentLang } from "./state.js";

const KEY = "elBannerDismissed";

/**
 * Greek-language browsers on an English page get a small offer to switch.
 * No redirect. Dismissing it, or choosing EN from the Greek page, hides it.
 */
export function initLangBanner(){
  const remember = () => { try { localStorage.setItem(KEY, "1"); } catch(_) {} };

  if (currentLang === "el") {
    document.querySelectorAll("[data-lang-link]").forEach(a => a.addEventListener("click", remember));
    return;
  }

  let dismissed = false;
  try { dismissed = localStorage.getItem(KEY) === "1"; } catch(_) {}
  if (dismissed || !(navigator.language || "").toLowerCase().startsWith("el")) return;

  const bar = document.createElement("aside");
  bar.className = "lang-banner";
  bar.lang = "el";
  bar.setAttribute("aria-label", "Γλώσσα σελίδας");

  const link = document.createElement("a");
  link.href = "/el" + location.pathname;
  link.textContent = "Δες το στα ελληνικά →";
  link.addEventListener("click", () => { link.href = "/el" + location.pathname + location.hash; });

  const close = document.createElement("button");
  close.type = "button";
  close.setAttribute("aria-label", "Κλείσιμο");
  close.textContent = "×";
  close.addEventListener("click", () => { remember(); bar.remove(); });

  bar.append(link, close);
  document.body.appendChild(bar);
}
