"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile } from "@/lib/publicClient";
import { cn } from "@/lib/utils";

function initials(name) {
  if (!name) return "U";
  return name.slice(0, 2).toUpperCase();
}

export default function AccountForm({ user }) {
  const router = useRouter();
  const [firstName, setFirstName] = useState(user.first_name || "");
  const [lastName, setLastName] = useState(user.last_name || "");
  const [avatarFile, setAvatarFile] = useState(null);
  const [saving, setSaving] = useState(false);

  // Derived, not state: the object URL is a pure function of avatarFile.
  // The effect below only owns cleanup (revoking it), never setState.
  const objectUrl = useMemo(() => (avatarFile ? URL.createObjectURL(avatarFile) : null), [avatarFile]);
  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);
  const preview = objectUrl || user.avatar || null;

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile({
        first_name: firstName,
        last_name: lastName,
        avatar: avatarFile ?? undefined,
      });
      toast.success("Profile updated.");
      setAvatarFile(null);
      router.refresh();
    } catch (err) {
      toast.error(err.message || "Couldn't update your profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Avatar className="size-16">
          <AvatarImage src={preview || undefined} />
          <AvatarFallback className="text-lg">{initials(user.username)}</AvatarFallback>
        </Avatar>
        <div className="flex flex-col gap-1.5">
          <label className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-fit cursor-pointer")}>
            Change photo
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => setAvatarFile(e.target.files?.[0] ?? null)}
            />
          </label>
          <p className="text-xs text-muted-foreground">JPG or PNG.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="firstName">First name</Label>
          <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        </div>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="lastName">Last name</Label>
          <Input id="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <Label>Username</Label>
        <Input value={user.username} disabled />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label>Email</Label>
        <Input value={user.email} disabled />
      </div>

      <Button type="submit" disabled={saving} className="w-full justify-center sm:w-auto">
        {saving ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
