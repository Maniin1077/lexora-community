import { useEffect, useState, useCallback } from 'react'
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Modal, ConfirmModal } from '@/components/ui/Modal'
import { Input, Textarea, Select } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { internshipsService, logsService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import type { Internship } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

type FormState = Omit<Internship, 'id' | 'created_at' | 'updated_at'>

const EMPTY_FORM: FormState = {
  title: '', organization: '', description: '', roles_and_responsibilities: '',
  perks_and_benefits: '', eligibility_criteria: '', selection_process: '',
  important_info: '', location: 'Remote', type: 'remote', duration: '',
  deadline: '', apply_url: '', is_active: true, created_by: '',
}

export default function AdminInternshipsPage() {
  const { profile } = useAuth()
  const [internships, setInternships] = useState<Internship[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<Internship | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>({ ...EMPTY_FORM, created_by: profile?.id ?? '' })
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await internshipsService.getAll()
    setInternships(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, created_by: profile?.id ?? '' })
    setFormOpen(true)
  }

  const openEdit = (i: Internship) => {
    setEditing(i)
    setForm({
      title: i.title, organization: i.organization, description: i.description,
      roles_and_responsibilities: i.roles_and_responsibilities ?? '',
      perks_and_benefits: i.perks_and_benefits ?? '',
      eligibility_criteria: i.eligibility_criteria ?? '',
      selection_process: i.selection_process ?? '',
      important_info: i.important_info ?? '',
      location: i.location, type: i.type, duration: i.duration ?? '',
      deadline: i.deadline ?? '', apply_url: i.apply_url ?? '',
      is_active: i.is_active, created_by: i.created_by,
    })
    setFormOpen(true)
  }

  const handleSave = async () => {
    if (!form.title.trim() || !form.organization.trim() || !form.description.trim()) {
      toast.error('Title, organization, and description are required')
      return
    }
    setSaving(true)
    if (editing) {
      const { error } = await internshipsService.update(editing.id, form)
      if (!error) { await logsService.log({ user_id: profile!.id, action: 'updated internship', entity_type: 'internship', entity_id: editing.id }); toast.success('Updated') }
      else toast.error('Failed to update')
    } else {
      const { error } = await internshipsService.create(form)
      if (!error) { await logsService.log({ user_id: profile!.id, action: 'created internship', entity_type: 'internship' }); toast.success('Created') }
      else toast.error('Failed to create')
    }
    setSaving(false)
    setFormOpen(false)
    load()
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    const { error } = await internshipsService.delete(deleteTarget)
    if (!error) { await logsService.log({ user_id: profile!.id, action: 'deleted internship', entity_type: 'internship', entity_id: deleteTarget }); toast.success('Deleted'); load() }
    else toast.error('Failed to delete')
    setDeleting(false)
    setDeleteTarget(null)
  }

  const toggleActive = async (i: Internship) => {
    await internshipsService.update(i.id, { is_active: !i.is_active })
    toast.success(i.is_active ? 'Deactivated' : 'Activated')
    load()
  }

  const set = (k: keyof FormState, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }))

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Internships</h1>
          <p className="text-lexora-slate text-sm mt-1">Manage internship listings</p>
        </div>
        <Button variant="primary" icon={<Plus size={16} />} onClick={openCreate} id="create-internship-btn">New Internship</Button>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : internships.length === 0 ? (
          <div className="py-16 text-center text-lexora-slate">No internships yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  <th className="text-left text-xs text-lexora-slate font-medium px-5 py-3">Title / Org</th>
                  <th className="text-left text-xs text-lexora-slate font-medium px-5 py-3 hidden lg:table-cell">Type</th>
                  <th className="text-left text-xs text-lexora-slate font-medium px-5 py-3 hidden md:table-cell">Deadline</th>
                  <th className="text-left text-xs text-lexora-slate font-medium px-5 py-3">Status</th>
                  <th className="text-right text-xs text-lexora-slate font-medium px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {internships.map((i) => (
                  <tr key={i.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">{i.title}</p>
                      <p className="text-lexora-gold text-xs">{i.organization}</p>
                    </td>
                    <td className="px-5 py-4 hidden lg:table-cell">
                      <Badge color={i.type === 'remote' ? 'green' : i.type === 'hybrid' ? 'blue' : 'slate'} size="sm">{i.type}</Badge>
                    </td>
                    <td className="px-5 py-4 hidden md:table-cell">
                      <span className="text-lexora-slate text-xs">{i.deadline ? formatDate(i.deadline, { month: 'short', day: 'numeric' }) : '—'}</span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge color={i.is_active ? 'green' : 'red'} dot>{i.is_active ? 'Active' : 'Inactive'}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button onClick={() => toggleActive(i)} className="p-1.5 rounded-lg text-lexora-slate hover:text-lexora-gold hover:bg-lexora-gold/5 transition-all" title="Toggle active">
                          {i.is_active ? <ToggleRight size={15} /> : <ToggleLeft size={15} />}
                        </button>
                        <button onClick={() => openEdit(i)} className="p-1.5 rounded-lg text-lexora-slate hover:text-blue-400 hover:bg-blue-400/5 transition-all"><Edit2 size={15} /></button>
                        <button onClick={() => setDeleteTarget(i.id)} className="p-1.5 rounded-lg text-lexora-slate hover:text-red-400 hover:bg-red-400/5 transition-all"><Trash2 size={15} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form modal */}
      <Modal open={formOpen} onClose={() => setFormOpen(false)} title={editing ? 'Edit Internship' : 'New Internship'} size="xl">
        <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Title" value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Research Intern" required />
            <Input label="Organization" value={form.organization} onChange={(e) => set('organization', e.target.value)} placeholder="Lexora Community" required />
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            <Select label="Type" value={form.type} onChange={(e) => set('type', e.target.value as Internship['type'])} options={[{ value: 'remote', label: 'Remote' }, { value: 'onsite', label: 'On-site' }, { value: 'hybrid', label: 'Hybrid' }]} />
            <Input label="Location" value={form.location ?? undefined} onChange={(e) => set('location', e.target.value)} placeholder="Remote / City" />
            <Input label="Duration" value={form.duration ?? ''} onChange={(e) => set('duration', e.target.value)} placeholder="4 weeks" />
          </div>
          <Input label="Application Deadline" type="date" value={form.deadline ?? undefined} onChange={(e) => set('deadline', e.target.value)} />
          <Input label="External Apply URL (optional)" value={form.apply_url ?? ''} onChange={(e) => set('apply_url', e.target.value)} placeholder="https://forms.gle/..." />
          <Textarea label="Description" value={form.description} onChange={(e) => set('description', e.target.value)} rows={4} required />
          <Textarea label="Roles & Responsibilities" value={form.roles_and_responsibilities ?? ''} onChange={(e) => set('roles_and_responsibilities', e.target.value)} rows={4} />
          <Textarea label="Perks & Benefits" value={form.perks_and_benefits ?? ''} onChange={(e) => set('perks_and_benefits', e.target.value)} rows={3} />
          <Textarea label="Eligibility Criteria" value={form.eligibility_criteria ?? ''} onChange={(e) => set('eligibility_criteria', e.target.value)} rows={3} />
          <Textarea label="Selection Process" value={form.selection_process ?? ''} onChange={(e) => set('selection_process', e.target.value)} rows={3} />
          <Textarea label="Important Information" value={form.important_info ?? ''} onChange={(e) => set('important_info', e.target.value)} rows={2} />
          <label className="flex items-center gap-3 cursor-pointer">
            <div className={`relative w-10 h-5 rounded-full transition-colors ${form.is_active ? 'bg-lexora-gold' : 'bg-white/20'}`}>
              <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all ${form.is_active ? 'left-5' : 'left-0.5'}`} />
              <input type="checkbox" className="sr-only" checked={form.is_active} onChange={(e) => set('is_active', e.target.checked)} />
            </div>
            <span className="text-sm text-lexora-slate">Active (visible on site)</span>
          </label>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-white/5 mt-4">
          <Button variant="ghost" onClick={() => setFormOpen(false)}>Cancel</Button>
          <Button variant="primary" onClick={handleSave} loading={saving}>{editing ? 'Save Changes' : 'Create'}</Button>
        </div>
      </Modal>

      <ConfirmModal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={handleDelete} title="Delete Internship" message="This will permanently remove the internship and all its applications." loading={deleting} />
    </div>
  )
}
