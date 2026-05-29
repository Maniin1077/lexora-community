import { useState } from 'react'
import { motion } from 'framer-motion'
import { User, Mail, Briefcase, GraduationCap, ExternalLink, Save } from 'lucide-react'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { useAuth } from '@/contexts/AuthContext'
import { membersService } from '@/services'
import toast from 'react-hot-toast'

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.45, delay: i * 0.07 } }),
}

export default function DashboardPage() {
  const { profile, refreshProfile } = useAuth()
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    full_name: profile?.full_name ?? '',
    bio: profile?.bio ?? '',
    college: profile?.college ?? '',
    course: profile?.course ?? '',
    year_of_study: profile?.year_of_study ?? '',
    linkedin_url: profile?.linkedin_url ?? '',
  })

  if (!profile) return null

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
  }

  const handleSave = async () => {
    setSaving(true)
    const { error } = await membersService.updateProfile(profile.id, form)
    setSaving(false)
    if (error) {
      toast.error('Failed to save changes')
    } else {
      await refreshProfile()
      toast.success('Profile updated!')
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg py-12 px-4">
      <div className="section-container max-w-4xl">
        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="flex items-center gap-6 mb-10">
          <Avatar src={profile.avatar_url} name={profile.full_name} size="2xl" ring />
          <div>
            <h1 className="font-display text-2xl font-bold text-white">{profile.full_name}</h1>
            <p className="text-lexora-slate text-sm mt-1">{profile.email}</p>
            <div className="flex gap-2 mt-3">
              <Badge variant="role" role={profile.role} />
              {profile.is_founding_member && <Badge color="gold" size="sm">Founding Member</Badge>}
              {profile.is_core_member && <Badge color="blue" size="sm">Core Member</Badge>}
            </div>
          </div>
        </motion.div>

        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={1} className="glass-card p-8">
          <h2 className="text-white font-semibold text-lg mb-6">Edit Profile</h2>
          <div className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <Input
                label="Full Name"
                value={form.full_name}
                onChange={(e) => handleChange('full_name', e.target.value)}
                leftIcon={<User size={16} />}
              />
              <Input
                label="LinkedIn URL"
                value={form.linkedin_url}
                onChange={(e) => handleChange('linkedin_url', e.target.value)}
                leftIcon={<ExternalLink size={16} />}
                placeholder="https://linkedin.com/in/..."
              />
            </div>
            <div className="grid sm:grid-cols-3 gap-5">
              <Input
                label="College / University"
                value={form.college}
                onChange={(e) => handleChange('college', e.target.value)}
                leftIcon={<GraduationCap size={16} />}
                placeholder="Your institution"
              />
              <Input
                label="Course / Degree"
                value={form.course}
                onChange={(e) => handleChange('course', e.target.value)}
                leftIcon={<Briefcase size={16} />}
                placeholder="e.g. LLB, BBA"
              />
              <Input
                label="Year of Study"
                value={form.year_of_study}
                onChange={(e) => handleChange('year_of_study', e.target.value)}
                placeholder="e.g. 2nd Year"
              />
            </div>
            <Textarea
              label="Bio"
              value={form.bio}
              onChange={(e) => handleChange('bio', e.target.value)}
              placeholder="Tell the community a bit about yourself..."
              rows={4}
            />
            <div className="flex justify-end">
              <Button variant="primary" icon={<Save size={16} />} onClick={handleSave} loading={saving}>
                Save Changes
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
