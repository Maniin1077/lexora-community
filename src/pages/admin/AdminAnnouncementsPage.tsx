import { useEffect, useState, useCallback } from 'react'
import { Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { announcementsService, logsService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import type { Announcement } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

interface FormState { title: string; content: string; is_published: boolean }
const EMPTY_FORM: FormState = { title: '', content: '', is_published: false }

export default function AdminAnnouncementsPage() {
  const { profile } = useAuth()
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Announcement | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await announcementsService.getAll()
    setAnnouncements(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm(EMPTY_FORM); setFormOpen(true) }
  const openEdit = (a: Announcement) => { setEditing(a); setForm({ title: a.title, content: a.content, is_published: a.is_published }); setFormOpen(true) }

  const handleSave = async () => {
    if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content are required'); return }
    setSaving(true)
    if (editing) {
      const { error } = await announcementsService.update(editing.id, form)
      if (!error) {
        await logsService.log({ user_id: profile!.id, action: 'updated announcement', entity_type: 'announcement', entity_id: editing.id })
        toast.success('Announcement updated')
      } else { toast.error('Failed to update') }
    } else {
      const { error } = await announcementsService.create({ ...form, created_by: profile!.id })
      if (!error) {
        await logsService.log({ user_id: profile!.id, action: 'created announcement', entity_type: 'announcement' })
        toast.success('Announcement created')
      } else { toast.error('Failed to create') }
    }
    setSaving(false)
    setFormOpen(false)
    load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const { error } = await announcementsService.delete(deleteTarget)
    if (!error) {
      await logsService.log({ user_id: profile!.id, action: 'deleted announcement', entity_type: 'announcement', entity_id: deleteTarget })
      toast.success('Announcement deleted')
      load()
    } else { toast.error('Failed to delete') }
    setDeleting(false)
    setDeleteTarget(null)
  }

  const togglePublish = async (a: Announcement) => {
    const { error } = await announcementsService.update(a.id, { is_published: !a.is_published })
    if (!error) { toast.success(a.is_published ? 'Unpublished' : 'Published'); load() }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Announcements</h1>
          <p className="text-lexora-slate text-sm mt-1">Manage community announcements</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate} id="create-announcement-btn">
          New Announcement
        </Button>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}
          </div>
        ) : announcements.length === 0 ? (
          <div className="py-16 text-center text-lexora-slate">No announcements yet. Create one!</div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-white/5">
              <tr>
                <th className="text-left text-xs text-lexora-slate font-medium px-6 py-3">Title</th>
                <th className="text-left text-xs text-lexora-slate font-medium px-6 py-3 hidden md:table-cell">Date</th>
                <th className="text-left text-xs text-lexora-slate font-medium px-6 py-3">Status</th>
                <th className="text-right text-xs text-lexora-slate font-medium px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {announcements.map((a) => (
                <tr key={a.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-white text-sm font-medium truncate max-w-xs">{a.title}</p>
                    <p className="text-lexora-slate text-xs mt-0.5 truncate max-w-xs">{a.content.slice(0, 80)}…</p>
                  </td>
                  <td className="px-6 py-4 hidden md:table-cell">
                    <span className="text-lexora-slate text-xs">{formatDate(a.created_at, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </td>
                  <td className="px-6 py-4">
                    <Badge color={a.is_published ? 'green' : 'slate'} dot>{a.is_published ? 'Published' : 'Draft'}</Badge>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => togglePublish(a)} className="p-1.5 rounded-lg text-lexora-slate hover:text-lexora-gold hover:bg-lexora-gold/5 transition-all" title={a.is_published ? 'Unpublish' : 'Publish'}>
                        {a.is_published ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                      <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg text-lexora-slate hover:text-blue-400 hover:bg-blue-400/5 transition-all">
                        <Edit2 size={15} />
                      </button>
                      <button onClick={() => setDeleteTarget(a.id)} className="p-1.5 rounded-lg text-lexora-slate hover:text-red-400 hover:bg-red-400/5 transition-all">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create/Edit modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Announcement' : 'New Announcement'} size="lg">
        <div className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Announcement title" required />
          <Textarea label="Content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write the full announcement content..." rows={8} required />
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`relative w-10 h-5 rounded-full transition-colors ${form.is_published ? 'bg-lexora-gold' : 'bg-white/20'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.is_published ? 'left-5' : 'left-0.5'}`} />
              <input type="checkbox" className="sr-only" checked={form.is_published} onChange={(e) => setForm({ ...form, is_published: e.target.checked })} />
            </div>
            <span className="text-sm text-lexora-slate">Publish immediately</span>
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>
              {editing ? 'Save Changes' : 'Create'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete confirm */}
      <ConfirmModal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Announcement"
        message="Are you sure you want to delete this announcement? This action cannot be undone."
        loading={deleting}
      />
    </div>
  )
}
