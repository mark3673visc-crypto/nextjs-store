import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import AuthForm from "@/components/AuthForm";

export const metadata: Metadata = { title: "Sign in" };

type SearchParams = { callbackUrl?: string };

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  const { callbackUrl } = searchParams;
  const target = callbackUrl?.startsWith("/") && !callbackUrl.startsWith("//") ? callbackUrl : "/";

  const session = await auth();
  if (session?.user) redirect(target);

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-2xl font-semibold">Sign in</h1>
      <p className="mb-6 mt-1 text-sm text-gray-500">Welcome back.</p>
      <AuthForm mode="signin" callbackUrl={target} />
      <p className="mt-6 rounded-md bg-gray-50 p-3 text-xs text-gray-500">
        Local demo admin: <code>admin@example.com</code> / <code>admin123</code>
      </p>
    </div>
  );
}
