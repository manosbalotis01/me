// Path: me/assets/js/modules/mobileExtras.js

import { currentLang } from "./state.js";
import { i18n } from "./i18n.js";

/** Phone-only helpers: work carousel counter and collapsible pricing add-ons. */
export function initMobileExtras(){
  const grid = document.querySelector("#work .work-grid");
  const counter = document.getElementById("workCounter");
  if (grid && counter) {
    const cards = [...grid.querySelectorAll(".work-card")];
    const update = () => {
      // The card whose left edge is closest to the scroll position; the end of
      // the track counts as the last card, which can never reach the left edge.
      let index = 0;
      if (grid.scrollLeft + grid.clientWidth >= grid.scrollWidth - 2) index = cards.length - 1;
      else {
        const dist = card => Math.abs(card.offsetLeft - cards[0].offsetLeft - grid.scrollLeft);
        cards.forEach((card, i) => { if (dist(card) < dist(cards[index])) index = i; });
      }
      counter.textContent = `${index + 1} / ${cards.length}`;
    };
    grid.addEventListener("scroll", update, { passive: true });
  }

  const toggle = document.getElementById("addonsToggle");
  const addons = document.getElementById("addonsGrid");
  if (toggle && addons) {
    toggle.addEventListener("click", () => {
      const open = addons.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      // keep the label translatable on language change
      toggle.dataset.i18n = open ? "addons_hide" : "addons_show";
      toggle.textContent = i18n[toggle.dataset.i18n][currentLang];
    });
  }
}
