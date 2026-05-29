import { useEffect, useState, useCallback } from 'react'
import { applicationsService } from '@/services'
import { Badge } from '@/components/ui/Badge'
import { Select } from '@/components/ui/Input'
import { Skeleton } from '@/components/ui/Skeleton'
import type { InternshipApplication } from '@/types'
import { formatDate } from '@/utils'
import toast from 'react-hot-toast'

const STATUS_OPTIONS = [
  { value: 'pending', label: 'Pending' },
  { value: 'shortlisted', label: 'Shortlisted' },
  { value: 'accepted', label: 'Accepted' },
  { value: 'rejected', label: 'Rejected' },
]

const STATUS_COLOR: Record<InternshipApplication['status'], 'slate' | 'blue' | 'green' | 'red'> = {
  pending: 'slate', shortlisted: 'blue', accepted: 'green', rejected: 'red',
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<InternshipApplication[]>([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await applicationsService.getAll()
    setApplications(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleStatusChange = async (id: string, status: InternshipApplication['status']) => {
    const { error } = await applicationsService.updateStatus(id, status)
    if (!error) { toast.success(`Status updated to ${status}`); load() }
    else toast.error('Failed to update status')
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Applications</h1>
        <p className="text-lexora-slate text-sm mt-1">Review and manage internship applications ({applications.length})</p>
      </div>

      <div className="glass-card p-0 overflow-hidden">
        {loading ? (
          <div className="p-6 space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}</div>
        ) : applications.length === 0 ? (
          <div className="py-16 text-center text-lexora-slate">No applications yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-white/5">
                <tr>
                  {['Applicant', 'Internship', 'College / Course', 'Applied', 'Status', 'Update'].map((h) => (
                    <th key={h} className="text-left text-xs text-lexora-slate font-medium px-5 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app.id} className="border-b border-white/5 hover:bg-white/2 transition-colors">
                    <td className="px-5 py-4">
                      <p className="text-white text-sm font-medium">{app.applicant_name}</p>
                      <p className="text-lexora-slate text-xs">{app.applicant_email}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-white text-xs">{app.internship?.title ?? 'Unknown'}</p>
                      <p className="text-lexora-gold text-xs">{app.internship?.organization ?? ''}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-lexora-slate text-xs">{app.college}</p>
                      <p className="text-lexora-slate text-xs">{app.course} · {app.year}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className="text-lexora-slate text-xs">{formatDate(app.created_at, { month: 'short', day: 'numeric' })}</span>
                    </td>
                    <td className="px-5 py-4">
                      <Badge color={STATUS_COLOR[app.status]} dot>{app.status}</Badge>
                    </td>
                    <td className="px-5 py-4">
                      <Select
                        value={app.status}
                        onChange={(e) => handleStatusChange(app.id, e.target.value as InternshipApplication['status'])}
                        options={STATUS_OPTIONS}
                        className="text-xs py-1"
                      />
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
