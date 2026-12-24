import { h, segmented, setChildren } from "./dom.js";
import { focusEditor } from "./focus.js";
import { claudeButton } from "./partner.js";
import { stepRows } from "./difficulty.js";
import { exportBackup, importBackup, defaultState } from "../storage.js";
import { confirmDialog } from "./modal.js";
import { calendarLink } from "../dates.js";
import { canCheckSounds } from "./sounds.js";

const FILE_NOTE = "Sicherung eingespielt.";

function saveFile(name, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = h("a", { href: url, download: name });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function toggle(label, on, onChange) {
  const btn = h("button", { class: "switch", type: "button", role: "switch", "aria-checked": String(on), onClick: () => { on = !on; btn.setAttribute("aria-checked", String(on)); onChange(on); } }, h("span", {}, label), h("i", { "aria-hidden": "true" }));
  return btn;
}

// Erinnerung als Serientermin im Google-Kalender: Der meldet sich zuverlässig, auch wenn die App zu ist.
function reminder(ctx) {
  const time = h("input", { id: "remind-at", type: "time", value: "10:00", onChange: () => link.setAttribute("href", calendarLink(ctx.today(), ctx.state.settings.weeklyGoal, time.value || "10:00")) });
  const link = h("a", { class: "btn", href: calendarLink(ctx.today(), ctx.state.settings.weeklyGoal, "10:00"), target: "_blank", rel: "noopener" }, "Im Kalender eintragen");
  return h("section", { class: "card" }, h("h2", {}, "Erinnerung"), h("p", { class: "muted small" }, "Ein fester Zeitpunkt hilft am meisten. Der Kalender erinnert dich an so vielen Tagen, wie dein Wochenziel hat."),
    h("label", { for: "remind-at" }, "Uhrzeit"), h("div", { class: "row nowrap" }, time, link));
}

export function renderSettings(view, ctx, _params, notice = "") {
  ctx.setHeader("Einstellungen", "#heute");
  const s = ctx.state.settings;
  const rerender = () => renderSettings(view, ctx);

  const backupArea = h("div");

  const section = (title, ...children) => h("section", { class: "card" }, h("h2", {}, title), ...children);

  setChildren(view,
    section("Schwerpunkte", h("p", { class: "muted small" }, "So viel Zeit bekommt jeder Bereich in der Tagesrunde."), focusEditor(ctx)),
    section("Schwierigkeit", stepRows(ctx), h("a", { class: "btn", href: "#schwierigkeit" }, "Leichter oder schwerer")),
    section("Stimme",
      segmented({ label: "Sprechtempo", options: [{ value: "slow", label: "langsam" }, { value: "normal", label: "normal" }], value: s.voiceRate,
        onChange: (v) => { s.voiceRate = v; ctx.save(); rerender(); } })),
    canCheckSounds() && section("Aussprache",
      toggle("Aussprache in den Übungen mitprüfen", s.sounds !== false, (on) => { s.sounds = on; ctx.save(); }),
      h("p", { class: "muted small" }, "Lädt einmal rund 11 MB. Dein Ton bleibt auf dem Gerät.")),
    section("Gespräche",
      toggle("Mikrofon geht von selbst auf", s.autoMic !== false, (on) => { s.autoMic = on; ctx.save(); }),
      h("p", { class: "muted small" }, "In Gesprächen kannst du dann antworten, ohne zu tippen.")),
    section("Wochenziel",
      h("p", { class: "muted small" }, "An wie vielen Tagen pro Woche möchtest du üben?"),
      segmented({ label: "Tage pro Woche", options: [3, 4, 5, 6, 7].map((n) => ({ value: n, label: String(n) })), value: s.weeklyGoal,
        onChange: (v) => { s.weeklyGoal = v; ctx.save(); rerender(); } })),
    reminder(ctx),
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
