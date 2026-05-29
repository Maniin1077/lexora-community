import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Skeleton } from '@/components/ui/Skeleton'
import { membersService } from '@/services'
import type { Profile } from '@/types'
import { ExternalLink } from 'lucide-react'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.06 } }),
}

function MemberCard({ member, index }: { member: Profile; index: number }) {
  return (
    <motion.div
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      custom={index * 0.05}
    >
      <div className="glass-card p-6 text-center hover:-translate-y-1 transition-all duration-300 group h-full">
        <Avatar src={member.avatar_url} name={member.full_name} size="xl" ring className="mx-auto mb-4" />
        <h3 className="text-white font-semibold text-base mb-1">{member.full_name}</h3>
        {member.member_title && (
          <p className="text-lexora-slate text-sm mb-3">{member.member_title}</p>
        )}
        {member.college && (
          <p className="text-lexora-slate/70 text-xs mb-3">{member.college}</p>
        )}
        <div className="flex flex-wrap gap-2 justify-center">
          {member.is_founding_member && <Badge color="gold" size="sm">Founding Member</Badge>}
          {member.is_core_member && !member.is_founding_member && <Badge color="blue" size="sm">Core Member</Badge>}
        </div>
        {member.linkedin_url && (
          <a
            href={member.linkedin_url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1.5 text-xs text-lexora-slate hover:text-lexora-gold transition-colors"
          >
            <ExternalLink size={12} /> LinkedIn
          </a>
        )}
      </div>
    </motion.div>
  )
}

function MemberSection({ title, members, loading }: { title: string; members: Profile[]; loading: boolean }) {
  if (!loading && members.length === 0) return null
  return (
    <div className="mb-10">
      <div className="flex items-center gap-4 mb-6">
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">{title}</h2>
          <div className="gold-divider mt-2" />
        </div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass-card p-6 text-center space-y-3">
              <Skeleton className="w-16 h-16 rounded-full mx-auto" />
              <Skeleton className="h-4 w-3/4 mx-auto" />
              <Skeleton className="h-3 w-1/2 mx-auto" />
            </div>
          ))
          : members.map((member, i) => (
            <MemberCard key={member.id} member={member} index={i} />
          ))
        }
      </div>
    </div>
  )
}

export default function MembersPage() {
  const [founding, setFounding] = useState<Profile[]>([])
  const [core, setCore] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Stop loading after 5s even if Supabase isn't configured
    const timeout = setTimeout(() => setLoading(false), 5000)
    Promise.all([
      membersService.getFoundingMembers(),
      membersService.getCoreMembers(),
    ]).then(([f, c]) => {
      setFounding(f.data ?? [])
      setCore(c.data ?? [])
    }).catch(() => {}).finally(() => {
      clearTimeout(timeout)
      setLoading(false)
    })
    return () => clearTimeout(timeout)
  }, [])

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            Our Team
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            Meet Our <span className="text-gold-gradient">Members</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-xl mx-auto">
            The passionate individuals driving Lexora's mission to spread knowledge and build community.
          </motion.p>
        </div>
      </section>

      <section className="py-12">
        <div className="section-container">
          <MemberSection title="Founding Members" members={founding} loading={loading} />
          <MemberSection title="Core Members" members={core} loading={loading} />
          {!loading && founding.length === 0 && core.length === 0 && (
            <div className="text-center py-16 glass-card max-w-md mx-auto">
              <img src="/logo.png" alt="Lexora" className="w-14 h-14 rounded-full object-cover mx-auto mb-4 opacity-40" />
              <p className="text-white font-semibold mb-2">Members coming soon</p>
              <p className="text-lexora-slate text-sm">Our team profiles will be listed here once the database is connected.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}


