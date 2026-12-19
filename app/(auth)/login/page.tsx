import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { LoginForm } from "@/features/auth/components/LoginForm";
import { GoogleAuthSection } from "@/features/auth/components/GoogleAuthSection";
import { authStyles } from "@/features/auth/styles";

export const metadata: Metadata = {
  title: "Log in | SariSariBuddy",
};

export default function LoginPage() {
  return (
    <AuthLayout
      title="Welcome Back!"
      description="Log in to your SariSariBuddy account and keep your store running smoothly."
      footer={
        <>
          Don&apos;t have an account yet?{" "}
          <Link href="/register" className={authStyles.link}>
            Create one
          </Link>
        </>
      }
    >
      <GoogleAuthSection />
      <LoginForm />
    </AuthLayout>
  );
}