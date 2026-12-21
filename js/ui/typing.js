import { h, icon } from "./dom.js";

// Tippen als Ausweg, wenn Sprechen gerade nicht geht.
export function typeBox({ id, label, button = "Prüfen", onSubmit, canSubmit = () => true, open = false }) {
  const input = h("input", { id, type: "text", autocomplete: "off", autocapitalize: "sentences" });
  const form = h("form", { class: "type-form", hidden: !open, onSubmit: (e) => {
    e.preventDefault();
    const value = input.value.trim();
    if (value && canSubmit()) { input.value = ""; onSubmit(value); }
  } }, h("label", { for: id }, label), h("div", { class: "row nowrap" }, input, h("button", { class: "btn", type: "submit" }, button)));
  const show = () => { form.hidden = false; toggle.hidden = true; };
  const toggle = h("button", { class: "btn quiet", type: "button", hidden: open, onClick: () => { show(); input.focus(); } }, icon("keyboard"), "Lieber tippen");
  return { form, toggle, show };
}
