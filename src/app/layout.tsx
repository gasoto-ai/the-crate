import type { Metadata } from "next"
import { Space_Grotesk, Special_Elite } from "next/font/google"
import "./globals.css"
import { CartProvider } from "@/lib/cart"

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
})

const specialElite = Special_Elite({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-display",
})

export const metadata: Metadata = {
  title: "The Crate — Vinyl Record Shop",
  description: "Quality vinyl for serious listeners",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${specialElite.variable}`}>
      <body className="bg-stone-950 text-stone-100 font-body">
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  )
}
