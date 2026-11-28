/** Input validation shared by client forms and API routes. */

export interface ValidationIssue {
  field: string;
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export function validateEmail(email: unknown): ValidationIssue | null {
  if (typeof email !== "string" || !email.trim()) {
    return { field: "email", message: "Email is required." };
  }
  if (!EMAIL_RE.test(email.trim())) {
    return { field: "email", message: "Enter a valid email address." };
  }
  if (email.length > 254) {
    return { field: "email", message: "Email is too long." };
  }
  return null;
}

export function validateUsername(username: unknown): ValidationIssue | null {
  if (typeof username !== "string") {
    return { field: "username", message: "Username is required." };
  }
  const u = username.toLowerCase().trim();
  if (u.length < 3 || u.length > 20) {
    return { field: "username", message: "Username must be 3–20 characters." };
  }
  if (!USERNAME_RE.test(u)) {
    return { field: "username", message: "Use lowercase letters, numbers and _ only." };
  }
  return null;
}

export function validatePassword(password: unknown): ValidationIssue | null {
  if (typeof password !== "string" || password.length < 8) {
    return { field: "password", message: "Password must be at least 8 characters." };
  }
  if (password.length > 128) {
    return { field: "password", message: "Password is too long." };
  }
  return null;
}

export function validateRating(rating: unknown): ValidationIssue | null {
  if (rating === null || rating === undefined) return null;
  const n = typeof rating === "number" ? rating : parseInt(String(rating), 10);
  if (!Number.isFinite(n) || n < 1 || n > 5) {
    return { field: "rating", message: "Rating must be between 1 and 5 stars." };
  }
  return null;
}

export function clampText(text: unknown, max: number): string {
  if (typeof text !== "string") return "";
  return text.trim().slice(0, max);
}

export function isSafeIdList(v: unknown): v is number[] {
  return Array.isArray(v) && v.every((x) => typeof x === "number" && Number.isFinite(x));
}
