import { useEffect, useState, useCallback } from 'react'
import { Save, RefreshCw } from 'lucide-react'
import { Card, CardHeader, CardTitle } from '@/components/ui/Card'
import { Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { siteContentService } from '@/services'
import { useAuth } from '@/contexts/AuthContext'
import toast from 'react-hot-toast'

interface ContentField {
  key: string
  label: string
  description: string
  multiline?: boolean
}

const CONTENT_FIELDS: ContentField[] = [
  { key: 'hero_title', label: 'Hero Title', description: 'Main headline on the homepage' },
  { key: 'hero_subtitle', label: 'Hero Subtitle', description: 'Subtitle beneath the main headline', multiline: true },
  { key: 'about_mission', label: 'Mission Statement', description: 'About page mission text', multiline: true },
  { key: 'footer_tagline', label: 'Footer Tagline', description: 'Tagline displayed in the footer' },
  { key: 'contact_email', label: 'Contact Email', description: 'Public contact email address' },
  { key: 'contact_phone_1', label: 'Contact Phone 1', description: 'First contact phone number' },
  { key: 'contact_phone_2', label: 'Contact Phone 2', description: 'Second contact phone number' },
  { key: 'linkedin_url', label: 'LinkedIn URL', description: 'LinkedIn company page URL' },
  { key: 'instagram_url', label: 'Instagram URL', description: 'Instagram profile URL' },
]

export default function AdminContentPage() {
  const { profile } = useAuth()
  const [content, setContent] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<string | null>(null)
  const [edited, setEdited] = useState<Record<string, boolean>>({})

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await siteContentService.getAll()
    if (data) {
      const map: Record<string, string> = {}
      data.forEach(item => { map[item.key] = item.value })
      setContent(map)
    }
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const handleChange = (key: string, value: string) => {
    setContent(prev => ({ ...prev, [key]: value }))
    setEdited(prev => ({ ...prev, [key]: true }))
  }

  const handleSave = async (key: string) => {
    if (!profile) return
    setSaving(key)
    const { error } = await siteContentService.upsert(key, content[key] ?? '', profile.id)
    if (!error) {
      toast.success('Content saved!')
      setEdited(prev => ({ ...prev, [key]: false }))
    } else {
      toast.error('Failed to save')
    }
    setSaving(null)
  }

  const saveAll = async () => {
    if (!profile) return
    const editedKeys = Object.keys(edited).filter(k => edited[k])
    if (editedKeys.length === 0) { toast.success('Nothing to save'); return }
    setSaving('all')
    await Promise.all(editedKeys.map(key => siteContentService.upsert(key, content[key] ?? '', profile.id)))
    setEdited({})
    setSaving(null)
    toast.success(`Saved ${editedKeys.length} fields`)
  }

  const hasEdits = Object.values(edited).some(Boolean)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Site Content</h1>
          <p className="text-lexora-slate text-sm mt-1">Edit wired content sections across the website</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<RefreshCw size={14} />} onClick={load}>
            Reload
          </Button>
          {hasEdits && (
            <Button variant="primary" size="sm" icon={<Save size={14} />} onClick={saveAll} loading={saving === 'all'}>
              Save All Changes
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4">
        {loading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="glass-card p-5 space-y-3">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-3 w-64" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))
        ) : (
          CONTENT_FIELDS.map(({ key, label, description, multiline }) => (
            <Card key={key} glass className="space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3 className="text-white font-medium text-sm">{label}</h3>
                  <p className="text-lexora-slate text-xs mt-0.5">{description}</p>
                </div>
                {edited[key] && (
                  <Button
                    variant="primary"
                    size="xs"
                    icon={<Save size={12} />}
                    onClick={() => handleSave(key)}
                    loading={saving === key}
                    className="shrink-0"
                  >
                    Save
                  </Button>
                )}
              </div>
              {multiline ? (
                <Textarea
                  value={content[key] ?? ''}
                  onChange={e => handleChange(key, e.target.value)}
                  rows={3}
                  placeholder={`Enter ${label.toLowerCase()}...`}
                />
              ) : (
                <input
                  type="text"
                  value={content[key] ?? ''}
                  onChange={e => handleChange(key, e.target.value)}
                  placeholder={`Enter ${label.toLowerCase()}...`}
                  className="input-base"
                />
              )}
              {edited[key] && (
                <p className="text-xs text-amber-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 inline-block" />
                  Unsaved changes
                </p>
              )}
            </Card>
          ))
        )}
      </div>
    </div>
  )
}
