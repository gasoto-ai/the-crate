"use client"

import { useState } from "react"
import Link from "next/link"
import { useCart } from "@/lib/cart"

type Product = {
  id: number
  name: string
  artist: string
  price: number
  genre: string
  year: number
  image_url: string
}

type Props = {
  products: Product[]
  genres: string[]
}

function ProductCard({ product }: { product: Product }) {
  const { addItem, items } = useCart()
  const inCart = items.some((i) => i.id === product.id)

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    addItem({
      id: product.id,
      name: product.name,
      artist: product.artist,
      price: product.price,
      quantity: 1,
      image_url: product.image_url,
    })
  }

  // Generate a deterministic color for the album cover placeholder
  const colors = [
    "bg-red-900", "bg-blue-900", "bg-purple-900", "bg-green-900",
    "bg-orange-900", "bg-teal-900", "bg-rose-900", "bg-indigo-900"
  ]
  const color = colors[product.id % colors.length]

  return (
    <Link href={`/shop/${product.id}`} className="group block">
      <div className="aspect-square relative overflow-hidden rounded-sm mb-3">
        {/* Album cover placeholder — colored with vinyl label */}
        <div className={`w-full h-full ${color} flex items-center justify-center`}>
          <div className="w-16 h-16 rounded-full bg-stone-950/60 flex items-center justify-center border border-stone-700">
            <div className="w-3 h-3 rounded-full bg-amber-600/60" />
          </div>
        </div>

        {/* Hover overlay */}
        <div className="absolute inset-0 bg-stone-950/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="text-stone-200 text-sm tracking-wide">View Record</span>
        </div>

        {/* Genre tag */}
        <span className="absolute top-2 left-2 text-xs bg-stone-950/80 text-stone-400 px-2 py-0.5 rounded-sm">
          {product.genre}
        </span>
      </div>

      <div className="space-y-1">
        <p className="text-stone-200 font-medium text-sm leading-tight truncate">{product.name}</p>
        <p className="text-stone-500 text-xs truncate">{product.artist} · {product.year}</p>
        <div className="flex items-center justify-between pt-1">
          <span className="text-amber-500 font-semibold text-sm">${product.price.toFixed(2)}</span>
          <button
            onClick={handleAdd}
            className={`text-xs px-3 py-1 rounded-sm transition-colors ${
              inCart
                ? "bg-stone-800 text-stone-500 cursor-default"
                : "bg-amber-600 hover:bg-amber-500 text-stone-950 font-medium"
            }`}
          >
            {inCart ? "In cart" : "+ Cart"}
          </button>
        </div>
      </div>
    </Link>
  )
}

export default function ProductGrid({ products, genres }: Props) {
  const [activeGenre, setActiveGenre] = useState<string | null>(null)
  const [search, setSearch] = useState("")

  const filtered = products.filter((p) => {
    const matchGenre = !activeGenre || p.genre === activeGenre
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.artist.toLowerCase().includes(search.toLowerCase())
    return matchGenre && matchSearch
  })

  return (
    <div>
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 mb-8">
        <input
          type="text"
          placeholder="Search records..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="bg-stone-900 border border-stone-800 text-stone-200 placeholder-stone-600 px-4 py-2 text-sm rounded-sm focus:outline-none focus:border-amber-700 w-full sm:w-64"
        />
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveGenre(null)}
            className={`text-xs px-3 py-1.5 rounded-sm border transition-colors ${
              !activeGenre
                ? "border-amber-600 text-amber-500 bg-amber-600/10"
                : "border-stone-800 text-stone-500 hover:border-stone-600"
            }`}
          >
            All
          </button>
          {genres.map((g) => (
            <button
              key={g}
              onClick={() => setActiveGenre(g === activeGenre ? null : g)}
              className={`text-xs px-3 py-1.5 rounded-sm border transition-colors ${
                activeGenre === g
                  ? "border-amber-600 text-amber-500 bg-amber-600/10"
                  : "border-stone-800 text-stone-500 hover:border-stone-600"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-20 text-stone-600">No records found.</div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
          {filtered.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
