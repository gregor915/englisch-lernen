import { h } from "./dom.js";

// Eigener Bestätigungsdialog (statt confirm()).
export function confirmDialog(textDe, { ok = "Ja", cancel = "Abbrechen" } = {}) {
  return new Promise((resolve) => {
    const close = (result) => { window.removeEventListener("hashchange", leave); overlay.remove(); resolve(result); };
    const leave = () => close(false); // Zurück-Taste
    const okBtn = h("button", { class: "btn primary", type: "button", onClick: () => close(true) }, ok);
    const overlay = h("div", { class: "overlay", onClick: (e) => { if (e.target === overlay) close(false); } },
      h("div", { class: "dialog", role: "dialog", "aria-modal": "true", "aria-label": textDe },
        h("p", {}, textDe),
        h("div", { class: "row end" }, h("button", { class: "btn", type: "button", onClick: () => close(false) }, cancel), okBtn)));
    overlay.addEventListener("keydown", (e) => { if (e.key === "Escape") close(false); });
    window.addEventListener("hashchange", leave);
    document.body.append(overlay);
    okBtn.focus();
  });
}
