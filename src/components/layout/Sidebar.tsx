"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, CheckSquare, Folder, LogOut, ChevronRight, User } from "lucide-react"
import { cn } from "@/lib/utils"
import { signOut } from "next-auth/react"
import { ThemeToggle } from "./ThemeToggle"

export function Sidebar() {
  const pathname = usePathname()
  const [workspaces, setWorkspaces] = React.useState<any[]>([])
  const [profile, setProfile] = React.useState<any>(null)

  React.useEffect(() => {
    fetch("/api/workspaces")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setWorkspaces(data)
      })
      .catch(err => console.error("Failed to load workspaces", err))
      
    fetch("/api/user/profile")
      .then(res => res.json())
      .then(data => {
        if (!data.error) setProfile(data)
      })
      .catch(err => console.error("Failed to load profile", err))
  }, [])

  const navItems = [
    { name: "Dashboard", href: "/", icon: LayoutDashboard },
    { name: "My Tasks", href: "/tasks", icon: CheckSquare },
    { name: "Workspaces", href: "/workspaces", icon: Folder },
  ]

  return (
    <div className="flex h-full w-[240px] flex-col border-r border-ink-150 bg-ink-100">
      <div className="flex h-14 items-center px-6 py-4">
        <h1 className="font-mono text-lg font-bold tracking-wide text-ink-900">TASKFLOW</h1>
      </div>
      <div className="flex-1 overflow-y-auto">
        <nav className="space-y-1 px-3 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href))
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "group flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-ink-150 text-accent-500 border-l-2 border-accent-500 rounded-l-none"
                    : "text-ink-700 hover:bg-ink-150 hover:text-ink-900"
                )}
              >
                <item.icon
                  className={cn(
                    "mr-3 h-5 w-5 flex-shrink-0",
                    isActive ? "text-accent-500" : "text-ink-500 group-hover:text-ink-700"
                  )}
                  aria-hidden="true"
                />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {workspaces.length > 0 && (
          <div className="px-4 py-4">
            <h2 className="text-xs font-semibold text-ink-500 uppercase tracking-wider mb-2">
              Created Projects
            </h2>
            <div className="space-y-1">
              {workspaces.map(ws => {
                const isActive = pathname.startsWith(`/workspaces/${ws.id}`) || 
                                 ws.lists.some((list: any) => pathname.startsWith(`/lists/${list.id}`))
                return (
                  <Link
                    key={ws.id}
                    href={`/workspaces/${ws.id}`}
                    className={cn(
                      "group flex items-center rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
                      isActive
                        ? "bg-ink-150 text-accent-500"
                        : "text-ink-700 hover:bg-ink-150 hover:text-ink-900"
                    )}
                  >
                    <span className="w-2 h-2 rounded-full bg-ink-300 group-hover:bg-accent-500 mr-3 transition-colors" />
                    <span className="truncate">{ws.name}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-ink-150 flex flex-col gap-2">
        <div className="flex items-center justify-between px-3 py-2">
          <span className="text-sm font-medium text-ink-700">Theme</span>
          <ThemeToggle />
        </div>
        <Link
          href="/settings/profile"
          className="group flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-150 hover:text-ink-900 transition-colors"
        >
          {profile?.avatar_url ? (
            <img src={profile.avatar_url} alt="Avatar" className="mr-3 h-5 w-5 flex-shrink-0 rounded-full object-cover border border-ink-300 group-hover:border-accent-500" />
          ) : (
            <User className="mr-3 h-5 w-5 flex-shrink-0 text-ink-500 group-hover:text-ink-900" />
          )}
          Profile
        </Link>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="group flex w-full items-center rounded-md px-3 py-2 text-sm font-medium text-ink-700 hover:bg-ink-150 hover:text-[#DC2626] transition-colors"
        >
          <LogOut className="mr-3 h-5 w-5 flex-shrink-0 text-ink-500 group-hover:text-[#DC2626]" />
          Log Out
        </button>
      </div>
    </div>
  )
}
