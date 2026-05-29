import { useEffect, useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { Bell } from 'lucide-react'
import { Card } from '@/components/ui/Card'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { announcementsService } from '@/services'
import { supabase } from '@/lib/supabase'
import type { Announcement } from '@/types'
import { formatDate } from '@/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.45, delay: i * 0.06 } }),
}

export default function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)
  const pageSize = 10
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null)

  const fetchAnnouncements = async (p: number) => {
    setLoading(true)
    const timer = setTimeout(() => setLoading(false), 5000)
    try {
      const { data, count } = await announcementsService.getPublished(p)
      setAnnouncements(data ?? [])
      setTotal(count ?? 0)
    } catch {
      // Supabase not configured — show empty state
    } finally {
      clearTimeout(timer)
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnnouncements(page)
  }, [page])

  // Realtime subscription
  useEffect(() => {
    channelRef.current = supabase
      .channel('announcements-public')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'announcements',
        filter: 'is_published=eq.true',
      }, () => {
        // Re-fetch current page
        fetchAnnouncements(page)
      })
      .subscribe()

    return () => {
      channelRef.current?.unsubscribe()
    }
  }, [page])

  const totalPages = Math.ceil(total / pageSize)

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            Updates
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            <span className="text-gold-gradient">Announcements</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-xl mx-auto">
            Stay updated with the latest news, events, and updates from Lexora Community.
          </motion.p>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container max-w-3xl">
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="glass-card p-6 space-y-3">
                  <Skeleton className="h-4 w-1/3" />
                  <Skeleton className="h-5 w-3/4" />
                  <Skeleton className="h-3 w-full" />
                  <Skeleton className="h-3 w-4/5" />
                </div>
              ))}
            </div>
          ) : announcements.length === 0 ? (
            <div className="text-center py-24 glass-card">
              <Bell size={48} className="text-lexora-gold/30 mx-auto mb-4" />
              <p className="text-white font-medium mb-2">No announcements yet</p>
              <p className="text-lexora-slate text-sm">Check back soon for updates from the Lexora team.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {announcements.map((announcement, i) => (
                <motion.div
                  key={announcement.id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  custom={i * 0.05}
                >
                  <Card glass className="border-l-2 border-l-lexora-gold/40 hover:border-l-lexora-gold transition-all duration-300">
                    <div className="flex items-center gap-2 mb-2">
                      <Bell size={13} className="text-lexora-gold shrink-0" />
                      <span className="text-xs text-lexora-slate">
                        {formatDate(announcement.created_at, { day: 'numeric', month: 'long', year: 'numeric' })}
                      </span>
                    </div>
                    <h2 className="text-white font-semibold text-lg mb-3">{announcement.title}</h2>
                    <p className="text-lexora-slate leading-relaxed whitespace-pre-line">{announcement.content}</p>
                  </Card>
                </motion.div>
              ))}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-8">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    Previous
                  </Button>
                  <span className="text-lexora-slate text-sm">
                    Page {page} of {totalPages}
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={page === totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

