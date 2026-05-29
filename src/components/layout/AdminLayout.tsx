import { useState } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Megaphone, Briefcase, BookOpen, Users,
  Shield, ScrollText, BarChart3, Bell, Settings, LogOut,
  Menu, X, ChevronLeft
} from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { isOwner } from '@/lib/permissions'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils'

interface NavItem {
  to: string
  label: string
  icon: React.ElementType
  ownerOnly?: boolean
}

const NAV_ITEMS: NavItem[] = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard },
  { to: '/admin/content', label: 'Site Content', icon: Settings },
  { to: '/admin/announcements', label: 'Announcements', icon: Megaphone },
  { to: '/admin/internships', label: 'Internships', icon: Briefcase },
  { to: '/admin/applications', label: 'Applications', icon: ScrollText },
  { to: '/admin/magazines', label: 'Magazines', icon: BookOpen },
  { to: '/admin/members', label: 'Members', icon: Users },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
  { to: '/admin/roles', label: 'Role Management', icon: Shield, ownerOnly: true },
  { to: '/admin/logs', label: 'Activity Logs', icon: ScrollText, ownerOnly: true },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3, ownerOnly: true },
]

export function AdminLayout() {
  const { profile, signOut } = useAuth()
  const navigate = useNavigate()
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  const filteredNav = NAV_ITEMS.filter((item) =>
    !item.ownerOnly || isOwner(profile?.role)
  )

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 border-b border-white/5">
        <div className="w-8 h-8 rounded-full bg-gradient-gold flex items-center justify-center shadow-gold shrink-0">
          <span className="text-lexora-navy font-display font-bold text-sm">L</span>
        </div>
        {sidebarOpen && (
          <div>
            <div className="text-white font-semibold text-sm">Lexora Admin</div>
            <div className="text-lexora-gold text-2xs tracking-widest">CONTROL PANEL</div>
          </div>
        )}
      </div>

      {/* Nav items */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {filteredNav.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/admin'}
            onClick={() => setMobileSidebarOpen(false)}
            className={({ isActive }) =>
              cn(
                'sidebar-link',
                isActive && 'active',
                !sidebarOpen && 'justify-center px-2'
              )
            }
            title={!sidebarOpen ? label : undefined}
          >
            <Icon size={16} className="shrink-0" />
            {sidebarOpen && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User profile */}
      <div className="border-t border-white/5 p-3 space-y-2">
        <div className={cn('flex items-center gap-3', !sidebarOpen && 'justify-center')}>
          <Avatar src={profile?.avatar_url} name={profile?.full_name ?? ''} size="sm" ring />
          {sidebarOpen && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{profile?.full_name}</p>
              <Badge variant="role" role={profile?.role ?? 'user'} size="sm" />
            </div>
          )}
        </div>
        <button
          onClick={handleSignOut}
          className={cn(
            'w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg transition-all',
            !sidebarOpen && 'justify-center px-2'
          )}
          title="Sign out"
        >
          <LogOut size={14} />
          {sidebarOpen && 'Sign out'}
        </button>
      </div>
    </>
  )

  return (
    <div className="min-h-screen flex bg-dark-bg">
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col border-r border-white/5 bg-dark-surface transition-all duration-300 shrink-0',
          sidebarOpen ? 'w-60' : 'w-16'
        )}
      >
        <div className="flex items-center justify-end p-2 border-b border-white/5">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1.5 rounded-lg text-lexora-slate hover:text-white hover:bg-white/5 transition-all"
            aria-label="Toggle sidebar"
          >
            <ChevronLeft size={16} className={cn('transition-transform duration-300', !sidebarOpen && 'rotate-180')} />
          </button>
        </div>
        <div className="flex flex-col flex-1 overflow-hidden">
          <SidebarContent />
        </div>
      </aside>

      {/* Mobile Sidebar */}
      {mobileSidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileSidebarOpen(false)} />
          <aside className="relative z-10 w-64 flex flex-col bg-dark-surface border-r border-white/5">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 border-b border-white/5 bg-dark-surface">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-2 rounded-lg text-lexora-slate hover:text-white hover:bg-white/5 transition-all"
            aria-label="Open sidebar"
          >
            <Menu size={20} />
          </button>
          <span className="text-white font-semibold text-sm">Admin Panel</span>
          <NavLink to="/" className="text-xs text-lexora-gold hover:underline">← Site</NavLink>
        </header>

        <main className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
