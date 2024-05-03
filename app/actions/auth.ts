"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { mergeGuestCart } from "@/lib/cart";
import { signInSchema, signUpSchema, type FormState } from "@/lib/validation";

function safeCallback(url: FormDataEntryValue | null) {
  const value = typeof url === "string" ? url : "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "/";
}

async function signInAndMerge(email: string, password: string) {
  await signIn("credentials", { email, password, redirect: false });
  const user = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (user) await mergeGuestCart(user.id);
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  try {
    await signInAndMerge(parsed.data.email, parsed.data.password);
  } catch (error) {
    if (error instanceof AuthError) return { error: "Invalid email or password." };
    throw error;
  }
  redirect(safeCallback(formData.get("callbackUrl")));
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { name, email, password } = parsed.data;
  const existing = await db.user.findUnique({ where: { email } });
  if (existing) return { fieldErrors: { email: ["An account with this email already exists."] } };

  await db.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10) },
  });

  try {
    await signInAndMerge(email, password);
  } catch (error) {
    if (error instanceof AuthError) return { error: "Account created, but sign-in failed. Try signing in." };
    throw error;
  }
  redirect(safeCallback(formData.get("callbackUrl")));
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
