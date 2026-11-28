"use client";

import { useState } from "react";
import { Chrome, KeyRound, LogIn, Mail, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/context/AuthContext";
import { useWatchlist } from "@/context/WatchlistContext";
import { hashHref, navigate } from "@/hooks/useHashRoute";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { toast } from "sonner";

type Mode = "signin" | "signup";

/** Email/password auth with guest-merge on sign-in + password reset. */
export function AuthView() {
  useDocumentTitle("Sign in");
  const { signIn, signUp, requestPasswordReset, resetPassword } = useAuth();
  const { entries } = useWatchlist();
  const [mode, setMode] = useState<Mode>("signin");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Sign-in form
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  // Sign-up form
  const [username, setUsername] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // Reset flow
  const [forgotOpen, setForgotOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [devToken, setDevToken] = useState<string | null>(null);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        const user = await signIn(email, password);
        toast.success(`Welcome back, ${user.username}!`);
        if (entries.length) {
          toast.info(`Merging ${entries.length} guest watchlist item${entries.length === 1 ? "" : "s"} into your account…`);
        }
        navigate("/profile");
      } else {
        if (password !== confirmPassword) {
          setFormError("Passwords don't match.");
          return;
        }
        const user = await signUp(email, username, password);
        toast.success(`Account created — welcome, ${user.username}!`);
        if (entries.length) {
          toast.info(`Syncing ${entries.length} guest watchlist item${entries.length === 1 ? "" : "s"} to your account…`);
        }
        navigate("/profile");
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const sendReset = async () => {
    setBusy(true);
    try {
      const res = await requestPasswordReset(resetEmail);
      if (res.devToken) {
        setDevToken(res.devToken);
        toast.info("Reset token generated (demo mode — normally emailed).");
      } else {
        toast.success("If that account exists, a reset link is on its way.");
        setForgotOpen(false);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Couldn't start the reset.");
    } finally {
      setBusy(false);
    }
  };

  const completeReset = async () => {
    setBusy(true);
    try {
      await resetPassword(resetToken, newPassword);
      toast.success("Password updated — you can sign in now.");
      setForgotOpen(false);
      setMode("signin");
      setDevToken(null);
      setResetToken("");
      setNewPassword("");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Reset failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 pb-16 pt-10 md:px-6">
      <div className="mb-8 text-center">
        <img src="/logo-wordmark.svg" alt="Strymiq" className="mx-auto mb-5 h-8 w-auto" />
        <h1 className="text-2xl font-black tracking-tight text-foreground">
          {mode === "signin" ? "Welcome back to Strymiq" : "Create your Strymiq account"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Sync your watchlist, ratings, and progress across devices. Guests keep
          everything locally — an account just adds cloud sync and social features.
        </p>
      </div>

      <Tabs value={mode} onValueChange={(v) => { setMode(v as Mode); setFormError(null); }}>
        <TabsList className="mb-6 grid w-full grid-cols-2 rounded-2xl bg-card p-1.5">
          <TabsTrigger value="signin" className="rounded-xl py-2">Sign in</TabsTrigger>
          <TabsTrigger value="signup" className="rounded-xl py-2">Create account</TabsTrigger>
        </TabsList>

        <TabsContent value="signin">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <FormField
              id="email"
              label="Email"
              icon={<Mail className="size-4" aria-hidden />}
              error={formError?.toLowerCase().includes("email") ? formError : undefined}
            >
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded-xl"
              />
            </FormField>
            <FormField
              id="password"
              label="Password"
              icon={<KeyRound className="size-4" aria-hidden />}
              error={formError?.toLowerCase().includes("password") ? formError : undefined}
            >
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="rounded-xl"
              />
            </FormField>

            {formError && !/email|password/.test(formError.toLowerCase()) ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {formError}
              </p>
            ) : null}

            <div className="flex items-center justify-between">
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-sm text-primary hover:underline"
              >
                Forgot your password?
              </button>
            </div>

            <Button type="submit" disabled={busy} className="w-full gap-2 rounded-xl py-3">
              <LogIn className="size-4" aria-hidden />
              {busy ? "Signing in…" : "Sign in"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="signup">
          <form onSubmit={submit} className="space-y-4" noValidate>
            <FormField
              id="username"
              label="Username"
              icon={<UserRound className="size-4" aria-hidden />}
              error={formError?.toLowerCase().includes("username") ? formError : undefined}
            >
              <Input
                id="username"
                type="text"
                autoComplete="username"
                required
                minLength={3}
                maxLength={20}
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                placeholder="lowercase, 3–20 chars, _ allowed"
                className="rounded-xl"
              />
            </FormField>
            <FormField id="su-email" label="Email" icon={<Mail className="size-4" aria-hidden />}>
              <Input
                id="su-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="rounded-xl"
              />
            </FormField>
            <FormField id="su-password" label="Password (8+ characters)" icon={<KeyRound className="size-4" aria-hidden />}>
              <Input
                id="su-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="rounded-xl"
              />
            </FormField>
            <FormField id="su-confirm" label="Confirm password" icon={<KeyRound className="size-4" aria-hidden />}>
              <Input
                id="su-confirm"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="rounded-xl"
              />
            </FormField>

            {formError ? (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {formError}
              </p>
            ) : null}

            <Button type="submit" disabled={busy} className="w-full gap-2 rounded-xl py-3">
              {busy ? "Creating account…" : "Create account"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>

      <div className="mt-6 space-y-3">
        <div className="relative">
          <div className="absolute inset-0 flex items-center" aria-hidden>
            <span className="w-full border-t border-border" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">or</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full gap-2 rounded-xl py-3"
          disabled
          title="Configure Supabase OAuth in production (see docs/supabase-schema.sql)"
        >
          <Chrome className="size-4" aria-hidden />
          Continue with Google
          <span className="ml-1 text-xs text-muted-foreground">(needs OAuth config)</span>
        </Button>
      </div>

      <p className="mt-8 text-center text-xs leading-relaxed text-muted-foreground">
        Passwords are hashed with scrypt; sessions use httpOnly cookies. See the{" "}
        <a href={hashHref("/")} className="text-primary hover:underline">privacy policy</a> in the
        footer. No trackers, no data selling.
      </p>

      {/* Forgot / reset password dialog */}
      <Dialog open={forgotOpen} onOpenChange={setForgotOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Reset your password</DialogTitle>
            <DialogDescription>
              Enter your account email to generate a reset token.
            </DialogDescription>
          </DialogHeader>

          {devToken ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
                <strong>Demo environment:</strong> no email provider is configured, so the token is
                shown here instead of being emailed.
              </div>
              <code className="block break-all rounded-lg bg-muted p-3 text-xs text-foreground">
                {devToken}
              </code>
              <div className="space-y-2">
                <Label htmlFor="reset-token">Paste the token</Label>
                <Input
                  id="reset-token"
                  value={resetToken}
                  onChange={(e) => setResetToken(e.target.value)}
                  className="rounded-xl font-mono text-xs"
                />
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="rounded-xl"
                  placeholder="8+ characters"
                />
              </div>
              <DialogFooter>
                <Button onClick={completeReset} disabled={busy || !resetToken || newPassword.length < 8} className="rounded-xl">
                  {busy ? "Updating…" : "Set new password"}
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Account email</Label>
                <Input
                  id="reset-email"
                  type="email"
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="rounded-xl"
                />
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setForgotOpen(false)} className="rounded-xl">
                  Cancel
                </Button>
                <Button onClick={sendReset} disabled={busy || !resetEmail} className="rounded-xl">
                  {busy ? "Sending…" : "Send reset token"}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function FormField({
  id,
  label,
  icon,
  error,
  children,
}: {
  id: string;
  label: string;
  icon: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={id} className="flex items-center gap-2 text-sm">
        <span className="text-muted-foreground">{icon}</span>
        {label}
      </Label>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
