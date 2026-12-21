import { h, segmented, setChildren } from "./dom.js";
import { focusEditor } from "./focus.js";
import { MODEL_CHOICES, testKey, aiErrorMessage } from "../ai.js";
import { exportBackup, importBackup, defaultState } from "../storage.js";
import { confirmDialog } from "./modal.js";

const FILE_NOTE = "Sicherung eingespielt.";

function saveFile(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = h("a", { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

export function renderSettings(view, ctx, _params, notice = "") {
  ctx.setHeader("Einstellungen", "#heute");
  const s = ctx.state.settings;
  const rerender = () => renderSettings(view, ctx);

  const keyInput = h("input", { id: "set-key", type: "password", autocomplete: "off", spellcheck: "false", value: s.apiKey, placeholder: "sk-ant-…" });
  const keyStatus = h("p", { class: "note", role: "status" });
  const backupArea = h("div");

  const section = (title, ...children) => h("section", { class: "card" }, h("h2", {}, title), ...children);

  setChildren(view,
    section("Schwerpunkte", h("p", { class: "muted small" }, "So viel Zeit bekommt jeder Bereich in der Tagesrunde."), focusEditor(ctx)),
    section("Stimme",
      segmented({ label: "Sprechtempo", options: [{ value: "slow", label: "langsam" }, { value: "normal", label: "normal" }], value: s.voiceRate,
        onChange: (v) => { s.voiceRate = v; ctx.save(); rerender(); } })),
    section("Wochenziel",
      h("p", { class: "muted small" }, "An wie vielen Tagen pro Woche möchtest du üben?"),
      segmented({ label: "Tage pro Woche", options: [3, 4, 5, 6, 7].map((n) => ({ value: n, label: String(n) })), value: s.weeklyGoal,
        onChange: (v) => { s.weeklyGoal = v; ctx.save(); rerender(); } })),
    section("Claude (KI-Gespräche)",
      h("label", { for: "set-key" }, "Claude-Schlüssel"),
      keyInput,
      h("div", { class: "row" },
        h("button", { class: "btn primary", type: "button", onClick: () => { s.apiKey = keyInput.value.trim(); ctx.save(); keyStatus.textContent = s.apiKey ? "Gespeichert." : "Schlüssel entfernt."; } }, "Speichern"),
        h("button", { class: "btn", type: "button", onClick: async () => {
          s.apiKey = keyInput.value.trim(); ctx.save();
          keyStatus.textContent = "Ich teste den Schlüssel …";
          try { await testKey(s); keyStatus.textContent = "Der Schlüssel funktioniert."; }
          catch (err) { keyStatus.textContent = aiErrorMessage(err.code); }
        } }, "Testen")),
      keyStatus,
      h("p", { class: "muted small" }, "Den Schlüssel bekommst du in der Claude Console (platform.claude.com). Setz dort am besten ein monatliches Ausgabenlimit."),
      h("fieldset", { class: "choices" }, h("legend", {}, "KI-Modell"),
        ...MODEL_CHOICES.map((m) => h("label", { class: "choice" },
          h("input", { type: "radio", name: "model", value: m.id, checked: s.model === m.id, onChange: () => { s.model = m.id; ctx.save(); } }), m.label)))),
    section("Sicherung",
      h("p", { class: "muted small" }, "Damit du deinen Fortschritt auf ein neues Handy mitnehmen kannst. Der Claude-Schlüssel ist nicht enthalten."),
      h("div", { class: "row" },
        h("button", { class: "btn", type: "button", onClick: () => {
          const name = `englisch-sicherung-${ctx.today()}.txt`;
          saveFile(name, exportBackup(ctx.state));
          setChildren(backupArea, h("p", { class: "note", role: "status" }, `Gespeichert unter Downloads: ${name}. Schick dir die Datei am besten selbst, zum Beispiel per E-Mail.`));
        } }, "Sicherung speichern"),
        h("button", { class: "btn", type: "button", onClick: () => {
          const msg = h("p", { class: "note", role: "status" });
          const restore = (text) => {
            let restored;
            try { restored = importBackup(text, ctx.state); }
            catch { msg.textContent = "Diese Sicherung konnte ich nicht lesen."; return; }
            ctx.replaceState(restored);
            renderSettings(view, ctx, [], FILE_NOTE);
            document.getElementById("backup-note").scrollIntoView({ block: "center" });
          };
          const area = h("textarea", { id: "backup-in", rows: 3 });
          setChildren(backupArea,
            h("label", { for: "backup-file" }, "Datei auswählen"),
            h("input", { id: "backup-file", type: "file", accept: ".txt,text/plain", onChange: async (e) => { const file = e.target.files[0]; if (file) restore(await file.text()); } }),
            h("details", {}, h("summary", {}, "Oder als Text einfügen"),
              h("label", { for: "backup-in" }, "Sicherung hier einfügen"), area,
              h("button", { class: "btn", type: "button", onClick: () => restore(area.value) }, "Einspielen")),
            msg);
        } }, "Sicherung einspielen")),
      notice && h("p", { class: "note", id: "backup-note", role: "status" }, notice),
      backupArea),
    section("Neu anfangen",
      h("button", { class: "btn quiet", type: "button", onClick: async () => {
        if (!(await confirmDialog("Wirklich den ganzen Fortschritt löschen? Das lässt sich nicht rückgängig machen.", { ok: "Alles löschen" }))) return;
        const fresh = defaultState();
        fresh.settings = { ...fresh.settings, apiKey: s.apiKey, model: s.model, onboarded: true };
        ctx.replaceState(fresh);
        rerender();
      } }, "Alles zurücksetzen")),
  );
}
