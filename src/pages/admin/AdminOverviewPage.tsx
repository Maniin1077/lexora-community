import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, Briefcase, BookOpen, Bell, TrendingUp, Activity } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Skeleton } from '@/components/ui/Skeleton'
import { announcementsService, internshipsService, magazinesService, membersService, logsService } from '@/services'
import type { ActivityLog } from '@/types'
import { formatRelativeTime } from '@/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.4, delay: i * 0.07 } }),
}

interface Stats {
  members: number
  internships: number
  magazines: number
  announcements: number
}

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<Stats>({ members: 0, internships: 0, magazines: 0, announcements: 0 })
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      membersService.getAll(),
      internshipsService.getAll(),
      magazinesService.getAll(),
      announcementsService.getAll(),
      logsService.getAll(20),
    ]).then(([mem, int, mag, ann, lg]) => {
      setStats({
        members: mem.data?.length ?? 0,
        internships: int.data?.length ?? 0,
        magazines: mag.data?.length ?? 0,
        announcements: ann.data?.length ?? 0,
      })
      setLogs(lg.data ?? [])
    }).finally(() => setLoading(false))
  }, [])

  const STAT_CARDS = [
    { label: 'Total Members', value: stats.members, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10 border-blue-500/20' },
    { label: 'Active Internships', value: stats.internships, icon: Briefcase, color: 'text-lexora-gold', bg: 'bg-lexora-gold/10 border-lexora-gold/20' },
    { label: 'Magazine Issues', value: stats.magazines, icon: BookOpen, color: 'text-purple-400', bg: 'bg-purple-500/10 border-purple-500/20' },
    { label: 'Announcements', value: stats.announcements, icon: Bell, color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard Overview</h1>
        <p className="text-lexora-slate text-sm mt-1">Lexora Community admin panel</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, bg }, i) => (
          <motion.div key={label} variants={fadeUp} initial="hidden" animate="visible" custom={i}>
            <Card glass className="flex items-center gap-4">
              <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 ${bg}`}>
                <Icon size={22} className={color} />
              </div>
              <div>
                <p className="text-2xl font-bold text-white">
                  {loading ? <Skeleton className="h-7 w-10" /> : value}
                </p>
                <p className="text-xs text-lexora-slate mt-0.5">{label}</p>
              </div>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Activity */}
      <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={4}>
        <Card glass>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity size={16} className="text-lexora-gold" />
              Recent Activity
            </CardTitle>
          </CardHeader>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-8 h-8 rounded-full" />
                  <div className="flex-1 space-y-1">
                    <Skeleton className="h-3 w-3/4" />
                    <Skeleton className="h-2.5 w-1/2" />
                  </div>
                  <Skeleton className="h-2.5 w-16" />
                </div>
              ))}
            </div>
          ) : logs.length === 0 ? (
            <p className="text-lexora-slate text-sm py-8 text-center">No activity yet</p>
          ) : (
            <div className="space-y-3">
              {logs.map((log) => (
                <div key={log.id} className="flex items-center gap-3 py-2 border-b border-white/5 last:border-0">
                  <Avatar src={log.user?.avatar_url} name={log.user?.full_name ?? '?'} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white truncate">
                      <span className="font-medium">{log.user?.full_name ?? log.user?.email ?? 'Unknown'}</span>{' '}
                      <span className="text-lexora-slate">{log.action}</span>
                      {log.entity_type && <span className="text-lexora-slate"> · {log.entity_type}</span>}
                    </p>
                  </div>
                  <span className="text-xs text-lexora-slate shrink-0">{formatRelativeTime(log.created_at)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  )
}
