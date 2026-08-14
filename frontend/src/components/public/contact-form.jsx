"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { sendContactMessage } from "@/lib/publicClient";

function validate(values) {
  const errors = {};
  if (!values.subject.trim()) errors.subject = "Subject is required.";
  if (!values.message.trim()) errors.message = "Message is required.";
  else if (values.message.trim().length < 20) errors.message = "Say a bit more — at least 20 characters.";
  return errors;
}

export default function ContactForm({ user }) {
  const [values, setValues] = useState({ subject: "", message: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  function setField(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      await sendContactMessage(values);
      setSent(true);
    } catch (err) {
      toast.error(err.message || "Couldn't send your message.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="mt-8 rounded-xl border border-border bg-card p-8 text-center">
        <CheckCircle2 className="mx-auto size-8 text-foreground" />
        <h2 className="display mt-4 text-xl font-semibold text-foreground">Message sent.</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Thanks, {(user.first_name || user.username).split(" ")[0]} — we&apos;ll get back to you at {user.email}.
        </p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setValues({ subject: "", message: "" });
            setSent(false);
          }}
        >
          Send another message
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-8 flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label>Name</Label>
          <Input value={`${user.first_name} ${user.last_name}`.trim() || user.username} disabled />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label>Email</Label>
          <Input value={user.email} disabled />
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Sent as you, {user.username} — replies go to {user.email}.
      </p>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="subject">Subject</Label>
        <Input
          id="subject"
          value={values.subject}
          onChange={(e) => setField("subject", e.target.value)}
          aria-invalid={Boolean(errors.subject)}
        />
        {errors.subject && <p className="text-xs text-destructive">{errors.subject}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="message">Message</Label>
        <Textarea
          id="message"
          className="min-h-32"
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
      </div>

      <Button type="submit" disabled={submitting} className="mt-2 w-full justify-center sm:w-auto">
        {submitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
