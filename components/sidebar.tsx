"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import {
  Trophy,
  Users,
  BarChart3,
  Calendar,
  Medal,
  Crown,
} from "lucide-react"

const navItems = [
  {
    title: "Ranking Global",
    href: "/",
    icon: Trophy,
  },
  {
    title: "Mejores Jugadores",
    href: "/mejores-jugadores",
    icon: Users,
  },
  {
    title: "Analisis de Aperturas",
    href: "/aperturas",
    icon: BarChart3,
  },
  {
    title: "Torneos",
    href: "/torneos",
    icon: Calendar,
  },
  {
    title: "Top 3 por Torneo",
    href: "/top-torneo",
    icon: Medal,
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed left-0 top-0 z-40 h-screen w-64 border-r border-gold/20 bg-card">
      <div className="flex h-16 items-center gap-3 border-b border-gold/20 px-6">
        <Crown className="h-8 w-8 text-gold" />
        <span className="text-lg font-bold text-foreground">
          Chess Analytics
        </span>
      </div>
      <nav className="flex flex-col gap-1 p-4">
        {navItems.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-colors",
                isActive
                  ? "bg-gold/10 text-gold"
                  : "text-muted-foreground hover:bg-gold/5 hover:text-gold"
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.title}
            </Link>
          )
        })}
      </nav>
      <div className="absolute bottom-0 left-0 right-0 border-t border-gold/20 p-4">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <div className="h-2 w-2 animate-pulse rounded-full bg-green-500" />
          Live Data
        </div>
      </div>
    </aside>
  )
}
