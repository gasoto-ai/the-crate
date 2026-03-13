"use client"

import { useCart } from "@/lib/cart"
import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"

type FormData = {
  name: string
  email: string
  address: string
  city: string
  postcode: string
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const router = useRouter()
  const [form, setForm] = useState<FormData>({ name: "", email: "", address: "", city: "", postcode: "" })
  const [submitting, setSubmitting] = useState(false)
  const [done, setDone] = useState(false)
  const [orderId, setOrderId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  if (items.length === 0 && !done) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-20 text-center">
        <p className="text-stone-500 mb-4">Nothing to check out.</p>
        <Link href="/shop" className="text-amber-500 hover:text-amber-400">← Back to shop</Link>
      </main>
    )
  }

  if (done) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="text-5xl mb-6">🎶</div>
        <h1 className="font-display text-4xl text-amber-500 mb-3">Order Confirmed</h1>
        <p className="text-stone-400 mb-2">Order #{orderId}</p>
        <p className="text-stone-500 text-sm mb-10">
          Your records are on their way. Treat your needle well.
        </p>
        <Link href="/shop" className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold transition-colors rounded-sm">
          Keep Digging
        </Link>
      </main>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: form.name,
          customer_email: form.email,
          customer_address: `${form.address}, ${form.city} ${form.postcode}`,
          items,
        }),
      })

      if (!res.ok) throw new Error("Order failed")
      const order = await res.json()
      setOrderId(order.id)
      clearCart()
      setDone(true)
    } catch {
      setError("Something went wrong. Try again.")
    } finally {
      setSubmitting(false)
    }
  }

  const update = (field: keyof FormData) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }))

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl text-amber-500 mb-8">Checkout</h1>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <h2 className="text-stone-300 font-medium mb-4">Delivery Details</h2>

          {[
            { label: "Full Name", field: "name" as const, type: "text", placeholder: "John Peel" },
            { label: "Email", field: "email" as const, type: "email", placeholder: "john@example.com" },
            { label: "Street Address", field: "address" as const, type: "text", placeholder: "123 Groove St" },
            { label: "City", field: "city" as const, type: "text", placeholder: "London" },
            { label: "Postcode", field: "postcode" as const, type: "text", placeholder: "EC1A 1BB" },
          ].map(({ label, field, type, placeholder }) => (
            <div key={field}>
              <label className="block text-stone-500 text-xs uppercase tracking-widest mb-1.5">{label}</label>
              <input
                type={type}
                required
                placeholder={placeholder}
                value={form[field]}
                onChange={update(field)}
                className="w-full bg-stone-900 border border-stone-800 text-stone-200 placeholder-stone-700 px-4 py-2.5 text-sm rounded-sm focus:outline-none focus:border-amber-700"
              />
            </div>
          ))}

          {error && <p className="text-red-500 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-amber-600 hover:bg-amber-500 disabled:bg-stone-800 disabled:text-stone-500 text-stone-950 font-semibold transition-colors rounded-sm mt-2"
          >
            {submitting ? "Placing Order..." : `Place Order — $${total.toFixed(2)}`}
          </button>
        </form>

        {/* Order summary */}
        <div>
          <h2 className="text-stone-300 font-medium mb-4">Order Summary</h2>
          <div className="space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="text-stone-300">{item.name}</p>
                  <p className="text-stone-600">{item.artist} × {item.quantity}</p>
                </div>
                <span className="text-stone-400">${(item.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-stone-800 mt-4 pt-4 flex justify-between">
            <span className="text-stone-400">Total</span>
            <span className="text-amber-500 font-semibold">${total.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </main>
  )
}
