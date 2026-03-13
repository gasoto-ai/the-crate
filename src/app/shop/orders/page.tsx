import { getDb } from "@/lib/db"
import Link from "next/link"

export const dynamic = "force-dynamic"

type OrderItem = {
  id: number
  product_id: number
  quantity: number
  price: number
  name: string
  artist: string
}

type Order = {
  id: number
  customer_name: string
  customer_email: string
  total: number
  status: string
  created_at: string
  items: string // JSON string
}

export default function OrdersPage() {
  const db = getDb()
  const rawOrders = db.prepare(`
    SELECT o.*,
      json_group_array(json_object(
        'id', oi.id,
        'product_id', oi.product_id,
        'quantity', oi.quantity,
        'price', oi.price,
        'name', p.name,
        'artist', p.artist
      )) as items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    GROUP BY o.id
    ORDER BY o.created_at DESC
  `).all() as Order[]

  const orders = rawOrders.map((o) => ({
    ...o,
    items: JSON.parse(o.items) as OrderItem[],
  }))

  return (
    <main className="max-w-3xl mx-auto px-6 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="font-display text-4xl text-amber-500">Order History</h1>
        <Link href="/shop" className="text-stone-500 hover:text-stone-300 text-sm transition-colors">
          ← Back to shop
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-stone-600">No orders yet.</p>
          <Link href="/shop" className="text-amber-500 hover:text-amber-400 text-sm mt-4 inline-block">
            Start shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="bg-stone-900 border border-stone-800 rounded-sm p-5">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-stone-200 font-medium">Order #{order.id}</p>
                  <p className="text-stone-500 text-sm">{order.customer_name} · {order.customer_email}</p>
                </div>
                <div className="text-right">
                  <p className="text-amber-500 font-semibold">${order.total.toFixed(2)}</p>
                  <p className="text-stone-600 text-xs mt-0.5">
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </p>
                </div>
              </div>
              <div className="border-t border-stone-800 pt-3 space-y-1">
                {order.items.filter((i) => i.id).map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-stone-400">{item.name} — {item.artist} × {item.quantity}</span>
                    <span className="text-stone-600">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3">
                <span className={`text-xs px-2 py-0.5 rounded-sm ${
                  order.status === "pending"
                    ? "bg-amber-900/40 text-amber-600"
                    : "bg-green-900/40 text-green-500"
                }`}>
                  {order.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  )
}
