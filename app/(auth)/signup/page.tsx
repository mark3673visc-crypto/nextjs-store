import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Create an account" };

type SearchParams = { callbackUrl?: string };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { callbackUrl } = searchParams;
  const target = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";

  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-semibold">Create an account</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">Sign up to save your cart and see your orders.</p>
      <AuthForm mode="signup" callbackUrl={target} />
    </div>
  );
}
