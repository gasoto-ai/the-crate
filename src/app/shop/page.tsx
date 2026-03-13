import { getDb } from "@/lib/db"
import ProductGrid from "./ProductGrid"

type Product = {
  id: number
  name: string
  artist: string
  price: number
  genre: string
  year: number
  image_url: string
}

export default function ShopPage() {
  const db = getDb()
  const products = db.prepare("SELECT * FROM products ORDER BY artist ASC").all() as Product[]
  const genres = [...new Set(products.map((p) => p.genre))].sort()

  return (
    <main className="max-w-6xl mx-auto px-6 py-10">
      <div className="mb-10">
        <h1 className="font-display text-4xl text-amber-500 mb-2">The Crates</h1>
        <p className="text-stone-500 text-sm">{products.length} records in stock</p>
      </div>

      <ProductGrid products={products} genres={genres} />
    </main>
  )
}
