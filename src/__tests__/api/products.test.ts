/**
 * TDD tests for products API routes.
 * Tests written to spec the behaviour; implementation must satisfy them.
 */

const mockDb = {
  prepare: jest.fn(),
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

import { GET as getProducts } from "../../app/api/products/route"
import { GET as getProductById } from "../../app/api/products/[id]/route"

const jazz = { id: 1, name: "Kind of Blue", artist: "Miles Davis", genre: "Jazz", price: 28.99 }
const rock = { id: 2, name: "Rumours", artist: "Fleetwood Mac", genre: "Rock", price: 26.99 }
const soul = { id: 3, name: "What's Going On", artist: "Marvin Gaye", genre: "Soul", price: 23.99 }
const ALL_PRODUCTS = [jazz, rock, soul]

function makeRequest(searchParams?: Record<string, string>) {
  const url = new URL("http://localhost:3000/api/products")
  if (searchParams) {
    for (const [k, v] of Object.entries(searchParams)) {
      url.searchParams.set(k, v)
    }
  }
  return { nextUrl: url } as unknown as Request
}

function makeStmt(returnValue: unknown) {
  return {
    all: jest.fn().mockReturnValue(returnValue),
    get: jest.fn().mockReturnValue(returnValue),
    run: jest.fn().mockReturnValue({ lastInsertRowid: 1 }),
  }
}

beforeEach(() => jest.clearAllMocks())

// ─── GET /api/products ────────────────────────────────────────────────────────

describe("GET /api/products", () => {
  it("returns all products when no filters", async () => {
    mockDb.prepare.mockReturnValue(makeStmt(ALL_PRODUCTS))
    const res = await getProducts(makeRequest() as never)
    expect((res as { data: unknown }).data).toEqual(ALL_PRODUCTS)
  })

  it("passes ORDER BY name ASC in the base query", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))
    await getProducts(makeRequest() as never)
    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("ORDER BY name ASC")
  })

  it("filters by genre with WHERE clause", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([jazz]))
    await getProducts(makeRequest({ genre: "Jazz" }) as never)
    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("genre = ?")
  })

  it("filters by search across name AND artist", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([jazz]))
    await getProducts(makeRequest({ search: "miles" }) as never)
    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("LIKE ?")
    // Both name and artist should be searched
    expect(query).toContain("OR")
  })

  it("can combine genre and search filters", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))
    await getProducts(makeRequest({ genre: "Jazz", search: "miles" }) as never)
    const query = mockDb.prepare.mock.calls[0][0] as string
    expect(query).toContain("genre = ?")
    expect(query).toContain("LIKE ?")
    expect(query).toContain("AND")
  })

  it("returns empty array when no results match", async () => {
    mockDb.prepare.mockReturnValue(makeStmt([]))
    const res = await getProducts(makeRequest({ genre: "Polka" }) as never)
    expect((res as { data: unknown[] }).data).toEqual([])
  })
})

// ─── GET /api/products/[id] ───────────────────────────────────────────────────

describe("GET /api/products/[id]", () => {
  it("returns the product for a valid id", async () => {
    mockDb.prepare.mockReturnValue(makeStmt(jazz))
    const res = await getProductById(
      {} as never,
      { params: Promise.resolve({ id: "1" }) }
    )
    expect((res as { data: unknown }).data).toEqual(jazz)
  })

  it("returns 404 when product not found", async () => {
    mockDb.prepare.mockReturnValue(makeStmt(undefined))
    const res = await getProductById(
      {} as never,
      { params: Promise.resolve({ id: "999" }) }
    )
    expect((res as { status: number }).status).toBe(404)
  })
})
