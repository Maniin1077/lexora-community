import { useEffect, useState, useCallback } from 'react'
import { ScrollText, Search } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Skeleton } from '@/components/ui/Skeleton'
import { logsService } from '@/services'
import type { ActivityLog } from '@/types'
import { formatDate } from '@/utils'

export default function AdminLogsPage() {
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await logsService.getAll(500)
    setLogs(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = logs.filter((l) => {
    const q = search.toLowerCase()
    return (
      l.action.toLowerCase().includes(q) ||
      (l.user?.full_name?.toLowerCase().includes(q) ?? false) ||
      (l.entity_type?.toLowerCase().includes(q) ?? false)
    )
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Activity Logs</h1>
          <p className="text-lexora-slate text-sm mt-1">{logs.length} total events</p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-lexora-slate" />
          <input
            type="text"
            placeholder="Search logs…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-base pl-9 w-64"
            id="logs-search"
          />
        </div>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-lexora-slate">
            <ScrollText size={40} className="mx-auto mb-3 text-lexora-gold/30" />
            {search ? 'No logs match your search.' : 'No activity logged yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  {['User', 'Action', 'Entity', 'Time'].map((h) => (
                    <th key={h} className="text-left text-xs text-lexora-slate font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((log) => (
                  <tr key={log.id} className="border-b border-white/5 hover:bg-white/2 transition-colors text-sm">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Avatar src={log.user?.avatar_url} name={log.user?.full_name ?? '?'} size="xs" />
                        <span className="text-white text-xs">{log.user?.full_name ?? log.user?.email ?? 'System'}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-lexora-slate text-xs">{log.action}</span>
                    </td>
                    <td className="px-5 py-3">
                      {log.entity_type ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-lexora-slate">{log.entity_type}</span>
                      ) : (
                        <span className="text-lexora-slate/40 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-lexora-slate text-xs">{formatDate(log.created_at, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' } as Intl.DateTimeFormatOptions)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
