import Nav from "@/components/Nav"

export default function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-stone-950">
      <Nav />
      {children}
    </div>
  )
}
