import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center page-hero bg-grid px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center max-w-md"
      >
        <div className="mb-6">
          <div className="text-8xl font-display font-bold text-gold-gradient mb-2">404</div>
          <div className="w-24 h-px bg-gradient-to-r from-transparent via-lexora-gold/50 to-transparent mx-auto" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-3">Page Not Found</h1>
        <p className="text-lexora-slate mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link to="/">
            <Button variant="primary" icon={<Home size={16} />}>
              Back to Home
            </Button>
          </Link>
          <button onClick={() => history.back()}>
            <Button variant="secondary" icon={<ArrowLeft size={16} />}>
              Go Back
            </Button>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
