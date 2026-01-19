'use client'

import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import {
  Wrench,
  LayoutDashboard,
  PlusCircle,
  Users,
  LogOut,
  User,
  Menu,
  X
} from 'lucide-react'
import { useState } from 'react'

export function Navbar() {
  const { data: session } = useSession()
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const isActive = (path: string) => pathname === path

  const navLinkClass = (path: string) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive(path)
        ? 'bg-emerald-600/20 text-emerald-400 ring-1 ring-emerald-500/30'
        : 'text-gray-400 hover:text-gray-200 hover:bg-slate-700/50'
    }`

  const mobileNavLinkClass = (path: string) =>
    `flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-all duration-200 ${
      isActive(path)
        ? 'bg-emerald-600/20 text-emerald-400 ring-1 ring-emerald-500/30'
        : 'text-gray-400 hover:text-gray-200 hover:bg-slate-700/50'
    }`

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'badge-admin'
      case 'TECHNICIAN':
        return 'badge-technician'
      default:
        return 'badge-employee'
    }
  }

  return (
    <nav className="bg-slate-800/80 backdrop-blur-md border-b border-slate-700 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Logo and Desktop Navigation */}
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-3 group">
              <div className="bg-emerald-600/20 p-2 rounded-lg ring-1 ring-emerald-500/30 group-hover:ring-emerald-500/50 transition-all duration-200">
                <Wrench className="h-5 w-5 text-emerald-400" />
              </div>
              <span className="font-semibold text-white text-lg hidden sm:block">
                Issue Tracker
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <div className="hidden md:flex items-center gap-1">
              <Link href="/dashboard" className={navLinkClass('/dashboard')}>
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>

              <Link href="/issues/new" className={navLinkClass('/issues/new')}>
                <PlusCircle className="h-4 w-4" />
                Report Issue
              </Link>

              {(session?.user?.role === 'ADMIN' || session?.user?.role === 'TECHNICIAN') && (
                <Link href="/admin/users" className={navLinkClass('/admin/users')}>
                  <Users className="h-4 w-4" />
                  Users
                </Link>
              )}
            </div>
          </div>

          {/* User Menu and Mobile Toggle */}
          <div className="flex items-center gap-3">
            {/* User Info - Desktop */}
            <div className="hidden sm:flex items-center gap-3">
              <div className="flex items-center gap-3 px-3 py-1.5 bg-slate-700/50 rounded-lg border border-slate-600">
                <div className="bg-slate-600 p-1.5 rounded-full">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-200">{session?.user?.name}</p>
                  <span className={`badge text-[10px] py-0.5 ${getRoleBadgeClass(session?.user?.role || '')}`}>
                    {session?.user?.role}
                  </span>
                </div>
              </div>

              <button
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="icon-btn"
                title="Sign Out"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden icon-btn"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-700 bg-slate-800 animate-fade-in">
          <div className="px-4 py-4 space-y-2">
            {/* Mobile User Info */}
            <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-slate-700/50 rounded-lg border border-slate-600">
              <div className="bg-slate-600 p-2 rounded-full">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <div>
                <p className="font-medium text-gray-200">{session?.user?.name}</p>
                <span className={`badge text-[10px] py-0.5 ${getRoleBadgeClass(session?.user?.role || '')}`}>
                  {session?.user?.role}
                </span>
              </div>
            </div>

            {/* Mobile Navigation Links */}
            <Link
              href="/dashboard"
              className={mobileNavLinkClass('/dashboard')}
              onClick={() => setMobileMenuOpen(false)}
            >
              <LayoutDashboard className="h-5 w-5" />
              Dashboard
            </Link>

            <Link
              href="/issues/new"
              className={mobileNavLinkClass('/issues/new')}
              onClick={() => setMobileMenuOpen(false)}
            >
              <PlusCircle className="h-5 w-5" />
              Report Issue
            </Link>

            {(session?.user?.role === 'ADMIN' || session?.user?.role === 'TECHNICIAN') && (
              <Link
                href="/admin/users"
                className={mobileNavLinkClass('/admin/users')}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Users className="h-5 w-5" />
                Users
              </Link>
            )}

            {/* Mobile Sign Out */}
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium text-red-400 hover:bg-red-500/10 transition-all duration-200 mt-4"
            >
              <LogOut className="h-5 w-5" />
              Sign Out
            </button>
          </div>
        </div>
      )}
    </nav>
  )
}
