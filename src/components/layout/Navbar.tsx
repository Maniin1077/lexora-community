import { useState, useEffect } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X, Sun, Moon, Bell, ChevronDown, LogOut, User, Settings, LayoutDashboard } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { useAuth } from '@/contexts/AuthContext'
import { useTheme } from '@/contexts/ThemeContext'
import { isAdmin } from '@/lib/permissions'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/utils'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/members', label: 'Members' },
  { to: '/internships', label: 'Internships' },
  { to: '/magazines', label: 'Magazines' },
  { to: '/announcements', label: 'Announcements' },
  { to: '/contact', label: 'Contact' },
]

export function Navbar() {
  const { profile, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close menus on route change
  useEffect(() => {
    setMobileOpen(false)
    setUserMenuOpen(false)
  }, [])

  const handleSignOut = async () => {
    await signOut()
    navigate('/')
  }

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-40 transition-all duration-300',
        scrolled
          ? 'bg-dark-bg/95 backdrop-blur-md border-b border-lexora-gold/10 shadow-navy'
          : 'bg-transparent'
      )}
    >
      <div className="section-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 group" aria-label="Lexora Community Home">
            <img
              src="/logo.png"
              alt="Lexora"
              className="w-9 h-9 object-cover rounded-full shadow-gold group-hover:shadow-gold-lg transition-all duration-300"
            />
            <div className="hidden sm:block">
              <div className="text-white font-semibold text-sm leading-none">LEXORA</div>
              <div className="text-lexora-gold text-2xs font-medium leading-none mt-0.5 tracking-widest">COMMUNITY</div>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                end={to === '/'}
                className={({ isActive }) =>
                  cn(
                    'px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200',
                    isActive
                      ? 'text-lexora-gold bg-lexora-gold/10'
                      : 'text-lexora-slate hover:text-white hover:bg-white/5'
                  )
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg text-lexora-slate hover:text-lexora-gold hover:bg-white/5 transition-all duration-200"
              aria-label="Toggle theme"
              id="theme-toggle"
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </button>

            {profile ? (
              <>
                {/* Notifications */}
                <Link
                  to="/dashboard"
                  className="p-2 rounded-lg text-lexora-slate hover:text-lexora-gold hover:bg-white/5 transition-all duration-200 relative"
                  aria-label="Notifications"
                  id="notifications-btn"
                >
                  <Bell size={16} />
                </Link>

                {/* User menu */}
                <div className="relative">
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-lg hover:bg-white/5 transition-all duration-200"
                    aria-expanded={userMenuOpen}
                    aria-haspopup="true"
                    id="user-menu-button"
                  >
                    <Avatar src={profile.avatar_url} name={profile.full_name} size="sm" ring />
                    <ChevronDown size={14} className={cn('text-lexora-slate transition-transform duration-200', userMenuOpen && 'rotate-180')} />
                  </button>

                  <AnimatePresence>
                    {userMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.95 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 mt-2 w-56 glass-card p-2 z-50"
                        role="menu"
                      >
                        <div className="px-3 py-2 mb-1 border-b border-white/5">
                          <p className="text-sm font-semibold text-white truncate">{profile.full_name}</p>
                          <p className="text-xs text-lexora-slate truncate">{profile.email}</p>
                          <Badge variant="role" role={profile.role} className="mt-1.5" />
                        </div>
                        <nav className="space-y-0.5 mt-1">
                          <Link to="/dashboard" className="flex items-center gap-2.5 px-3 py-2 text-sm text-lexora-slate hover:text-white hover:bg-white/5 rounded-lg transition-all" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                            <User size={14} /> Profile
                          </Link>
                          {isAdmin(profile.role) && (
                            <Link to="/admin" className="flex items-center gap-2.5 px-3 py-2 text-sm text-lexora-gold hover:text-lexora-gold-light hover:bg-lexora-gold/5 rounded-lg transition-all" role="menuitem" onClick={() => setUserMenuOpen(false)}>
                              <LayoutDashboard size={14} /> Admin Panel
                            </Link>
                          )}
                          <button
                            onClick={handleSignOut}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg transition-all"
                            role="menuitem"
                          >
                            <LogOut size={14} /> Sign out
                          </button>
                        </nav>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden sm:flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')} id="login-btn">Sign in</Button>
                <Button variant="primary" size="sm" onClick={() => navigate('/register')} id="register-btn">Join Now</Button>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              className="lg:hidden p-2 rounded-lg text-lexora-slate hover:text-white hover:bg-white/5 transition-all"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              id="mobile-menu-btn"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-white/5 bg-dark-bg/98 backdrop-blur-xl overflow-hidden"
          >
            <div className="section-container py-4 space-y-1">
              {NAV_LINKS.map(({ to, label }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'block px-4 py-2.5 rounded-lg text-sm font-medium transition-all',
                      isActive ? 'text-lexora-gold bg-lexora-gold/10' : 'text-lexora-slate hover:text-white hover:bg-white/5'
                    )
                  }
                >
                  {label}
                </NavLink>
              ))}
              {!profile && (
                <div className="flex gap-2 pt-3 border-t border-white/5">
                  <Button variant="ghost" size="sm" fullWidth onClick={() => { navigate('/login'); setMobileOpen(false) }}>Sign in</Button>
                  <Button variant="primary" size="sm" fullWidth onClick={() => { navigate('/register'); setMobileOpen(false) }}>Join Now</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop for user menu */}
      {userMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
      )}
    </header>
  )
}
