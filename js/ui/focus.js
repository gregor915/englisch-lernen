import { h, segmented } from "./dom.js";
import { FOCUS_LABELS } from "../plan.js";

export const AREAS = [
  { key: "speak", label: "Sprechen", hint: "Sätze nachsprechen, selbst sagen und Gespräche" },
  { key: "vocab", label: "Vokabeln", hint: "Wörter für Familie und Alltag" },
  { key: "grammar", label: "Grammatik", hint: "Kurz erklärt und laut geübt" },
];

// Schwerpunkte je Bereich – mindestens einer bleibt an.
export function focusEditor(ctx) {
  const wrap = h("div", { class: "focus-editor" });
  const note = h("p", { class: "note", role: "status" });
  const draw = () => {
    wrap.replaceChildren(
      ...AREAS.map((area) => h("div", { class: "focus-row" },
        h("div", {}, h("strong", {}, area.label), h("span", { class: "muted small" }, area.hint)),
        segmented({
          label: area.label,
          options: FOCUS_LABELS.map((l, i) => ({ value: i, label: l })),
          value: ctx.state.settings.focus[area.key],
          onChange: (v) => {
            const next = { ...ctx.state.settings.focus, [area.key]: v };
            if (next.speak + next.vocab + next.grammar === 0) {
              note.textContent = "Mindestens ein Bereich bleibt an.";
              return;
            }
            note.textContent = "";
            ctx.state.settings.focus = next;
            ctx.save();
            draw();
          },
        }))),
      note,
    );
  };
  draw();
  return wrap;
}

export function focusSummary(focus) {
  const on = AREAS.filter((a) => focus[a.key] > 0).map((a) => a.label);
  return on.length > 1 ? on.slice(0, -1).join(", ") + " und " + on.at(-1) : on[0] ?? "";
}
