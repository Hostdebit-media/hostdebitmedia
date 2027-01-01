export type ContactInput = {
  name?: unknown;
  email?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown;
};

export type ContactValidation =
  | { ok: true; value: { name: string; email: string; subject: string; message: string } }
  | { ok: false; reason?: "spam"; field?: "name" | "email" | "subject" | "message" };

export function normalizeContactInput(input: ContactInput): ContactValidation;
