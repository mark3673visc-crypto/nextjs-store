"use client";

import { useFormState } from "react-dom";
import { saveProduct } from "@/app/actions/products";
import FieldError from "@/components/FieldError";
import SubmitButton from "@/components/SubmitButton";
import type { FormState } from "@/lib/validation";

type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  priceCents: number;
  stock: number;
  image: string;
  categoryId: string;
  featured: boolean;
};

type Props = {
  product: Product | null;
  categories: { id: string; name: string }[];
};

export default function ProductForm({ product, categories }: Props) {
  const action = saveProduct.bind(null, product?.id ?? null);
  const [state, formAction] = useFormState<FormState, FormData>(action, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="max-w-2xl space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="label">
            Name
          </label>
          <input id="name" name="name" className="input" defaultValue={product?.name} required />
          <FieldError errors={fe.name} />
        </div>
        <div>
          <label htmlFor="slug" className="label">
            Slug <span className="font-normal text-gray-400">(optional)</span>
          </label>
          <input id="slug" name="slug" className="input" defaultValue={product?.slug} placeholder="auto from name" />
          <FieldError errors={fe.slug} />
        </div>
      </div>
      <div>
        <label htmlFor="description" className="label">
          Description
        </label>
        <textarea id="description" name="description" rows={4} className="input" defaultValue={product?.description} required />
        <FieldError errors={fe.description} />
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="price" className="label">
            Price (USD)
          </label>
          <input
            id="price"
            name="price"
            type="number"
            step="0.01"
            min="0"
            className="input"
            defaultValue={product ? (product.priceCents / 100).toFixed(2) : ""}
            required
          />
          <FieldError errors={fe.price} />
        </div>
        <div>
          <label htmlFor="stock" className="label">
            Stock
          </label>
          <input id="stock" name="stock" type="number" min="0" className="input" defaultValue={product?.stock ?? 10} required />
          <FieldError errors={fe.stock} />
        </div>
        <div>
          <label htmlFor="categoryId" className="label">
            Category
          </label>
          <select id="categoryId" name="categoryId" className="input" defaultValue={product?.categoryId ?? ""} required>
            <option value="" disabled>
              Choose…
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <FieldError errors={fe.categoryId} />
        </div>
      </div>
      <div>
        <label htmlFor="image" className="label">
          Image URL
        </label>
        <input
          id="image"
          name="image"
          type="url"
          className="input"
          defaultValue={product?.image}
          placeholder="https://picsum.photos/seed/my-product/600/600"
          required
        />
        <p className="mt-1 text-xs text-gray-500">Only picsum.photos images are allowed by next.config.ts.</p>
        <FieldError errors={fe.image} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={product?.featured} />
        Featured on the home page
      </label>
      {state.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <div className="w-48">
        <SubmitButton pendingText="Saving…">{product ? "Save changes" : "Create product"}</SubmitButton>
      </div>
    </form>
  );
}
