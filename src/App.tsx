import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from '@/contexts/AuthContext'
import { ThemeProvider } from '@/contexts/ThemeContext'
import { PublicLayout } from '@/components/layout/PublicLayout'
import { AdminLayout } from '@/components/layout/AdminLayout'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'

// ─── Lazy-loaded pages ────────────────────────────────────
// Public
const HomePage = lazy(() => import('@/pages/public/HomePage'))
const AboutPage = lazy(() => import('@/pages/public/AboutPage'))
const MembersPage = lazy(() => import('@/pages/public/MembersPage'))
const InternshipsPage = lazy(() => import('@/pages/public/InternshipsPage'))
const MagazinesPage = lazy(() => import('@/pages/public/MagazinesPage'))
const AnnouncementsPage = lazy(() => import('@/pages/public/AnnouncementsPage'))
const ContactPage = lazy(() => import('@/pages/public/ContactPage'))

// Auth
const LoginPage = lazy(() => import('@/pages/auth/LoginPage'))
const RegisterPage = lazy(() => import('@/pages/auth/RegisterPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'))

// Dashboard
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'))

// Admin
const AdminOverviewPage = lazy(() => import('@/pages/admin/AdminOverviewPage'))
const AdminAnnouncementsPage = lazy(() => import('@/pages/admin/AdminAnnouncementsPage'))
const AdminInternshipsPage = lazy(() => import('@/pages/admin/AdminInternshipsPage'))
const AdminApplicationsPage = lazy(() => import('@/pages/admin/AdminApplicationsPage'))
const AdminMagazinesPage = lazy(() => import('@/pages/admin/AdminMagazinesPage'))
const AdminMembersPage = lazy(() => import('@/pages/admin/AdminMembersPage'))
const AdminRolesPage = lazy(() => import('@/pages/admin/AdminRolesPage'))
const AdminLogsPage = lazy(() => import('@/pages/admin/AdminLogsPage'))
const AdminNotificationsPage = lazy(() => import('@/pages/admin/AdminNotificationsPage'))
const AdminContentPage = lazy(() => import('@/pages/admin/AdminContentPage'))

const NotFoundPage = lazy(() => import('@/pages/public/NotFoundPage'))

// ─── Page loader ─────────────────────────────────────────
function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-lexora-gold/30 border-t-lexora-gold rounded-full animate-spin" />
        <p className="text-lexora-slate text-xs">Loading...</p>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#131F2E',
                color: '#E8EDF4',
                border: '1px solid rgba(201, 168, 76, 0.15)',
                borderRadius: '10px',
                fontSize: '14px',
              },
              success: { iconTheme: { primary: '#C9A84C', secondary: '#0D1B2A' } },
              error: { iconTheme: { primary: '#f87171', secondary: '#0D1B2A' } },
            }}
          />
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public routes */}
              <Route element={<PublicLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/members" element={<MembersPage />} />
                <Route path="/internships" element={<InternshipsPage />} />
                <Route path="/magazines" element={<MagazinesPage />} />
                <Route path="/announcements" element={<AnnouncementsPage />} />
                <Route path="/contact" element={<ContactPage />} />
              </Route>

              {/* Auth routes (no layout wrapper) */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />
              <Route path="/reset-password" element={<ResetPasswordPage />} />

              {/* Protected user dashboard */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute minRole="user">
                    <PublicLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardPage />} />
              </Route>

              {/* Admin routes */}
              <Route
                path="/admin"
                element={
                  <ProtectedRoute minRole="admin">
                    <AdminLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminOverviewPage />} />
                <Route path="announcements" element={<AdminAnnouncementsPage />} />
                <Route path="internships" element={<AdminInternshipsPage />} />
                <Route path="applications" element={<AdminApplicationsPage />} />
                <Route path="magazines" element={<AdminMagazinesPage />} />
                <Route path="members" element={<AdminMembersPage />} />
                <Route path="notifications" element={<AdminNotificationsPage />} />
                <Route path="content" element={<AdminContentPage />} />
                {/* Owner-only routes */}
                <Route
                  path="roles"
                  element={
                    <ProtectedRoute minRole="owner">
                      <AdminRolesPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="logs"
                  element={
                    <ProtectedRoute minRole="owner">
                      <AdminLogsPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Catch-all → 404 */}
              <Route path="*" element={<PublicLayout />}>
                <Route path="*" element={<NotFoundPage />} />
              </Route>
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
