import type { Metadata } from "next"
import "./globals.css"
import { Sidebar } from "@/components/admin/sidebar"
import { Header } from "@/components/admin/header"

export const metadata: Metadata = {
  title: "Hexo Admin - Interface d'administration",
  description: "Interface d'administration moderne pour les blogs Hexo",
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">
        <div className="flex h-screen bg-slate-50">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  )
}