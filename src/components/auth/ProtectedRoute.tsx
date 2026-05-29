import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import type { UserRole } from '@/types'
import { hasRole } from '@/lib/permissions'

interface ProtectedRouteProps {
  children: React.ReactNode
  minRole?: UserRole
  redirectTo?: string
}

export function ProtectedRoute({ children, minRole = 'user', redirectTo = '/login' }: ProtectedRouteProps) {
  const { session, profile, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-dark-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-lexora-gold/30 border-t-lexora-gold rounded-full animate-spin" />
          <p className="text-lexora-slate text-sm">Loading...</p>
        </div>
      </div>
    )
  }

  if (!session) {
    return <Navigate to={redirectTo} state={{ from: location }} replace />
  }

  if (profile && !hasRole(profile.role, minRole)) {
    return <Navigate to="/" replace />
  }

  return <>{children}</>
}
