"use client"

import { useCart } from "@/lib/cart"
import { useRouter } from "next/navigation"

type Product = {
  id: number
  name: string
  artist: string
  price: number
  image_url: string
}

export default function AddToCartButton({ product }: { product: Product }) {
  const { addItem, items } = useCart()
  const router = useRouter()
  const inCart = items.some((i) => i.id === product.id)

  const handleAdd = () => {
    addItem({
      id: product.id,
      name: product.name,
      artist: product.artist,
      price: product.price,
      quantity: 1,
      image_url: product.image_url,
    })
  }

  if (inCart) {
    return (
      <div className="flex gap-3">
        <span className="flex-1 py-3 bg-stone-800 text-stone-400 text-center text-sm rounded-sm">
          In your cart
        </span>
        <button
          onClick={() => router.push("/shop/cart")}
          className="flex-1 py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold text-sm transition-colors rounded-sm"
        >
          View Cart →
        </button>
      </div>
    )
  }

  return (
    <button
      onClick={handleAdd}
      className="w-full py-3 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold tracking-wide transition-colors rounded-sm"
    >
      Add to Cart — ${product.price.toFixed(2)}
    </button>
  )
}
