// Path: me/assets/js/main.js

import { initTheme } from "./modules/theme.js";
import { initLang } from "./modules/i18n.js";
import { initMobileNav } from "./modules/navMobile.js";
import { initMobileExtras } from "./modules/mobileExtras.js";
import { initSmoothAnchors } from "./modules/smoothAnchors.js";
import { initReveal } from "./modules/reveal.js";
import { initScrollEffects } from "./modules/scrollEffects.js";
import { initContactForm } from "./modules/contactForm.js";
import { initLangBanner } from "./modules/langBanner.js";
import { initBrandRotator } from "./modules/brandRotator.js";

// Order matters a bit:
initTheme();
initLang();

initMobileNav();
initSmoothAnchors();

initReveal();
//initWorkStepper();

initScrollEffects();
initContactForm();
initMobileExtras();
initBrandRotator();
initLangBanner();

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();