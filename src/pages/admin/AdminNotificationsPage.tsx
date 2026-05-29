import { useEffect, useState, useCallback } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import { Skeleton } from '@/components/ui/Skeleton'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import type { Notification } from '@/types'
import { formatRelativeTime } from '@/utils'
import { cn } from '@/utils'
import toast from 'react-hot-toast'

const TYPE_COLOR: Record<Notification['type'], string> = {
  info: 'text-blue-400',
  success: 'text-emerald-400',
  warning: 'text-amber-400',
  announcement: 'text-lexora-gold',
  internship: 'text-purple-400',
  magazine: 'text-pink-400',
}

export default function AdminNotificationsPage() {
  const { profile } = useAuth()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [composeOpen, setComposeOpen] = useState(false)
  const [form, setForm] = useState({ title: '', message: '', type: 'info' as Notification['type'] })
  const [sending, setSending] = useState(false)
  const [targetEmail, setTargetEmail] = useState('')

  const load = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
    setNotifications((data as Notification[]) ?? [])
    setLoading(false)
  }, [profile])

  useEffect(() => { load() }, [load])

  const markAllRead = async () => {
    if (!profile) return
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', profile.id).eq('is_read', false)
    toast.success('All notifications marked as read')
    load()
  }

  const markRead = async (id: string) => {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n))
  }

  const deleteNotification = async (id: string) => {
    await supabase.from('notifications').delete().eq('id', id)
    setNotifications(prev => prev.filter(n => n.id !== id))
  }

  const sendNotification = async () => {
    if (!form.title.trim() || !form.message.trim()) {
      toast.error('Title and message are required')
      return
    }
    setSending(true)

    let userId: string | null = null
    if (targetEmail.trim()) {
      const { data } = await supabase.from('profiles').select('id').eq('email', targetEmail.trim()).single()
      if (!data) { toast.error('User not found with that email'); setSending(false); return }
      userId = data.id
    }

    if (userId) {
      const { error } = await supabase.from('notifications').insert({ ...form, user_id: userId })
      if (!error) { toast.success('Notification sent!') } else { toast.error('Failed to send') }
    } else {
      // Send to all users
      const { data: users } = await supabase.from('profiles').select('id').neq('role', 'permanent_owner')
      if (users && users.length > 0) {
        const rows = users.map(u => ({ ...form, user_id: u.id }))
        const { error } = await supabase.from('notifications').insert(rows)
        if (!error) { toast.success(`Sent to ${users.length} members!`) } else { toast.error('Failed to send') }
      }
    }

    setSending(false)
    setComposeOpen(false)
    setForm({ title: '', message: '', type: 'info' })
    setTargetEmail('')
    load()
  }

  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Notifications</h1>
          <p className="text-lexora-slate text-sm mt-1">
            Your notifications
            {unreadCount > 0 && <span className="ml-2 text-lexora-gold font-medium">({unreadCount} unread)</span>}
          </p>
        </div>
        <div className="flex gap-2">
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" icon={<CheckCheck size={14} />} onClick={markAllRead}>
              Mark all read
            </Button>
          )}
          <Button variant="primary" size="sm" icon={<Bell size={14} />} onClick={() => setComposeOpen(true)} id="compose-notification-btn">
            Send Notification
          </Button>
        </div>
      </div>

      {/* Compose Panel */}
      {composeOpen && (
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-white font-semibold">Send Notification</h2>
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-lexora-slate block mb-1.5">Target (leave blank for all members)</label>
              <input
                type="email"
                placeholder="user@example.com or leave blank for all"
                value={targetEmail}
                onChange={e => setTargetEmail(e.target.value)}
                className="input-base"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-lexora-slate block mb-1.5">Type</label>
              <select
                value={form.type}
                onChange={e => setForm({ ...form, type: e.target.value as Notification['type'] })}
                className="input-base"
              >
                {(['info', 'success', 'warning', 'announcement', 'internship', 'magazine'] as const).map(t => (
                  <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
          <input
            type="text"
            placeholder="Notification title"
            value={form.title}
            onChange={e => setForm({ ...form, title: e.target.value })}
            className="input-base"
          />
          <textarea
            placeholder="Notification message..."
            value={form.message}
            onChange={e => setForm({ ...form, message: e.target.value })}
            rows={3}
            className="input-base resize-none"
          />
          <div className="flex justify-end gap-3">
            <Button variant="ghost" onClick={() => setComposeOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={sendNotification} loading={sending}>Send</Button>
          </div>
        </div>
      )}

      {/* Notifications list */}
      <div className="space-y-2">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass-card p-4 flex gap-3">
              <Skeleton className="w-8 h-8 rounded-full shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
        ) : notifications.length === 0 ? (
          <div className="glass-card py-20 text-center">
            <Bell size={40} className="text-lexora-gold/20 mx-auto mb-3" />
            <p className="text-lexora-slate">No notifications yet</p>
          </div>
        ) : (
          notifications.map(n => (
            <div
              key={n.id}
              onClick={() => !n.is_read && markRead(n.id)}
              className={cn(
                'glass-card p-4 flex items-start gap-4 transition-all duration-200 cursor-pointer',
                !n.is_read && 'border-lexora-gold/20 bg-lexora-gold/2'
              )}
            >
              <div className={cn('w-2.5 h-2.5 rounded-full mt-1.5 shrink-0', n.is_read ? 'bg-white/10' : 'bg-lexora-gold')} />
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={cn('text-sm font-medium', n.is_read ? 'text-lexora-slate' : 'text-white')}>{n.title}</p>
                    <p className="text-lexora-slate text-xs mt-0.5">{n.message}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-lexora-slate/60">{formatRelativeTime(n.created_at)}</span>
                    <Badge color="slate" size="sm" className={TYPE_COLOR[n.type]}>{n.type}</Badge>
                    <button
                      onClick={e => { e.stopPropagation(); deleteNotification(n.id) }}
                      className="p-1 rounded text-lexora-slate hover:text-red-400 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
