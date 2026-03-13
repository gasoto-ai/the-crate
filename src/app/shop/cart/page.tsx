"use client"

import { useCart } from "@/lib/cart"
import Link from "next/link"
import { useRouter } from "next/navigation"

export default function CartPage() {
  const { items, removeItem, updateQuantity, total, count } = useCart()
  const router = useRouter()

  if (count === 0) {
    return (
      <main className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="text-6xl mb-6">🎵</div>
        <h1 className="font-display text-3xl text-stone-400 mb-4">Your cart is empty</h1>
        <p className="text-stone-600 mb-8">Head back to the crates and find something good.</p>
        <Link href="/shop" className="px-6 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold transition-colors rounded-sm">
          Browse Records
        </Link>
      </main>
    )
  }

  return (
    <main className="max-w-2xl mx-auto px-6 py-10">
      <h1 className="font-display text-4xl text-amber-500 mb-8">Your Cart</h1>

      <div className="space-y-4 mb-8">
        {items.map((item) => {
          const colors = [
            "bg-red-900", "bg-blue-900", "bg-purple-900", "bg-green-900",
            "bg-orange-900", "bg-teal-900", "bg-rose-900", "bg-indigo-900"
          ]
          const color = colors[item.id % colors.length]

          return (
            <div key={item.id} className="flex gap-4 p-4 bg-stone-900 border border-stone-800 rounded-sm">
              <div className={`w-16 h-16 flex-shrink-0 ${color} rounded-sm flex items-center justify-center`}>
                <div className="w-5 h-5 rounded-full bg-stone-950/60 border border-stone-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-stone-200 font-medium truncate">{item.name}</p>
                <p className="text-stone-500 text-sm">{item.artist}</p>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-6 h-6 bg-stone-800 hover:bg-stone-700 text-stone-400 text-sm flex items-center justify-center rounded-sm transition-colors"
                    >
                      −
                    </button>
                    <span className="text-stone-200 text-sm w-4 text-center">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-6 h-6 bg-stone-800 hover:bg-stone-700 text-stone-400 text-sm flex items-center justify-center rounded-sm transition-colors"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-stone-700 hover:text-red-500 text-xs transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="text-amber-500 font-semibold text-sm self-start">
                ${(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          )
        })}
      </div>

      <div className="border-t border-stone-800 pt-6 flex items-center justify-between mb-6">
        <span className="text-stone-400">Total ({count} {count === 1 ? "record" : "records"})</span>
        <span className="text-amber-500 text-2xl font-semibold">${total.toFixed(2)}</span>
      </div>

      <button
        onClick={() => router.push("/shop/checkout")}
        className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold tracking-wide transition-colors rounded-sm"
      >
        Proceed to Checkout
      </button>
    </main>
  )
}
