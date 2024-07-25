"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { slugify } from "@/lib/format";
import { productSchema, type FormState } from "@/lib/validation";

export async function saveProduct(
  productId: string | null,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  await requireAdmin();

  const parsed = productSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const { name, description, price, stock, image, categoryId, featured } = parsed.data;
  const slug = parsed.data.slug || slugify(name);

  const clash = await db.product.findUnique({ where: { slug } });
  if (clash && clash.id !== productId) {
    return { fieldErrors: { slug: ["Another product already uses this slug."] } };
  }

  const category = await db.category.findUnique({ where: { id: categoryId } });
  if (!category) return { fieldErrors: { categoryId: ["Unknown category."] } };

  const data = {
    name,
    slug,
    description,
    priceCents: Math.round(price * 100),
    stock,
    image,
    categoryId,
    featured,
  };

  if (productId) {
    const before = await db.product.findUnique({ where: { id: productId }, select: { slug: true } });
    if (!before) return { error: "Product not found." };
    await db.product.update({ where: { id: productId }, data });
    if (before.slug !== slug) revalidatePath(`/products/${before.slug}`);
  } else {
    await db.product.create({ data });
  }

  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products/${slug}`);
  revalidatePath("/admin");
  redirect("/admin?saved=1");
}
