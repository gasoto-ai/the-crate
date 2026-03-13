/**
 * TDD tests for orders API routes.
 * Tests written to spec the behaviour; implementation must satisfy them.
 */

const mockDb = {
  prepare: jest.fn(),
  transaction: jest.fn().mockImplementation((fn: () => unknown) => fn),
}

jest.mock("@/lib/db", () => ({
  getDb: () => mockDb,
}))

jest.mock("next/server", () => ({
  NextResponse: {
    json: jest.fn().mockImplementation((data, init) => ({
      data,
      status: init?.status ?? 200,
    })),
  },
}))

import { POST as createOrder, GET as getOrders } from "../../app/api/orders/route"

function makeRequest(body?: unknown) {
  return {
    json: jest.fn().mockResolvedValue(body),
  } as unknown as Request
}

function makeStmt(returnValue: unknown) {
  return {
    all: jest.fn().mockReturnValue(returnValue),
    get: jest.fn().mockReturnValue(returnValue),
    run: jest.fn().mockReturnValue({ lastInsertRowid: 1 }),
  }
}

const validOrder = {
  customer_name: "John Peel",
  customer_email: "john@example.com",
  customer_address: "123 Groove Street, London",
  items: [
    { id: 1, name: "Kind of Blue", artist: "Miles Davis", price: 28.99, quantity: 1 },
  ],
}

beforeEach(() => jest.clearAllMocks())

// ─── POST /api/orders ─────────────────────────────────────────────────────────

describe("POST /api/orders", () => {
  it("returns 400 when customer_name is missing", async () => {
    const { customer_name: _, ...body } = validOrder
    const res = await createOrder(makeRequest(body) as never)
    expect((res as { status: number }).status).toBe(400)
  })

  it("returns 400 when customer_email is missing", async () => {
    const { customer_email: _, ...body } = validOrder
    const res = await createOrder(makeRequest(body) as never)
    expect((res as { status: number }).status).toBe(400)
  })

  it("returns 400 when items array is empty", async () => {
    const res = await createOrder(makeRequest({ ...validOrder, items: [] }) as never)
    expect((res as { status: number }).status).toBe(400)
  })

  it("returns 400 when items is missing entirely", async () => {
    const { items: _, ...body } = validOrder
    const res = await createOrder(makeRequest(body) as never)
    expect((res as { status: number }).status).toBe(400)
  })

  it("creates an order and returns 201", async () => {
    const createdOrder = { id: 1, ...validOrder, total: 28.99, status: "pending" }
    mockDb.prepare.mockReturnValue(makeStmt(createdOrder))

    const res = await createOrder(makeRequest(validOrder) as never)
    expect((res as { status: number }).status).toBe(201)
  })

  it("returns the created order in the response body", async () => {
    const createdOrder = { id: 1, customer_name: "John Peel", total: 28.99, status: "pending" }
    mockDb.prepare.mockReturnValue(makeStmt(createdOrder))

    const res = await createOrder(makeRequest(validOrder) as never)
    expect((res as { data: typeof createdOrder }).data).toEqual(createdOrder)
  })

  it("calculates total as sum of price * quantity across all items", async () => {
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
      get: jest.fn().mockReturnValue({ id: 1, total: 0 }),
    }))

    await createOrder(makeRequest(multiItemOrder) as never)
    // 28.99 * 2 + 26.99 * 1 = 84.97
    expect(capturedTotal.value).toBeCloseTo(84.97, 2)
  })
})

// ─── GET /api/orders ──────────────────────────────────────────────────────────

describe("GET /api/orders", () => {
  it("returns all orders", async () => {
    const orders = [
      { id: 1, customer_name: "John Peel", total: 28.99, status: "pending", items: "[]" },
    ]
    mockDb.prepare.mockReturnValue(makeStmt(orders))

    const res = await getOrders()
    expect((res as { data: unknown }).data).toEqual(orders)
  })

  it("orders are returned most recent first (ORDER BY DESC)", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))
    await getOrders()
    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("DESC")
  })
})
