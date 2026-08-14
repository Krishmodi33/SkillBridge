import { redirect } from "next/navigation";
import AccountForm from "@/components/public/account-form";
import { getSessionUser } from "@/lib/publicApi";

export const metadata = { title: "Account — SkillBridge" };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/sign-in?next=/account");

  return (
    <div className="mx-auto max-w-md px-6 py-14">
      <h1 className="display text-3xl font-semibold tracking-tight text-foreground">Account</h1>
      <p className="mt-1 text-sm text-muted-foreground">Update your photo and name.</p>
      <AccountForm user={user} />
    </div>
  );
}
