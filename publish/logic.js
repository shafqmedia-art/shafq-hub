// Pure helpers, no DOM. Imported by app.js and by the node tests.

const ID = "[A-Za-z0-9_-]{10,}";

export function parseDriveFileId(input) {
  if (typeof input !== "string") return null;
  const text = input.trim();
  if (!text) return null;
  if (new RegExp(`^${ID}$`).test(text)) return text;
  const patterns = [
    new RegExp(`/file/d/(${ID})`),
    new RegExp(`/d/(${ID})`),
    new RegExp(`[?&]id=(${ID})`),
    new RegExp(`/document/d/(${ID})`)
  ];
  for (const re of patterns) {
    const m = text.match(re);
    if (m) return m[1];
  }
  return null;
}

export function formatBytes(bytes) {
  const n = Number(bytes);
  if (!Number.isFinite(n) || n <= 0) return "";
  const units = ["بايت", "كيلو", "ميغا", "غيغا"];
  let value = n;
  let unit = 0;
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024;
    unit += 1;
  }
  const rounded = value >= 10 || unit === 0 ? Math.round(value) : Math.round(value * 10) / 10;
  return `${rounded} ${units[unit]}`;
}

export function formatDuration(ms) {
  const total = Math.round(Number(ms) / 1000);
  if (!Number.isFinite(total) || total <= 0) return "";
  const minutes = Math.floor(total / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return `${minutes}:${seconds}`;
}

export function validateSchedule(value, now = new Date()) {
  if (!value) return { ok: false, reason: "اختَر وقت الجدولة." };
  const when = new Date(value);
  if (Number.isNaN(when.getTime())) return { ok: false, reason: "وقت الجدولة مو مفهوم." };
  const diff = when.getTime() - now.getTime();
  if (diff < 5 * 60 * 1000) return { ok: false, reason: "وقت الجدولة لازم يكون بعد ٥ دقايق عالأقل." };
  if (diff > 365 * 24 * 60 * 60 * 1000) return { ok: false, reason: "وقت الجدولة بعيد كثير." };
  return { ok: true, reason: "" };
}

export function draftCaption(clientName, fileName) {
  const clean = String(fileName || "")
    .replace(/\.[A-Za-z0-9]+$/, "")
    .replace(/[_-]+/g, " ")
    .trim();
  const client = String(clientName || "").trim();
  if (!clean) return client ? `${client} — ريل جديد.` : "";
  return client ? `${client} — ${clean}.` : `${clean}.`;
}

export function canPublish({ metaApproved, file, clientId }) {
  if (!metaApproved) return { ok: false, reason: "النشر والجدولة بيفتحوا بعد موافقة ميتا على التطبيق." };
  if (!file) return { ok: false, reason: "افتح فيديو من درايف أول." };
  if (!clientId) return { ok: false, reason: "اختَر العميل." };
  return { ok: true, reason: "" };
}
