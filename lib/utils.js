/**
 * Generate a WhatsApp click-to-chat link.
 * @param {string} phone - Phone number (with country code, no spaces/dashes)
 * @param {string} [message] - Pre-filled message
 * @returns {string} WhatsApp URL
 */
export function formatWhatsAppLink(phone, message = "Hi, I found you on Tutor Nest JK and would like to inquire about tuition.") {
  if (!phone) return "";
  // Strip non-numeric characters
  const cleaned = phone.toString().replace(/\D/g, "");
  if (!cleaned) return "";
  // Add India country code if not present
  const withCode = cleaned.startsWith("91") ? cleaned : `91${cleaned}`;
  return `https://wa.me/${withCode}?text=${encodeURIComponent(message)}`;
}

/**
 * Format a date string for display.
 * @param {string|Date} date
 * @returns {string}
 */
export function formatDate(date) {
  if (!date) return "";
  const d = new Date(date);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/**
 * Generate initials from a name (for avatar fallback).
 * @param {string} name
 * @returns {string}
 */
export function getInitials(name) {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}
