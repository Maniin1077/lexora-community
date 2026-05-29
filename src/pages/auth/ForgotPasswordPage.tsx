import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/contexts/AuthContext'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)
    if (error) {
      setError(error.message || 'Failed to send reset email')
    } else {
      setSent(true)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center page-hero bg-grid px-4">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-sm">
        <div className="glass-card p-8">
          {sent ? (
            <div className="text-center">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                <CheckCircle size={28} className="text-emerald-400" />
              </div>
              <h2 className="font-display text-xl font-bold text-white mb-2">Check your email</h2>
              <p className="text-lexora-slate text-sm mb-6">
                We've sent password reset instructions to <span className="text-white">{email}</span>
              </p>
              <Link to="/login">
                <Button variant="primary" fullWidth>Back to Sign In</Button>
              </Link>
            </div>
          ) : (
            <>
              <h1 className="font-display text-xl font-bold text-white mb-1">Reset password</h1>
              <p className="text-lexora-slate text-sm mb-6">Enter your email and we'll send reset instructions.</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input
                  id="forgot-email"
                  label="Email Address"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  leftIcon={<Mail size={16} />}
                  required
                />
                {error && <p className="text-red-400 text-xs">{error}</p>}
                <Button type="submit" variant="primary" fullWidth loading={loading}>
                  Send Reset Link
                </Button>
              </form>
              <Link to="/login" className="flex items-center gap-1.5 text-xs text-lexora-slate hover:text-white mt-5 transition-colors">
                <ArrowLeft size={12} /> Back to Sign In
              </Link>
            </>
          )}
        </div>
      </motion.div>
    </div>
  )
}
