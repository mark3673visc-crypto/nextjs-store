"use client";

import { useFormState } from "react-dom";
import { placeOrder } from "@/app/actions/orders";
import FieldError from "@/components/FieldError";
import SubmitButton from "@/components/SubmitButton";
import type { FormState } from "@/lib/validation";

export default function CheckoutForm({ defaultName }: { defaultName: string }) {
  const [state, formAction] = useFormState<FormState, FormData>(placeOrder, {});
  const fe = state.fieldErrors ?? {};

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="name" className="label">
          Full name
        </label>
        <input id="name" name="name" className="input" defaultValue={defaultName} required />
        <FieldError errors={fe.name} />
      </div>
      <div>
        <label htmlFor="address" className="label">
          Shipping address
        </label>
        <textarea id="address" name="address" rows={3} className="input" required />
        <FieldError errors={fe.address} />
      </div>
      <div>
        <label htmlFor="card" className="label">
          Card number (mock)
        </label>
        <input
          id="card"
          name="card"
          className="input font-mono"
          defaultValue="4242 4242 4242 4242"
          inputMode="numeric"
          required
        />
        <p className="mt-1 text-xs text-gray-500">No real payment is taken. Use the test number shown.</p>
        <FieldError errors={fe.card} />
      </div>
      {state.error && <p className="rounded-md bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      <SubmitButton pendingText="Placing order…">Place order</SubmitButton>
    </form>
  );
}
