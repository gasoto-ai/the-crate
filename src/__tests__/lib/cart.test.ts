/**
 * TDD tests for cart-reducer.ts pure functions.
 * Written before implementation; all behaviours specified here.
 */

import { cartReducer, cartTotal, cartCount, EMPTY_CART, type CartItem, type CartState } from "../../lib/cart-reducer"

const album1: CartItem = { id: 1, name: "Kind of Blue", artist: "Miles Davis", price: 28.99, quantity: 1 }
const album2: CartItem = { id: 2, name: "Rumours", artist: "Fleetwood Mac", price: 26.99, quantity: 1 }

// ─── ADD ──────────────────────────────────────────────────────────────────────

describe("cartReducer — ADD", () => {
  it("adds a new item to an empty cart", () => {
    const state = cartReducer(EMPTY_CART, { type: "ADD", item: album1 })
    expect(state.items).toHaveLength(1)
    expect(state.items[0]).toEqual(album1)
  })

  it("adds a second distinct item", () => {
    const after1 = cartReducer(EMPTY_CART, { type: "ADD", item: album1 })
    const after2 = cartReducer(after1, { type: "ADD", item: album2 })
    expect(after2.items).toHaveLength(2)
  })

  it("increments quantity when adding an item already in cart", () => {
    const after1 = cartReducer(EMPTY_CART, { type: "ADD", item: album1 })
    const after2 = cartReducer(after1, { type: "ADD", item: { ...album1, quantity: 2 } })
    expect(after2.items).toHaveLength(1)
    expect(after2.items[0].quantity).toBe(3)
  })
})

// ─── REMOVE ───────────────────────────────────────────────────────────────────

describe("cartReducer — REMOVE", () => {
  it("removes an item by id", () => {
    const withTwo: CartState = { items: [album1, album2] }
    const result = cartReducer(withTwo, { type: "REMOVE", id: album1.id })
    expect(result.items).toHaveLength(1)
    expect(result.items[0].id).toBe(album2.id)
  })

  it("is a no-op when id not found", () => {
    const withOne: CartState = { items: [album1] }
    const result = cartReducer(withOne, { type: "REMOVE", id: 999 })
    expect(result.items).toHaveLength(1)
  })
})

// ─── UPDATE_QTY ───────────────────────────────────────────────────────────────

describe("cartReducer — UPDATE_QTY", () => {
  it("updates quantity for existing item", () => {
    const withOne: CartState = { items: [album1] }
    const result = cartReducer(withOne, { type: "UPDATE_QTY", id: album1.id, quantity: 5 })
    expect(result.items[0].quantity).toBe(5)
  })

  it("removes item when quantity set to 0", () => {
    const withOne: CartState = { items: [album1] }
    const result = cartReducer(withOne, { type: "UPDATE_QTY", id: album1.id, quantity: 0 })
    expect(result.items).toHaveLength(0)
  })

  it("removes item when quantity set to negative", () => {
    const withOne: CartState = { items: [album1] }
    const result = cartReducer(withOne, { type: "UPDATE_QTY", id: album1.id, quantity: -1 })
    expect(result.items).toHaveLength(0)
  })
})

// ─── CLEAR ────────────────────────────────────────────────────────────────────

describe("cartReducer — CLEAR", () => {
  it("removes all items", () => {
    const withTwo: CartState = { items: [album1, album2] }
    const result = cartReducer(withTwo, { type: "CLEAR" })
    expect(result.items).toHaveLength(0)
  })

  it("is safe to call on empty cart", () => {
    const result = cartReducer(EMPTY_CART, { type: "CLEAR" })
    expect(result.items).toHaveLength(0)
  })
})

// ─── Derived values ────────────────────────────────────────────────────────────

describe("cartTotal", () => {
  it("returns 0 for empty cart", () => {
    expect(cartTotal([])).toBe(0)
  })

  it("calculates total correctly", () => {
    const items: CartItem[] = [
      { ...album1, quantity: 2 }, // 28.99 * 2 = 57.98
      { ...album2, quantity: 1 }, // 26.99 * 1 = 26.99
    ]
    expect(cartTotal(items)).toBeCloseTo(84.97, 2)
  })

  it("respects quantity in total", () => {
    const items: CartItem[] = [{ ...album1, quantity: 3 }] // 28.99 * 3 = 86.97
    expect(cartTotal(items)).toBeCloseTo(86.97, 2)
  })
})

describe("cartCount", () => {
  it("returns 0 for empty cart", () => {
    expect(cartCount([])).toBe(0)
  })

  it("sums quantities across all items", () => {
    const items: CartItem[] = [
      { ...album1, quantity: 2 },
      { ...album2, quantity: 3 },
    ]
    expect(cartCount(items)).toBe(5)
  })
})
