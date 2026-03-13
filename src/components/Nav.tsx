"use client"

import Link from "next/link"
import { useCart } from "@/lib/cart"
import { usePathname } from "next/navigation"

export default function Nav() {
  const { count } = useCart()
  const pathname = usePathname()
  const isTools = pathname.startsWith("/tools")

  return (
    <nav className="border-b border-stone-800 bg-stone-950/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link href="/" className="font-display text-amber-500 text-xl tracking-wide">
          THE CRATE
        </Link>

        <div className="flex items-center gap-6 text-sm">
          {isTools ? (
            <Link href="/shop" className="text-stone-400 hover:text-stone-200 transition-colors">
              ← Shop
            </Link>
          ) : (
            <>
              <Link href="/shop" className="text-stone-400 hover:text-stone-200 transition-colors">
                Records
              </Link>
              <Link href="/shop/orders" className="text-stone-400 hover:text-stone-200 transition-colors">
                Orders
              </Link>
              <Link href="/shop/cart" className="text-stone-400 hover:text-stone-200 transition-colors flex items-center gap-1.5">
                <span>Cart</span>
                {count > 0 && (
                  <span className="bg-amber-600 text-stone-950 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                    {count}
                  </span>
                )}
              </Link>
              <a href="https://github.com/gasoto-ai/fish-tank-tools" target="_blank" rel="noopener noreferrer" className="text-stone-600 hover:text-stone-400 transition-colors text-xs uppercase tracking-widest">
                Tools ↗
              </a>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
