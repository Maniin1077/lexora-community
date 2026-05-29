import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Calendar, Eye, X } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { magazinesService } from '@/services'
import type { Magazine } from '@/types'
import { formatDate } from '@/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07 } }),
}

export default function MagazinesPage() {
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [loading, setLoading] = useState(true)
  const [viewing, setViewing] = useState<Magazine | null>(null)

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000)
    magazinesService.getPublished().then(({ data }) => {
      setMagazines(data ?? [])
    }).catch(() => {}).finally(() => {
      clearTimeout(timer)
      setLoading(false)
    })
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            Publications
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            Lexora <span className="text-gold-gradient">Magazines</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-xl mx-auto">
            Thought-provoking content curated by our editorial team — covering law, management, and allied domains.
          </motion.p>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="aspect-[3/4] rounded-xl w-full" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              ))}
            </div>
          ) : magazines.length === 0 ? (
            <div className="text-center py-24 glass-card max-w-md mx-auto">
              <BookOpen size={48} className="text-lexora-gold/30 mx-auto mb-4" />
              <p className="text-white font-medium mb-2">No magazines published yet</p>
              <p className="text-lexora-slate text-sm">Our first issue is on its way. Stay tuned!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {magazines.map((magazine, i) => (
                <motion.div
                  key={magazine.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i * 0.07}
                >
                  <MagazineCard magazine={magazine} onView={() => setViewing(magazine)} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* PDF Viewer Modal */}
      {viewing && (
        <div className="fixed inset-0 z-50 flex flex-col bg-black/95 backdrop-blur-sm">
          {/* Toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-dark-surface shrink-0">
            <div>
              <p className="text-white font-semibold">{viewing.title}</p>
              <p className="text-lexora-slate text-xs">Issue #{viewing.issue_number} · {formatDate(viewing.published_date, { month: 'long', year: 'numeric' })}</p>
            </div>
            <div className="flex items-center gap-3">
              {viewing.pdf_url && (
                <a href={viewing.pdf_url} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" size="sm">Open in new tab</Button>
                </a>
              )}
              <button
                onClick={() => setViewing(null)}
                className="p-2 rounded-lg text-lexora-slate hover:text-white hover:bg-white/10 transition-all"
                aria-label="Close viewer"
              >
                <X size={20} />
              </button>
            </div>
          </div>
          {/* Viewer */}
          <div className="flex-1 overflow-hidden">
            {viewing.pdf_url ? (
              <iframe
                src={`${viewing.pdf_url}#toolbar=1&navpanes=1`}
                className="w-full h-full border-0"
                title={`Lexora Magazine - ${viewing.title}`}
              />
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <BookOpen size={60} className="text-lexora-gold/30 mx-auto mb-4" />
                  <p className="text-lexora-slate">PDF not available for this issue</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

function MagazineCard({ magazine, onView }: { magazine: Magazine; onView: () => void }) {
  return (
    <Card glass className="overflow-hidden p-0 group cursor-pointer" onClick={onView}>
      {/* Cover */}
      <div className="aspect-[3/4] relative overflow-hidden bg-gradient-navy">
        {magazine.cover_image_url ? (
          <img
            src={magazine.cover_image_url}
            alt={magazine.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center">
            <BookOpen size={48} className="text-lexora-gold/30 mb-3" />
            <span className="text-lexora-gold font-display text-sm">Issue #{magazine.issue_number}</span>
          </div>
        )}
        {/* Hover overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <div className="flex items-center gap-2 text-white font-medium">
            <Eye size={20} /> Read Issue
          </div>
        </div>
        {/* Bottom gradient */}
        <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
        <div className="absolute bottom-3 left-3 right-3">
          <span className="text-xs text-lexora-gold font-medium">Issue #{magazine.issue_number}</span>
        </div>
      </div>
      {/* Info */}
      <div className="p-4">
        <h3 className="text-white font-semibold text-sm mb-1 leading-tight">{magazine.title}</h3>
        <p className="text-lexora-slate text-xs flex items-center gap-1.5">
          <Calendar size={11} />
          {formatDate(magazine.published_date, { month: 'long', year: 'numeric' })}
        </p>
      </div>
    </Card>
  )
}

