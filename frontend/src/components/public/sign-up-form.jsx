"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthCard from "./auth-card";
import PasswordInput from "./password-input";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Matches EmailOTP.RESEND_COOLDOWN_SECONDS in backend/accounts/models.py --
// purely cosmetic (the backend enforces the real cooldown and returns a 429
// with the actual remaining seconds if this drifts), just keeps the button
// disabled for roughly the right window instead of failing on first click.
const RESEND_COOLDOWN_SECONDS = 60;

function useCountdown() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  function start(from) {
    clearInterval(intervalRef.current);
    setSeconds(from);
    intervalRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(intervalRef.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  }

  return [seconds, start];
}

export default function SignUpForm() {
  const router = useRouter();
  const [values, setValues] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    otp: "",
    password: "",
    password2: "",
  });
  const [error, setError] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [loading, setLoading] = useState(false);
  // The address a code is currently valid for -- null until "Send code" is
  // clicked, and cleared automatically below the moment the email field
  // changes so a stale code can't be submitted against a new address.
  const [otpSentTo, setOtpSentTo] = useState(null);
  const [cooldown, startCooldown] = useCountdown();

  const emailValid = EMAIL_PATTERN.test(values.email.trim());
  const otpSent = otpSentTo !== null && otpSentTo === values.email.trim().toLowerCase();

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function sendOtp() {
    setError("");
    setSendingOtp(true);
    try {
      const email = values.email.trim();
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not send a verification code.");
        return;
      }

      setOtpSentTo(email.toLowerCase());
      setField("otp", "");
      startCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSendingOtp(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!otpSent) {
      setError("Verify your email first.");
      return;
    }
    if (values.password !== values.password2) {
      setError("Passwords do not match.");
      return;
    }
    if (values.otp.length !== 6) {
      setError("Enter the 6-digit code from your email.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: values.username,
          email: values.email,
          password: values.password,
          password2: values.password2,
          first_name: values.firstName,
          last_name: values.lastName,
          otp: values.otp,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Could not create your account.");
        return;
      }

      router.push("/courses");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const sendButtonLabel = useMemo(() => {
    if (sendingOtp) return "Sending…";
    if (otpSent) return cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code";
    return "Send code";
  }, [sendingOtp, otpSent, cooldown]);

  return (
    <AuthCard
      title="Create your account"
      subtitle="Start learning on SkillBridge."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/sign-in" className="font-medium text-foreground hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="firstName">First name</Label>
            <Input id="firstName" value={values.firstName} onChange={(e) => setField("firstName", e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="lastName">Last name</Label>
            <Input id="lastName" value={values.lastName} onChange={(e) => setField("lastName", e.target.value)} />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="username">Username</Label>
          <div className="relative">
            <User className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="username"
              required
              value={values.username}
              onChange={(e) => setField("username", e.target.value)}
              autoComplete="username"
              className="pl-8"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="email">Email</Label>
          <div className="flex gap-2">
            <div className="relative min-w-0 flex-1">
              <Mail className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                required
                value={values.email}
                onChange={(e) => setField("email", e.target.value)}
                autoComplete="email"
                className="pl-8"
              />
            </div>
            <Button
              type="button"
              variant="outline"
              onClick={sendOtp}
              disabled={!emailValid || sendingOtp || (otpSent && cooldown > 0)}
              className="shrink-0 whitespace-nowrap"
            >
              {sendButtonLabel}
            </Button>
          </div>
          {otpSent && (
            <p className="text-xs text-muted-foreground">Code sent to {values.email}.</p>
          )}
        </div>

        {otpSent && (
          <div className="animate-in fade-in slide-in-from-top-1 flex flex-col gap-1.5 duration-300">
            <Label htmlFor="otp">Verification code</Label>
            <div className="relative">
              <ShieldCheck className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="otp"
                required
                autoFocus
                inputMode="numeric"
                maxLength={6}
                value={values.otp}
                onChange={(e) => setField("otp", e.target.value.replace(/\D/g, "").slice(0, 6))}
                className="pl-8 tracking-widest"
                placeholder="000000"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password">Password</Label>
            <PasswordInput
              id="password"
              required
              value={values.password}
              onChange={(e) => setField("password", e.target.value)}
              autoComplete="new-password"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="password2">Confirm</Label>
            <PasswordInput
              id="password2"
              required
              value={values.password2}
              onChange={(e) => setField("password2", e.target.value)}
              autoComplete="new-password"
            />
          </div>
        </div>

        {error && (
          <p className="animate-in fade-in slide-in-from-top-1 text-sm text-destructive duration-300">
            {error}
          </p>
        )}

        <Button
          type="submit"
          disabled={loading}
          className="mt-2 w-full justify-center transition-transform active:scale-[0.98]"
        >
          {loading && <Loader2 data-icon="inline-start" className="size-4 animate-spin" />}
          {loading ? "Creating account…" : "Sign up"}
        </Button>
      </form>
    </AuthCard>
  );
}
