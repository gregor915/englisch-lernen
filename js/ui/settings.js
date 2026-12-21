import { h, segmented, setChildren } from "./dom.js";
import { focusEditor } from "./focus.js";
import { claudeButton } from "./partner.js";
import { AREA_TITLES } from "./placement.js";
import { LEVEL_AREAS, LEVEL_NAMES, levelOf } from "../level.js";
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

  const backupArea = h("div");

  const section = (title, ...children) => h("section", { class: "card" }, h("h2", {}, title), ...children);

  setChildren(view,
    section("Schwerpunkte", h("p", { class: "muted small" }, "So viel Zeit bekommt jeder Bereich in der Tagesrunde."), focusEditor(ctx)),
    section("Dein Niveau",
      h("p", { class: "muted small" }, "Danach richten sich neue Sätze, Wörter, Lektionen und Gespräche. Es wächst beim Üben mit."),
      LEVEL_AREAS.map((a) => h("div", { class: "focus-row" }, h("strong", {}, AREA_TITLES[a]),
        segmented({ label: `Niveau ${AREA_TITLES[a]}`, options: [1, 2, 3].map((n) => ({ value: n, label: LEVEL_NAMES[n] })), value: levelOf(ctx.state, a),
          onChange: (v) => { ctx.state.level[a] = v; ctx.state.level.recent[a] = []; ctx.state.level.date ||= ctx.today(); ctx.save(); rerender(); } }))),
      h("a", { class: "btn", href: "#einstufung" }, ctx.state.level.date ? "Einstufung wiederholen" : "Einstufung starten")),
    section("Stimme",
      segmented({ label: "Sprechtempo", options: [{ value: "slow", label: "langsam" }, { value: "normal", label: "normal" }], value: s.voiceRate,
        onChange: (v) => { s.voiceRate = v; ctx.save(); rerender(); } })),
    section("Wochenziel",
      h("p", { class: "muted small" }, "An wie vielen Tagen pro Woche möchtest du üben?"),
      segmented({ label: "Tage pro Woche", options: [3, 4, 5, 6, 7].map((n) => ({ value: n, label: String(n) })), value: s.weeklyGoal,
        onChange: (v) => { s.weeklyGoal = v; ctx.save(); rerender(); } })),
    section("Gespräche mit Claude",
      h("p", {}, "Gespräche, „Wie sag ich …?“ und neue Sätze laufen über dein eigenes Claude-Konto. Ein kostenloses reicht. Es hat ein Limit, das sich nach ein paar Stunden wieder füllt."),
      claudeButton(ctx, { kind: "start", label: "Claude öffnen und anmelden" })),
    section("Sicherung",
      h("p", { class: "muted small" }, "Damit du deinen Fortschritt auf ein neues Handy mitnehmen kannst."),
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
            try { restored = importBackup(text); }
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
        fresh.settings = { ...fresh.settings, onboarded: true };
        ctx.replaceState(fresh);
        rerender();
      } }, "Alles zurücksetzen")),
  );
}
