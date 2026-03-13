import { getDb } from "@/lib/db"
import { notFound } from "next/navigation"
import AddToCartButton from "./AddToCartButton"
import Link from "next/link"

type Product = {
  id: number
  name: string
  artist: string
  price: number
  genre: string
  year: number
  description: string
  image_url: string
  stock: number
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const db = getDb()
  const product = db.prepare("SELECT * FROM products WHERE id = ?").get(id) as Product | undefined

  if (!product) notFound()

  const colors = [
    "bg-red-900", "bg-blue-900", "bg-purple-900", "bg-green-900",
    "bg-orange-900", "bg-teal-900", "bg-rose-900", "bg-indigo-900"
  ]
  const color = colors[product.id % colors.length]

  return (
    <main className="max-w-4xl mx-auto px-6 py-10">
      <Link href="/shop" className="text-stone-500 hover:text-stone-300 text-sm transition-colors mb-8 inline-block">
        ← Back to Crates
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Album art */}
        <div className={`aspect-square ${color} rounded-sm flex items-center justify-center`}>
          <div className="w-32 h-32 rounded-full bg-stone-950/60 flex items-center justify-center border-2 border-stone-700">
            <div className="w-6 h-6 rounded-full bg-amber-600/60" />
          </div>
        </div>

        {/* Details */}
        <div className="flex flex-col justify-center">
          <span className="text-xs text-amber-600/80 tracking-widest uppercase mb-2">{product.genre} · {product.year}</span>
          <h1 className="font-display text-4xl text-stone-100 mb-1">{product.name}</h1>
          <p className="text-stone-400 text-lg mb-6">{product.artist}</p>

          <p className="text-stone-500 text-sm leading-relaxed mb-8">
            {product.description}
          </p>

          <div className="flex items-center justify-between mb-6">
            <span className="text-3xl text-amber-500 font-semibold">${product.price.toFixed(2)}</span>
            <span className="text-stone-600 text-sm">{product.stock} in stock</span>
          </div>

          <AddToCartButton product={product} />
        </div>
      </div>
    </main>
  )
}
