import { useEffect, useState, useCallback } from 'react'
import { Edit2, Star, StarOff, Users } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Skeleton } from '@/components/ui/Skeleton'
import { membersService, logsService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import type { Profile } from '@/types'
import toast from 'react-hot-toast'

export default function AdminMembersPage() {
  const { profile: currentUser } = useAuth()
  const [members, setMembers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Profile | null>(null)
  const [form, setForm] = useState({ full_name: '', member_title: '', bio: '', linkedin_url: '', college: '', is_founding_member: false, is_core_member: false, is_featured: false })
  const [saving, setSaving] = useState(false)
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await membersService.getAll()
    setMembers(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openEdit = (m: Profile) => {
    setEditing(m)
    setForm({
      full_name: m.full_name, member_title: m.member_title ?? '',
      bio: m.bio ?? '', linkedin_url: m.linkedin_url ?? '',
      college: m.college ?? '', is_founding_member: m.is_founding_member,
      is_core_member: m.is_core_member, is_featured: m.is_featured,
    })
  }

  const handleSave = async () => {
    if (!editing) return
    setSaving(true)
    const { error } = await membersService.updateProfile(editing.id, form)
    if (!error) {
      await logsService.log({ user_id: currentUser!.id, action: 'updated member profile', entity_type: 'member', entity_id: editing.id })
      toast.success('Member updated')
      load()
      setEditing(null)
    } else {
      toast.error('Failed to update member')
    }
    setSaving(false)
  }

  const toggleFeatured = async (m: Profile) => {
    await membersService.updateProfile(m.id, { is_featured: !m.is_featured })
    toast.success(m.is_featured ? 'Removed from featured' : 'Added to featured')
    load()
  }

  const filtered = members.filter((m) =>
    m.full_name.toLowerCase().includes(search.toLowerCase()) ||
    m.email.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Members</h1>
          <p className="text-lexora-slate text-sm mt-1">{members.length} registered members</p>
        </div>
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input-base w-64"
          id="member-search"
        />
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-lexora-slate">
            <Users size={40} className="mx-auto mb-3 text-lexora-gold/30" />
            {search ? 'No members match your search.' : 'No members yet.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  {['Member', 'Role', 'Tags', 'Featured', 'Actions'].map((h) => (
                    <th key={h} className="text-left text-xs text-lexora-slate font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((m) => (
                  <tr key={m.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={m.avatar_url} name={m.full_name} size="sm" />
                        <div>
                          <p className="text-white text-sm font-medium">{m.full_name}</p>
                          <p className="text-lexora-slate text-xs">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="role" role={m.role} size="sm" />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {m.is_founding_member && <Badge color="gold" size="sm">Founder</Badge>}
                        {m.is_core_member && <Badge color="blue" size="sm">Core</Badge>}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => toggleFeatured(m)} className="p-1.5 rounded text-lexora-slate hover:text-lexora-gold transition-all" title="Toggle featured">
                        {m.is_featured ? <Star size={15} className="fill-lexora-gold text-lexora-gold" /> : <StarOff size={15} />}
                      </button>
                    </td>
                    <td className="px-5 py-3">
                      <button onClick={() => openEdit(m)} className="p-1.5 rounded text-lexora-slate hover:text-blue-400 hover:bg-blue-400/5 transition-all">
                        <Edit2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title="Edit Member Profile" size="lg">
        <div className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="Full Name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <Input label="Title / Role Label" value={form.member_title} onChange={(e) => setForm({ ...form, member_title: e.target.value })} placeholder="e.g. Research Intern" />
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Input label="College" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
            <Input label="LinkedIn URL" value={form.linkedin_url} onChange={(e) => setForm({ ...form, linkedin_url: e.target.value })} placeholder="https://linkedin.com/in/..." />
          </div>
          <Textarea label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={3} />
          <div className="flex flex-wrap gap-6">
            {[
              { key: 'is_founding_member', label: 'Founding Member' },
              { key: 'is_core_member', label: 'Core Member' },
              { key: 'is_featured', label: 'Featured on Homepage' },
            ].map(({ key, label }) => (
              <label key={key} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form[key as keyof typeof form] as boolean}
                  onChange={(e) => setForm({ ...form, [key]: e.target.checked })}
                  className="w-4 h-4 accent-lexora-gold"
                />
                <span className="text-sm text-lexora-slate">{label}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave} loading={saving}>Save Changes</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
