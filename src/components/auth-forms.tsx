"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { PasswordInput } from "./client-ui";
import { useStore } from "./store";
import { Field, Icon, Notice, btn, cx, inputClass } from "./ui";

type Errors = Record<string, string>;

async function post(url: string, body: unknown): Promise<{ ok: boolean; data: Record<string, unknown> }> {
  try {
    const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    return { ok: res.ok, data: await res.json() };
  } catch {
    return { ok: false, data: { error: "We couldn't reach the server. Check your connection and try again." } };
  }
}

export function LoginForm({ next, dashboardUrl = "" }: { next: string; dashboardUrl?: string }) {
  const router = useRouter();
  const { setUser, toast } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [staffPortal, setStaffPortal] = useState(false);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const lock = useRef(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (lock.current) return;
    const fields: Errors = {};
    if (!email.trim()) fields.email = "Enter your email address.";
    if (!password) fields.password = "Enter your password.";
    setErrors(fields);
    setFormError(null);
    if (Object.keys(fields).length) return;
    lock.current = true;
    setState("loading");
    setStaffPortal(false);
    // One sign-in for every role; "storefront" tells the server which website is asking.
    const { ok, data } = await post("/api/auth/login", { email, password, audience: "storefront" });
    if (!ok) {
      lock.current = false;
      setState("idle");
      setErrors((data.fields as Errors) ?? {});
      setStaffPortal(data.code === "wrong_portal");
      setFormError(String(data.error ?? "Sign in failed."));
      return;
    }
    setState("success");
    setUser(data.user as never);
    toast("Welcome back. You're signed in.");
    router.push(next);
    router.refresh();
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError && (
        <Notice tone="error">
          {formError}
          {staffPortal && dashboardUrl && (
            <>
              {" "}
              <a href={`${dashboardUrl}/login`} className="font-semibold underline underline-offset-4">
                Go to the staff dashboard
              </a>
              .
            </>
          )}
        </Notice>
      )}
      {state === "success" && <Notice tone="success" title="Signed in">Taking you to your account…</Notice>}
      <Field label="Email" htmlFor="email" error={errors.email}>
        <input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={errors.email ? true : undefined} aria-describedby={errors.email ? "email-error" : undefined} className={inputClass} />
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password}>
        <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="current-password" invalid={Boolean(errors.password)} className={inputClass} />
      </Field>
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm font-semibold text-forest underline underline-offset-4">
          Forgot password?
        </Link>
      </div>
      <button type="submit" disabled={state !== "idle"} className={btn("primary", "lg", "w-full")}>
        {state === "loading" ? (
          <>
            <span className="spinner" /> Signing in…
          </>
        ) : state === "success" ? (
          <>
            <Icon name="check" className="h-4 w-4" /> Signed in
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}

export function RegisterForm({ next, referralCode }: { next: string; referralCode: string }) {
  const router = useRouter();
  const { setUser, toast } = useStore();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "", referralCode, marketingEmail: false });
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "success">("idle");
  const lock = useRef(false);
  const set = (key: keyof typeof form, value: string | boolean) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (lock.current) return;
    const fields: Errors = {};
    if (form.name.trim().length < 2) fields.name = "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(form.email.trim())) fields.email = "Enter a valid email address.";
    if (!/^[0-9+()\s-]{7,20}$/.test(form.phone.trim())) fields.phone = "Enter a valid telephone number.";
    if (form.password.length < 8) fields.password = "Use at least 8 characters.";
    if (form.confirmPassword !== form.password) fields.confirmPassword = "Passwords don't match.";
    setErrors(fields);
    setFormError(null);
    if (Object.keys(fields).length) {
      document.getElementById(Object.keys(fields)[0])?.focus();
      return;
    }
    lock.current = true;
    setState("loading");
    const { ok, data } = await post("/api/auth/register", form);
    if (!ok) {
      lock.current = false;
      setState("idle");
      setErrors((data.fields as Errors) ?? {});
      setFormError(String(data.error ?? "We couldn't create your account."));
      return;
    }
    setState("success");
    setUser(data.user as never);
    toast("Welcome to Curry Crafted. Your account is ready.");
    router.push(next);
    router.refresh();
  };

  const text = (id: "name" | "email" | "phone" | "referralCode", props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <input id={id} name={id} value={form[id]} onChange={(e) => set(id, e.target.value)} aria-invalid={errors[id] ? true : undefined} aria-describedby={errors[id] ? `${id}-error` : undefined} className={inputClass} {...props} />
  );

  return (
    <form onSubmit={submit} noValidate className="grid gap-5 sm:grid-cols-2">
      {formError && (
        <Notice tone="error" className="sm:col-span-2">
          {formError}
        </Notice>
      )}
      {state === "success" && (
        <Notice tone="success" title="Account created" className="sm:col-span-2">
          Taking you to your dashboard…
        </Notice>
      )}
      <Field label="Full name" htmlFor="name" error={errors.name} className="sm:col-span-2">
        {text("name", { autoComplete: "name" })}
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email}>
        {text("email", { type: "email", autoComplete: "email" })}
      </Field>
      <Field label="Telephone" htmlFor="phone" error={errors.phone}>
        {text("phone", { type: "tel", autoComplete: "tel" })}
      </Field>
      <Field label="Password" htmlFor="password" error={errors.password} hint="At least 8 characters.">
        <PasswordInput id="password" value={form.password} onChange={(v) => set("password", v)} autoComplete="new-password" invalid={Boolean(errors.password)} className={inputClass} />
      </Field>
      <Field label="Confirm password" htmlFor="confirmPassword" error={errors.confirmPassword}>
        <PasswordInput id="confirmPassword" value={form.confirmPassword} onChange={(v) => set("confirmPassword", v)} autoComplete="new-password" invalid={Boolean(errors.confirmPassword)} className={inputClass} />
      </Field>
      <Field label="Referral code (optional)" htmlFor="referralCode" error={errors.referralCode} hint="Joining through a friend? Enter their code." className="sm:col-span-2">
        {text("referralCode", { autoComplete: "off", className: cx(inputClass, "uppercase tracking-wider") })}
      </Field>
      <label className="flex items-start gap-3 text-sm leading-relaxed text-charcoal/85 sm:col-span-2">
        <input type="checkbox" checked={form.marketingEmail} onChange={(e) => set("marketingEmail", e.target.checked)} className="mt-0.5 h-5 w-5 flex-none accent-[#0F2418]" />
        <span>Email me Curry Crafted news and offers. Optional, and you can change this at any time in your account.</span>
      </label>
      <div className="sm:col-span-2">
        <button type="submit" disabled={state !== "idle"} className={btn("primary", "lg", "w-full")}>
          {state === "loading" ? (
            <>
              <span className="spinner" /> Creating your account…
            </>
          ) : state === "success" ? (
            <>
              <Icon name="check" className="h-4 w-4" /> Account created
            </>
          ) : (
            "Create account"
          )}
        </button>
        <p className="mt-3 text-xs leading-relaxed text-charcoal/60">
          By creating an account you agree to our{" "}
          <Link href="/legal/terms" className="underline underline-offset-2">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/legal/privacy" className="underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}

