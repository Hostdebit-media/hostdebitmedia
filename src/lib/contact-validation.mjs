const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeContactInput(input) {
  const name = String(input?.name ?? "").trim().replace(/\s+/g, " ");
  const email = String(input?.email ?? "").trim().toLowerCase();
  const subject = String(input?.subject ?? "").trim().replace(/\s+/g, " ");
  const message = String(input?.message ?? "").trim();
  const website = String(input?.website ?? "").trim();

  if (website) return { ok: false, reason: "spam" };
  if (name.length < 2 || name.length > 100) return { ok: false, field: "name" };
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return { ok: false, field: "email" };
  if (subject.length < 3 || subject.length > 150) return { ok: false, field: "subject" };
  if (message.length < 20 || message.length > 5000) return { ok: false, field: "message" };
  if (/[\r\n]/.test(email)) return { ok: false, field: "email" };

  return { ok: true, value: { name, email, subject, message } };
}
