// Path: me/assets/js/modules/contactForm.js

import { currentLang } from "./state.js";
import { i18n } from "./i18n.js";

function setFieldError(input, errEl, key){
  if (key) {
    errEl.dataset.i18n = key; // keeps the message in sync with language changes
    errEl.textContent = i18n[key][currentLang];
    input.setAttribute("aria-invalid", "true");
    input.setAttribute("aria-describedby", errEl.id);
  } else {
    delete errEl.dataset.i18n;
    errEl.textContent = "";
    input.removeAttribute("aria-invalid");
    input.removeAttribute("aria-describedby");
  }
}

export function initContactForm(){
  const form = document.getElementById("contactForm");
  const statusEl = document.getElementById("formStatus");
  if (!form || !statusEl) return;

  // Clear a field's error as soon as the user edits it
  form.addEventListener("input", (e) => {
    const input = e.target;
    const errEl = input?.name && document.getElementById(`err-${input.name}`);
    if (errEl && input.getAttribute("aria-invalid") === "true") {
      setFieldError(input, errEl, null);
      if (!form.querySelector('[aria-invalid="true"]')) statusEl.textContent = "";
    }
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = form.elements["name"]?.value?.trim() || "";
    const email = form.elements["email"]?.value?.trim() || "";
    const message = form.elements["message"]?.value?.trim() || "";

    // Per-field validation: aria-invalid + sr-only error linked via aria-describedby
    const emailField = form.elements["email"];
    const checks = [
      ["name",    !name,    "err_name"],
      ["email",   !email || (emailField && emailField.validity.typeMismatch), email ? "err_email_invalid" : "err_email"],
      ["message", !message, "err_message"],
    ];
    let firstInvalid = null;
    checks.forEach(([field, bad, key]) => {
      const input = form.elements[field];
      const errEl = document.getElementById(`err-${field}`);
      if (!input || !errEl) return;
      setFieldError(input, errEl, bad ? key : null);
      if (bad && !firstInvalid) firstInvalid = input;
    });

    if (firstInvalid) {
      statusEl.textContent = (currentLang === "el")
        ? "Έλεγξε τα σημειωμένα πεδία."
        : "Please check the highlighted fields.";
      firstInvalid.focus();
      return;
    }

    // Honeypot: people never see this field, so a value means a bot. Drop silently.
    if (form.elements["hp_url"]?.value) {
      form.reset();
      statusEl.textContent = (currentLang === "el")
        ? "Το μήνυμα στάλθηκε επιτυχώς."
        : "Message sent successfully.";
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');

    try {
      submitBtn?.setAttribute("disabled", "");
      submitBtn?.classList.add("is-loading");
      statusEl.textContent = (currentLang === "el") ? "Αποστολή…" : "Sending…";

      await window.emailjs.send(
        "service_8iyejwl",
        "template_j8hcxxa",
        {
          from_name: name,
          from_email: email,
          message: message,
        }
      );

      form.reset();
      statusEl.textContent = (currentLang === "el")
        ? "Το μήνυμα στάλθηκε επιτυχώς."
        : "Message sent successfully.";

    } catch (error) {
      console.error("EmailJS error:", error);
      statusEl.textContent = (currentLang === "el")
        ? "Κάτι πήγε λάθος. Δοκίμασε ξανά."
        : "Something went wrong. Please try again.";

    } finally {
      submitBtn?.removeAttribute("disabled");
      submitBtn?.classList.remove("is-loading");
    }
  });
}
