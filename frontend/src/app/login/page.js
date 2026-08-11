import LoginForm from "@/components/LoginForm";

export const metadata = {
  title: "Sign in — SkillBridge",
};

export default async function LoginPage({ searchParams }) {
  const params = await searchParams;
  return <LoginForm nextPath={params?.next || null} />;
}
