import SignInForm from "@/components/public/sign-in-form";

export const metadata = {
  title: "Sign in — SkillBridge",
};

export default async function SignInPage({ searchParams }) {
  const params = await searchParams;
  return <SignInForm nextPath={params?.next || null} />;
}
