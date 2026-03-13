import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

type CartItem = {
  id: number
  name: string
  artist: string
  price: number
  quantity: number
}

type OrderBody = {
  customer_name: string
  customer_email: string
  customer_address: string
  items: CartItem[]
}

export async function POST(request: NextRequest) {
  const db = getDb()
  const body: OrderBody = await request.json()

  const { customer_name, customer_email, customer_address, items } = body

  if (!customer_name || !customer_email || !customer_address || !items?.length) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const createOrder = db.transaction(() => {
    const order = db.prepare(`
      INSERT INTO orders (customer_name, customer_email, customer_address, total)
      VALUES (?, ?, ?, ?)
    `).run(customer_name, customer_email, customer_address, total)

    const orderId = order.lastInsertRowid

    for (const item of items) {
      db.prepare(`
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)
      `).run(orderId, item.id, item.quantity, item.price)
    }

    return db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId)
  })

  const order = createOrder()
  return NextResponse.json(order, { status: 201 })
}

export async function GET() {
  const db = getDb()
  const orders = db.prepare(`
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
  `).all()

  return NextResponse.json(orders)
}
