"use client";

import { useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { sendFeedback } from "@/lib/publicClient";

const RATING_LABEL = { 1: "Poor", 2: "Fair", 3: "Good", 4: "Great", 5: "Excellent" };

function validate(values) {
  const errors = {};
  if (!values.rating) errors.rating = "Pick a rating.";
  if (!values.message.trim()) errors.message = "Say a bit about your experience.";
  else if (values.message.trim().length < 20) errors.message = "Say a bit more — at least 20 characters.";
  return errors;
}

function StarPicker({ value, hovered, onHover, onPick }) {
  const shown = hovered ?? value;
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"} — ${RATING_LABEL[n]}`}
          onMouseEnter={() => onHover(n)}
          onMouseLeave={() => onHover(null)}
          onClick={() => onPick(n)}
          className="rounded-md p-0.5 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <Star
            className={cn(
              "size-7 transition-colors",
              shown >= n ? "fill-primary text-primary" : "fill-transparent text-muted-foreground"
            )}
          />
        </button>
      ))}
      <span className="tabular ml-2 text-sm text-muted-foreground">{shown ? RATING_LABEL[shown] : ""}</span>
    </div>
  );
}

export default function FeedbackForm() {
  const [values, setValues] = useState({ rating: 0, message: "" });
  const [hovered, setHovered] = useState(null);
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
      await sendFeedback(values);
      setSent(true);
    } catch (err) {
      toast.error(err.message || "Couldn't send your feedback.");
    } finally {
      setSubmitting(false);
    }
  }

  if (sent) {
    return (
      <div className="py-6 text-center">
        <CheckCircle2 className="mx-auto size-8 text-primary" />
        <h2 className="display mt-4 text-xl font-semibold text-foreground">Thanks for the feedback.</h2>
        <p className="mt-2 text-sm text-muted-foreground">We appreciate you taking the time.</p>
        <Button
          variant="outline"
          className="mt-6"
          onClick={() => {
            setValues({ rating: 0, message: "" });
            setSent(false);
          }}
        >
          Send more feedback
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label>Rating</Label>
        <StarPicker
          value={values.rating}
          hovered={hovered}
          onHover={setHovered}
          onPick={(n) => setField("rating", n)}
        />
        {errors.rating && <p className="text-xs text-destructive">{errors.rating}</p>}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="message">Your feedback</Label>
        <Textarea
          id="message"
          className="min-h-32"
          placeholder="What worked well, what didn't, what you'd change..."
          value={values.message}
          onChange={(e) => setField("message", e.target.value)}
          aria-invalid={Boolean(errors.message)}
        />
        {errors.message && <p className="text-xs text-destructive">{errors.message}</p>}
      </div>

      <Button type="submit" disabled={submitting} className="mt-2 w-full justify-center sm:w-auto">
        {submitting ? "Sending…" : "Send feedback"}
      </Button>
    </form>
  );
}
