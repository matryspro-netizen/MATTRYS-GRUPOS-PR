function cleanText(value, max = 160) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/[<>]/g, "").slice(0, max);
}
function validEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function validInvite(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" && (
      parsed.hostname === "chat.whatsapp.com" ||
      parsed.hostname === "wa.me" ||
      parsed.hostname === "whatsapp.com"
    );
  } catch { return false; }
}
module.exports = { cleanText, validEmail, validInvite };
