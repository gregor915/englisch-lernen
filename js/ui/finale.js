// Der große Moment am Ende: Wasser steigt, Lou tanzt auf den Wellen.
import { h } from "./dom.js";
import { swimmingLou, wave } from "./art.js";

export const finale = (title, ...rest) => h("section", { class: "finale" },
  h("h2", { class: "display" }, title), rest,
  h("div", { class: "finale-sea", "aria-hidden": "true" }, wave("w-back"), swimmingLou({ mood: "happy" }), wave("w-front")));
