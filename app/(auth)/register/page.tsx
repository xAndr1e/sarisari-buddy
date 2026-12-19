import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { RegisterForm } from "@/features/auth/components/RegisterForm";
import { GoogleAuthSection } from "@/features/auth/components/GoogleAuthSection";
import { authStyles } from "@/features/auth/styles";

export const metadata: Metadata = {
  title: "Create your account | SariSariBuddy",
};

export default function RegisterPage() {
  return (
    <AuthLayout
      title="Create Your Account"
      description="Get started with SariSariBuddy and make managing your store easier."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className={authStyles.link}>
            Log in
          </Link>
        </>
      }
    >
      <GoogleAuthSection />
      <RegisterForm />
    </AuthLayout>
  );
}