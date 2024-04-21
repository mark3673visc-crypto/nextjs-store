import { z } from "zod";

export const signUpSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(6, "Password must be at least 6 characters").max(100),
});

export const signInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email"),
  password: z.string().min(1, "Password is required"),
});

export const cartItemSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().min(0).max(99),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(2, "Enter the recipient's name").max(100),
  address: z.string().trim().min(5, "Enter a shipping address").max(300),
  card: z
    .string()
    .trim()
    .regex(/^4242 ?4242 ?4242 ?4242$/, "Mock checkout: use the test card 4242 4242 4242 4242"),
});

export const productSchema = z.object({
  name: z.string().trim().min(2, "Name is too short").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes")
    .optional()
    .or(z.literal("")),
  description: z.string().trim().min(10, "Description is too short").max(2000),
  price: z.coerce.number().positive("Price must be positive").max(100000),
  stock: z.coerce.number().int().min(0).max(100000),
  image: z
    .string()
    .trim()
    .url("Enter an image URL")
    .refine((u) => new URL(u).hostname === "picsum.photos", "Image must be hosted on picsum.photos"),
  categoryId: z.string().min(1, "Choose a category"),
  featured: z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean()),
});

export type FormState = {
  error?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  ok?: boolean;
};
