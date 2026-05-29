import { useEffect, useState, useCallback } from 'react'
import { Plus, Edit2, Trash2, Eye, EyeOff, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { magazinesService, logsService } from '@/services'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Magazine } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

type FormState = { title: string; issue_number: number; description: string; published_date: string; is_published: boolean }
const EMPTY: FormState = { title: '', issue_number: 1, description: '', published_date: new Date().toISOString().split('T')[0], is_published: false }

export default function AdminMagazinesPage() {
  const { profile } = useAuth()
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Magazine | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY)
  const [coverFile, setCoverFile] = useState<File | null>(null)
  const [pdfFile, setPdfFile] = useState<File | null>(null)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await magazinesService.getAll()
    setMagazines(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEditing(null); setForm(EMPTY); setCoverFile(null); setPdfFile(null); setFormOpen(true) }
  const openEdit = (m: Magazine) => {
    setEditing(m)
    setForm({ title: m.title, issue_number: m.issue_number, description: m.description ?? '', published_date: m.published_date.split('T')[0], is_published: m.is_published })
    setCoverFile(null); setPdfFile(null); setFormOpen(true)
  }

  const uploadFile = async (file: File, bucket: string, path: string) => {
    const { data, error } = await supabase.storage.from(bucket).upload(path, file, { upsert: true })
    if (error) return null
    const { data: { publicUrl } } = supabase.storage.from(bucket).getPublicUrl(data.path)
    return publicUrl
  }

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Title is required'); return }
    setSaving(true)
    try {
      let coverUrl = editing?.cover_image_url ?? null
      let pdfUrl = editing?.pdf_url ?? null

      if (coverFile) {
        const path = `covers/${Date.now()}-${coverFile.name}`
        coverUrl = await uploadFile(coverFile, 'magazine-covers', path)
      }
      if (pdfFile) {
        const path = `pdfs/${Date.now()}-${pdfFile.name}`
        pdfUrl = await uploadFile(pdfFile, 'magazine-pdfs', path)
      }

      const payload = { ...form, cover_image_url: coverUrl, pdf_url: pdfUrl, created_by: profile!.id }
      if (editing) {
        const { error } = await magazinesService.update(editing.id, payload)
        if (!error) { await logsService.log({ user_id: profile!.id, action: 'updated magazine', entity_type: 'magazine', entity_id: editing.id }); toast.success('Updated') }
        else toast.error('Failed to update')
      } else {
        const { error } = await magazinesService.create(payload)
        if (!error) { await logsService.log({ user_id: profile!.id, action: 'created magazine', entity_type: 'magazine' }); toast.success('Created') }
        else toast.error('Failed to create')
      }
    } catch {
      toast.error('An error occurred')
    }
    setSaving(false)
    setFormOpen(false)
    load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const { error } = await magazinesService.delete(deleteTarget)
    if (!error) { toast.success('Deleted'); load() }
    else toast.error('Failed to delete')
    setDeleting(false)
    setDeleteTarget(null)
  }

  const togglePublish = async (m: Magazine) => {
    await magazinesService.update(m.id, { is_published: !m.is_published })
    toast.success(m.is_published ? 'Unpublished' : 'Published')
    load()
  }

  const set = (k: keyof FormState, v: string | number | boolean) => setForm((p) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Magazines</h1>
          <p className="text-lexora-slate text-sm mt-1">Manage magazine issues and uploads</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate} id="create-magazine-btn">New Issue</Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="glass-card p-4 space-y-3"><Skeleton className="aspect-[3/4] w-full rounded-lg" /></div>)
          : magazines.length === 0
            ? <div className="col-span-4 py-16 text-center text-lexora-slate glass-card">No magazines yet.</div>
            : magazines.map((m) => (
              <div key={m.id} className="glass-card overflow-hidden p-0">
                <div className="aspect-[3/4] bg-gradient-navy relative flex items-center justify-center">
                  {m.cover_image_url
                    ? <img src={m.cover_image_url} alt={m.title} className="w-full h-full object-cover" />
                    : <div className="text-center"><BookOpen size={40} className="text-lexora-gold/30 mx-auto mb-2" /><p className="text-lexora-gold text-xs">Issue #{m.issue_number}</p></div>
                  }
                  <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-black/80 to-transparent" />
                  <div className="absolute bottom-3 left-3 right-3">
                    <p className="text-white text-sm font-semibold leading-tight">{m.title}</p>
                    <p className="text-white/60 text-xs mt-0.5">{formatDate(m.published_date, { month: 'short', year: 'numeric' })}</p>
                  </div>
                </div>
                <div className="p-3 flex items-center justify-between">
                  <Badge color={m.is_published ? 'green' : 'slate'} dot size="sm">{m.is_published ? 'Published' : 'Draft'}</Badge>
                  <div className="flex gap-1">
                    <button onClick={() => togglePublish(m)} className="p-1.5 rounded text-lexora-slate hover:text-lexora-gold transition-all" title="Toggle publish">
                      {m.is_published ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                    <button onClick={() => openEdit(m)} className="p-1.5 rounded text-lexora-slate hover:text-blue-400 transition-all"><Edit2 size={14} /></button>
                    <button onClick={() => setDeleteTarget(m.id)} className="p-1.5 rounded text-lexora-slate hover:text-red-400 transition-all"><Trash2 size={14} /></button>
                  </div>
                </div>
              </div>
            ))
        }
      </div>

      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Magazine' : 'New Magazine Issue'} size="lg">
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Magazine Title" value={form.title} onChange={(e) => set('title', e.target.value)} required />
            <Input label="Issue Number" type="number" min={1} value={String(form.issue_number)} onChange={(e) => set('issue_number', parseInt(e.target.value))} required />
          </div>
          <Input label="Publication Date" type="date" value={form.published_date} onChange={(e) => set('published_date', e.target.value)} />
          <Textarea label="Description (optional)" value={form.description} onChange={(e) => set('description', e.target.value)} rows={3} />

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-lexora-slate block mb-1.5">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverFile(e.target.files?.[0] ?? null)}
                className="input-base text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-lexora-gold/10 file:text-lexora-gold file:text-xs hover:file:bg-lexora-gold/20"
              />
              {editing?.cover_image_url && !coverFile && (
                <p className="text-xs text-lexora-slate mt-1">Current: cover uploaded ✓</p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium text-lexora-slate block mb-1.5">PDF File</label>
              <input
                type="file"
                accept=".pdf"
                onChange={(e) => setPdfFile(e.target.files?.[0] ?? null)}
                className="input-base text-xs file:mr-3 file:py-1 file:px-3 file:rounded-md file:border-0 file:bg-lexora-gold/10 file:text-lexora-gold file:text-xs hover:file:bg-lexora-gold/20"
              />
              {editing?.pdf_url && !pdfFile && (
                <p className="text-xs text-lexora-slate mt-1">Current: PDF uploaded ✓</p>
              )}
            </div>
          </div>

          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`relative w-10 h-5 rounded-full transition-colors ${form.is_published ? 'bg-lexora-gold' : 'bg-white/20'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.is_published ? 'left-5' : 'left-0.5'}`} />
              <input type="checkbox" className="sr-only" checked={form.is_published} onChange={(e) => set('is_published', e.target.checked)} />
            </div>
            <span className="text-sm text-lexora-slate">Publish immediately</span>
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Create Issue'}</Button>
          </div>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Magazine" message="This will permanently delete this magazine issue." loading={deleting} />
    </div>
  )
}
