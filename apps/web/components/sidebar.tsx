"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { LayoutDashboard, MessageSquare, Settings, FileText, Users, Building2, Zap } from "lucide-react"

export function Sidebar() {
  const pathname = usePathname()
  const [collapsed, setCollapsed] = useState(false)

  const navigation = [
    {
      name: "Dashboard",
      href: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Chat with Data",
      href: "/chat",
      icon: MessageSquare,
    },
    {
      name: "Flowbit AI",
      href: "/flowbit-ai",
      icon: Zap,
    },
    {
      name: "Users",
      href: "/users",
      icon: Users,
    },
    {
      name: "Department",
      href: "/department",
      icon: Building2,
    },
    {
      name: "Other Files",
      href: "/other-files",
      icon: FileText,
    },
    {
      name: "Settings",
      href: "/settings",
      icon: Settings,
    },
  ]

  return (
    <aside className={cn("border-r border-border bg-card transition-all duration-300", collapsed ? "w-20" : "w-64")}>
      <div className="flex flex-col h-full p-4">
        {/* Logo */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-primary-foreground font-bold">
            FB
          </div>
          {!collapsed && <span className="font-bold text-lg">Flowbit</span>}
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-4 py-2 rounded-lg transition-colors",
                  isActive ? "bg-primary text-primary-foreground" : "text-foreground hover:bg-muted",
                )}
              >
                <Icon className="w-5 h-5 flex-shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </Link>
            )
          })}
        </nav>

        {/* Collapse Toggle */}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full px-4 py-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>
    </aside>
  )
}
