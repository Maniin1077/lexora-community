import { useEffect, useState, useCallback } from 'react'
import { Shield, AlertTriangle } from 'lucide-react'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Select } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import { ConfirmModal } from '@/components/ui/Modal'
import { membersService, logsService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import { isPermanentOwner, isOwner } from '@/lib/permissions'
import { formatRole } from '@/utils'
import type { Profile, UserRole } from '@/types'
import toast from 'react-hot-toast'

const ROLE_OPTIONS: { value: UserRole; label: string }[] = [
  { value: 'user', label: 'User' },
  { value: 'admin', label: 'Admin' },
  { value: 'owner', label: 'Owner' },
]

export default function AdminRolesPage() {
  const { profile: currentUser } = useAuth()
  const [members, setMembers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)
  const [pendingChange, setPendingChange] = useState<{ id: string; newRole: UserRole; name: string } | null>(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await membersService.getAll()
    // Filter out permanent owner from display
    setMembers((data ?? []).filter((m) => m.role !== 'permanent_owner'))
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleRoleChange = (m: Profile, newRole: UserRole) => {
    if (m.role === 'permanent_owner') { toast.error('Cannot change permanent owner role'); return }
    if (m.id === currentUser?.id && newRole !== m.role) {
      toast.error('You cannot change your own role')
      return
    }
    setPendingChange({ id: m.id, newRole, name: m.full_name })
  }

  const confirmChange = async () => {
    if (!pendingChange) return
    setSaving(true)

    // Check owner count limit
    if (pendingChange.newRole === 'owner') {
      const ownerCount = members.filter((m) => isOwner(m.role) && m.id !== pendingChange.id).length
      if (ownerCount >= 4) {
        toast.error('Maximum 4 owners allowed')
        setSaving(false)
        setPendingChange(null)
        return
      }
    }

    if (pendingChange.newRole === 'admin') {
      const adminCount = members.filter((m) => m.role === 'admin' && m.id !== pendingChange.id).length
      if (adminCount >= 4) {
        toast.error('Maximum 4 admins allowed')
        setSaving(false)
        setPendingChange(null)
        return
      }
    }

    const { error } = await membersService.updateRole(pendingChange.id, pendingChange.newRole)
    if (!error) {
      await logsService.log({
        user_id: currentUser!.id,
        action: `changed role to ${pendingChange.newRole}`,
        entity_type: 'member',
        entity_id: pendingChange.id,
      })
      toast.success(`${pendingChange.name}'s role changed to ${formatRole(pendingChange.newRole)}`)
      load()
    } else {
      toast.error('Failed to update role')
    }
    setSaving(false)
    setPendingChange(null)
  }

  const ownerCount = members.filter((m) => isOwner(m.role)).length
  const adminCount = members.filter((m) => m.role === 'admin').length

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Role Management</h1>
        <p className="text-lexora-slate text-sm mt-1">Manage user roles and permissions</p>
      </div>

      {/* Limits indicator */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="glass-card p-4 flex items-center gap-3">
          <Shield size={20} className="text-lexora-gold" />
          <div>
            <p className="text-white text-sm font-medium">Owners: {ownerCount} / 4</p>
            <p className="text-lexora-slate text-xs">Maximum 4 owners allowed</p>
          </div>
        </div>
        <div className="glass-card p-4 flex items-center gap-3">
          <Shield size={20} className="text-blue-400" />
          <div>
            <p className="text-white text-sm font-medium">Admins: {adminCount} / 4</p>
            <p className="text-lexora-slate text-xs">Maximum 4 admins allowed</p>
          </div>
        </div>
      </div>

      {/* Warning */}
      <div className="flex items-start gap-3 p-4 rounded-lg bg-amber-500/5 border border-amber-500/20">
        <AlertTriangle size={18} className="text-amber-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-amber-400 text-sm font-medium">Handle with care</p>
          <p className="text-amber-400/70 text-xs mt-0.5">Role changes take effect immediately. You cannot change your own role or the permanent owner.</p>
        </div>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-14 w-full" />)}</div>
        ) : (
          <table className="w-full">
            <thead className="border-b border-white/5">
              <tr>
                {['Member', 'Current Role', 'Change Role'].map((h) => (
                  <th key={h} className="text-left text-xs text-lexora-slate font-medium px-5 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const isSelf = m.id === currentUser?.id
                return (
                  <tr key={m.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar src={m.avatar_url} name={m.full_name} size="sm" />
                        <div>
                          <p className="text-white text-sm font-medium">{m.full_name} {isSelf && <span className="text-xs text-lexora-slate">(you)</span>}</p>
                          <p className="text-lexora-slate text-xs">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <Badge variant="role" role={m.role} />
                    </td>
                    <td className="px-5 py-3">
                      {isSelf ? (
                        <span className="text-xs text-lexora-slate italic">Cannot change own role</span>
                      ) : (
                        <Select
                          value={m.role}
                          onChange={(e) => handleRoleChange(m, e.target.value as UserRole)}
                          options={ROLE_OPTIONS}
                          className="w-32 text-xs py-1"
                        />
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmModal
        open={!!pendingChange}
        onClose={() => setPendingChange(null)}
        onConfirm={confirmChange}
        title="Confirm Role Change"
        message={`Change ${pendingChange?.name}'s role to "${pendingChange?.newRole ? formatRole(pendingChange.newRole) : ''}"? This takes effect immediately.`}
        confirmLabel="Yes, Change Role"
        variant="primary"
        loading={saving}
      />
    </div>
  )
}
