import SignInForm from "@/components/admin/SignInForm";

export const metadata = {
  title: "Sign in — SkillBridge Admin",
};

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  return <SignInForm next={params?.next || null} />;
}
