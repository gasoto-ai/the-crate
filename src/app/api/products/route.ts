import { NextRequest, NextResponse } from "next/server"
import { getDb } from "@/lib/db"

export async function GET(request: NextRequest) {
  const db = getDb()
  const { searchParams } = request.nextUrl
  const genre = searchParams.get("genre")
  const search = searchParams.get("search")

  let query = "SELECT * FROM products"
  const params: string[] = []

  const conditions: string[] = []
  if (genre) {
    conditions.push("genre = ?")
    params.push(genre)
  }
  if (search) {
    conditions.push("(name LIKE ? OR artist LIKE ?)")
    params.push(`%${search}%`, `%${search}%`)
  }

  if (conditions.length > 0) {
    query += " WHERE " + conditions.join(" AND ")
  }

  query += " ORDER BY name ASC"

  const products = db.prepare(query).all(...params)
  return NextResponse.json(products)
}