export function ForgotForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (loading) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) return setError("Enter the email address you registered with.");
    setError(null);
    setLoading(true);
    const { ok, data } = await post("/api/auth/forgot-password", { email, audience: "storefront" });
    setLoading(false);
    if (!ok) return setError(String((data.fields as Errors | undefined)?.email ?? data.error ?? "We couldn't send the link. Please try again."));
    setMessage(String(data.message ?? "If an account exists for that email, we've sent a link to choose a new password."));
  };

  if (message) {
    return (
      <Notice tone="success" title="Check your inbox">
        <p>{message}</p>
        <p className="mt-2">
          Nothing after a few minutes? Check your spam folder, or{" "}
          <Link href="/contact" className="font-semibold text-forest underline underline-offset-4">
            contact us
          </Link>{" "}
          and we&apos;ll help.
        </p>
      </Notice>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      <Field label="Email" htmlFor="email" error={error}>
        <input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={error ? true : undefined} aria-describedby={error ? "email-error" : undefined} className={inputClass} />
      </Field>
      <button type="submit" disabled={loading} className={btn("primary", "lg", "w-full")}>
        {loading ? (
          <>
            <span className="spinner" /> Sending…
          </>
        ) : (
          "Send reset link"
        )}
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [invalidLink, setInvalidLink] = useState(!token);
  const [state, setState] = useState<"idle" | "loading" | "done">("idle");

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (state !== "idle") return;
    const fields: Errors = {};
    if (password.length < 8) fields.password = "Use at least 8 characters.";
    if (confirmPassword !== password) fields.confirmPassword = "Passwords don't match.";
    setErrors(fields);
    setFormError(null);
    if (Object.keys(fields).length) return;
    setState("loading");
    const { ok, data } = await post("/api/auth/reset-password", { token, password, confirmPassword });
    if (!ok) {
      setState("idle");
      if (data.code === "invalid_token") return setInvalidLink(true);
      setErrors((data.fields as Errors) ?? {});
      setFormError(String(data.error ?? "We couldn't change your password."));
      return;
    }
    setState("done");
  };

  if (state === "done") {
    return (
      <div className="space-y-5">
        <Notice tone="success" title="Password updated">
          You&apos;ve been signed out everywhere for your security. Sign in with your new password.
        </Notice>
        <Link href="/login" className={btn("primary", "lg", "w-full")}>
          Sign in
        </Link>
      </div>
    );
  }

  if (invalidLink) {
    return (
      <div className="space-y-5">
        <Notice tone="error" title="This link can't be used">
          It may have expired or already been used. Reset links work once and last an hour.
        </Notice>
        <Link href="/forgot-password" className={btn("primary", "lg", "w-full")}>
          Request a new link
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-5">
      {formError && <Notice tone="error">{formError}</Notice>}
      <Field label="New password" htmlFor="password" error={errors.password} hint="At least 8 characters.">
        <PasswordInput id="password" value={password} onChange={setPassword} autoComplete="new-password" invalid={Boolean(errors.password)} className={inputClass} />
      </Field>
      <Field label="Confirm new password" htmlFor="confirmPassword" error={errors.confirmPassword}>
        <PasswordInput id="confirmPassword" value={confirmPassword} onChange={setConfirmPassword} autoComplete="new-password" invalid={Boolean(errors.confirmPassword)} className={inputClass} />
      </Field>
      <button type="submit" disabled={state === "loading"} className={btn("primary", "lg", "w-full")}>
        {state === "loading" ? (
          <>
            <span className="spinner" /> Saving…
          </>
        ) : (
          "Save new password"
        )}
      </button>
    </form>
  );
}
