/**
 * API route tests for the-crate.
 * We mock the DB and Next.js request/response objects to test route logic.
 */

// Mock the DB module before importing routes
const mockDb = {
  prepare: jest.fn(),
}

jest.mock("@/lib/db", () => ({
  getDb: () => mockDb,
}))

// Mock next/server
jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn().mockImplementation((data, init) => ({
      data,
      status: init?.status ?? 200,
    })),
  },
}))

import { GET as getProducts } from "../app/api/products/route"
import { POST as createOrder } from "../app/api/orders/route"

function makeRequest(body?: unknown, searchParams?: Record<string, string>) {
  const url = new URL("http://localhost:3000/api/test")
  if (searchParams) {
    for (const [k, v] of Object.entries(searchParams)) {
      url.searchParams.set(k, v)
    }
  }
  return {
    json: jest.fn().mockResolvedValue(body),
    nextUrl: url,
  } as unknown as Request
}

function makeStmt(returnValue: unknown) {
  return {
    all: jest.fn().mockReturnValue(returnValue),
    get: jest.fn().mockReturnValue(returnValue),
    run: jest.fn().mockReturnValue({ lastInsertRowid: 1 }),
  }
}

// ─── Products ─────────────────────────────────────────────────────────────────

describe("GET /api/products", () => {
  beforeEach(() => jest.clearAllMocks())

  it("returns all products", async () => {
    const products = [
      { id: 1, name: "Kind of Blue", artist: "Miles Davis", price: 28.99 },
      { id: 2, name: "Rumours", artist: "Fleetwood Mac", price: 26.99 },
    ]
    mockDb.prepare.mockReturnValue(makeStmt(products))

    const res = await getProducts(makeRequest() as never)
    expect((res as { data: unknown }).data).toEqual(products)
  })

  it("filters by genre when provided", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))

    await getProducts(makeRequest(undefined, { genre: "Jazz" }) as never)

    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("genre = ?")
  })

  it("filters by search when provided", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))

    await getProducts(makeRequest(undefined, { search: "miles" }) as never)

    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("LIKE ?")
  })
})

// ─── Orders ───────────────────────────────────────────────────────────────────

describe("POST /api/orders", () => {
  beforeEach(() => jest.clearAllMocks())

  const validOrder = {
    customer_name: "John Peel",
    customer_email: "john@example.com",
    customer_address: "123 Groove St, London",
    items: [
      { id: 1, name: "Kind of Blue", artist: "Miles Davis", price: 28.99, quantity: 1 },
    ],
  }

  it("returns 400 when required fields are missing", async () => {
    const res = await createOrder(makeRequest({ customer_name: "John" }) as never)
    expect((res as { status: number }).status).toBe(400)
  })

  it("returns 400 when items array is empty", async () => {
    const res = await createOrder(
      makeRequest({ ...validOrder, items: [] }) as never
    )
    expect((res as { status: number }).status).toBe(400)
  })

  it("creates an order and returns 201", async () => {
    const createdOrder = { id: 1, ...validOrder, total: 28.99, status: "pending" }
    const stmt = {
      run: jest.fn().mockReturnValue({ lastInsertRowid: 1 }),
      get: jest.fn().mockReturnValue(createdOrder),
    }
    mockDb.prepare.mockReturnValue(stmt)
    ;(mockDb as unknown as Record<string, unknown>).transaction = jest.fn().mockImplementation(
      (fn: () => unknown) => fn
    )

    const res = await createOrder(makeRequest(validOrder) as never)
    expect((res as { status: number }).status).toBe(201)
  })

  it("calculates total correctly from items", async () => {
    const multiItemOrder = {
      ...validOrder,
      items: [
        { id: 1, name: "Kind of Blue", artist: "Miles Davis", price: 28.99, quantity: 2 },
        { id: 2, name: "Rumours", artist: "Fleetwood Mac", price: 26.99, quantity: 1 },
      ],
    }

    const capturedTotal = { value: 0 }
    mockDb.prepare.mockImplementation((query: string) => ({
      run: jest.fn().mockImplementation((...args: unknown[]) => {
        if (query.includes("INSERT INTO orders")) {
          capturedTotal.value = args[3] as number
        }
        return { lastInsertRowid: 1 }
      }),
      get: jest.fn().mockReturnValue({ id: 1, total: capturedTotal.value }),
    }))
    ;(mockDb as unknown as Record<string, unknown>).transaction = jest.fn().mockImplementation(
      (fn: () => unknown) => fn
    )

    await createOrder(makeRequest(multiItemOrder) as never)

    // 28.99 * 2 + 26.99 * 1 = 84.97
    expect(capturedTotal.value).toBeCloseTo(84.97, 2)
  })
})
