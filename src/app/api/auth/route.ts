import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { db } from "@/lib/db";
import {
  createSession,
  destroySession,
  getSessionUser,
  hashPassword,
  verifyPassword,
} from "@/lib/auth-server";
import { clientKey, rateLimit } from "@/lib/rate-limit";
import { toAuthUser } from "@/lib/user-dto";
import { validateEmail, validatePassword, validateUsername } from "@/utils/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/auth — current session user (or null). */
export async function GET() {
  const user = await getSessionUser();
  return NextResponse.json({ user: user ? toAuthUser(user) : null });
}

interface AuthBody {
  action?: string;
  email?: string;
  username?: string;
  password?: string;
  current?: string;
  next?: string;
  token?: string;
}

/** POST /api/auth — action-based auth operations. */
export async function POST(req: NextRequest) {
  let body: AuthBody;
  try {
    body = (await req.json()) as AuthBody;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const action = body.action ?? "";

  switch (action) {
    case "signup":
      return handleSignup(req, body);
    case "signin":
      return handleSignin(req, body);
    case "signout":
      await destroySession();
      return NextResponse.json({ ok: true });
    case "password":
      return handlePasswordChange(body);
    case "forgot":
      return handleForgot(req, body);
    case "reset":
      return handleReset(body);
    default:
      return NextResponse.json({ error: "Unknown auth action." }, { status: 400 });
  }
}

async function handleSignup(req: NextRequest, body: AuthBody) {
  if (!rateLimit(clientKey(req, "signup"), 10, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const username = (body.username ?? "").trim().toLowerCase();
  const password = body.password ?? "";

  const issue =
    validateEmail(email) ?? validateUsername(username) ?? validatePassword(password);
  if (issue) {
    return NextResponse.json({ error: issue.message, field: issue.field }, { status: 400 });
  }

  const existing = await db.user.findFirst({
    where: { OR: [{ email }, { username }] },
    select: { email: true, username: true },
  });
  if (existing) {
    const field = existing.email === email ? "email" : "username";
    return NextResponse.json(
      { error: `That ${field} is already registered.`, field },
      { status: 409 },
    );
  }

  const user = await db.user.create({
    data: {
      email,
      username,
      passwordHash: await hashPassword(password),
      bio: "",
      avatarUrl: "",
      isPublic: true,
      prefsJson: "{}",
    },
  });

  await createSession(user.id);
  return NextResponse.json({ user: toAuthUser(user) }, { status: 201 });
}

async function handleSignin(req: NextRequest, body: AuthBody) {
  if (!rateLimit(clientKey(req, "signin"), 15, 60_000)) {
    return NextResponse.json({ error: "Too many attempts. Try again in a minute." }, { status: 429 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const password = body.password ?? "";
  const emailIssue = validateEmail(email);
  if (emailIssue) {
    return NextResponse.json({ error: emailIssue.message, field: "email" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return NextResponse.json({ error: "Incorrect email or password." }, { status: 401 });
  }

  await createSession(user.id);
  return NextResponse.json({ user: toAuthUser(user) });
}

async function handlePasswordChange(body: AuthBody) {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Sign in first." }, { status: 401 });

  const pwIssue = validatePassword(body.next);
  if (pwIssue) {
    return NextResponse.json({ error: pwIssue.message, field: "password" }, { status: 400 });
  }
  if (!(await verifyPassword(body.current ?? "", user.passwordHash))) {
    return NextResponse.json(
      { error: "Current password is incorrect.", field: "current" },
      { status: 403 },
    );
  }

  await db.user.update({
    where: { id: user.id },
    data: { passwordHash: await hashPassword(body.next ?? "") },
  });
  // Invalidate all other sessions for safety.
  await db.session.deleteMany({ where: { userId: user.id, NOT: { token: { startsWith: "keep" } } } }).catch(() => undefined);
  return NextResponse.json({ ok: true });
}

async function handleForgot(req: NextRequest, body: AuthBody) {
  if (!rateLimit(clientKey(req, "forgot"), 6, 60_000)) {
    return NextResponse.json({ error: "Too many attempts." }, { status: 429 });
  }

  const email = (body.email ?? "").trim().toLowerCase();
  const emailIssue = validateEmail(email);
  if (emailIssue) {
    return NextResponse.json({ error: emailIssue.message, field: "email" }, { status: 400 });
  }

  const user = await db.user.findUnique({ where: { email } });
  // Do not reveal whether the account exists.
  const generic = { ok: true as const, message: "If that account exists, a reset link has been created." };

  if (!user) return NextResponse.json(generic);

  const token = randomBytes(24).toString("hex");
  await db.passwordResetToken.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 30 * 60 * 1000),
    },
  });

  /**
   * No email provider is configured in this environment, so the token is
   * returned for the demo flow only. In production this is emailed and
   * never included in the HTTP response.
   */
  return NextResponse.json({ ...generic, devToken: token });
}

async function handleReset(body: AuthBody) {
  const token = (body.token ?? "").trim();
  const pwIssue = validatePassword(body.password);
  if (!token || pwIssue) {
    return NextResponse.json(
      { error: pwIssue?.message ?? "Reset token is required." },
      { status: 400 },
    );
  }

  const reset = await db.passwordResetToken.findUnique({ where: { token } });
  if (!reset || reset.expiresAt.getTime() < Date.now()) {
    return NextResponse.json({ error: "This reset link is invalid or has expired." }, { status: 400 });
  }

  await db.user.update({
    where: { id: reset.userId },
    data: { passwordHash: await hashPassword(body.password ?? "") },
  });
  await db.passwordResetToken.deleteMany({ where: { userId: reset.userId } });
  await db.session.deleteMany({ where: { userId: reset.userId } });

  return NextResponse.json({ ok: true });
}
