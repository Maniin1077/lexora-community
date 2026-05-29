import { useEffect, useState, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BookOpen, Briefcase, Users, Bell, ChevronDown } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { AnimatedCounter } from '@/components/ui/AnimatedCounter'
import { Card } from '@/components/ui/Card'
import { Skeleton, SkeletonCard } from '@/components/ui/Skeleton'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { announcementsService, internshipsService, magazinesService, membersService } from '@/services'
import type { Announcement, Internship, Magazine, Profile } from '@/types'
import { formatDate, formatRelativeTime, truncate } from '@/utils'

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay: i * 0.1, ease: 'easeOut' as const },
  }),
}

const STATS = [
  { label: 'Community Members', value: 50, suffix: '+', icon: Users },
  { label: 'Internships Posted', value: 10, suffix: '+', icon: Briefcase },
  { label: 'Magazine Issues', value: 3, suffix: '', icon: BookOpen },
  { label: 'Activities Organized', value: 20, suffix: '+', icon: Bell },
]

const ACTIVITIES = ['Debates', 'Webinars', 'Blog Writing', 'Seminars', 'Conferences', 'Monthly Magazines', 'Internship Opportunities']

export default function HomePage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([])
  const [internships, setInternships] = useState<Internship[]>([])
  const [magazines, setMagazines] = useState<Magazine[]>([])
  const [members, setMembers] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      announcementsService.getLatest(3),
      internshipsService.getActive(),
      magazinesService.getPublished(),
      membersService.getFeatured(),
    ]).then(([ann, int, mag, mem]) => {
      setAnnouncements(ann.data ?? [])
      setInternships((int.data ?? []).slice(0, 3))
      setMagazines((mag.data ?? []).slice(0, 3))
      setMembers((mem.data ?? []).slice(0, 6))
    }).finally(() => setLoading(false))
  }, [])

  return (
    <div className="overflow-x-hidden">
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center page-hero bg-grid overflow-hidden">
        {/* Ambient blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-lexora-gold/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-blue-600/5 rounded-full blur-3xl pointer-events-none" />

        <div className="section-container relative z-10 text-center py-20">
          <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={0}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-lexora-gold/20 bg-lexora-gold/5 text-lexora-gold text-xs font-medium tracking-widest uppercase mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-lexora-gold animate-pulse" />
              Sa Vidyā Ya Vimuktaye
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={1}
            className="font-display text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-bold text-white leading-[1.05] mb-6"
          >
            <span className="block">Knowledge</span>
            <span className="text-gold-gradient">That Liberates</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={2}
            className="text-lexora-slate text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed mb-10"
          >
            Lexora Community — a multidisciplinary platform for students and young professionals
            in law, management, and allied domains to learn, grow, and elevate each other.
          </motion.p>

          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={3}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <Button size="lg" variant="primary" icon={<ArrowRight size={18} />} iconPosition="right" onClick={() => window.location.href = '/register'}>
              Join the Community
            </Button>
            <Button size="lg" variant="secondary" onClick={() => window.location.href = '/about'}>
              Learn More
            </Button>
          </motion.div>

          {/* Activity tags */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            custom={4}
            className="flex flex-wrap justify-center gap-2"
          >
            {ACTIVITIES.map((activity) => (
              <span key={activity} className="px-3 py-1 rounded-full bg-white/5 border border-white/8 text-xs text-lexora-slate">
                {activity}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ChevronDown size={20} className="text-lexora-gold/50" />
        </motion.div>
      </section>

      {/* ── Stats ────────────────────────────────────────── */}
      <section className="py-20 border-y border-white/5 bg-dark-surface/50">
        <div className="section-container">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {STATS.map(({ label, value, suffix, icon: Icon }, i) => (
              <motion.div
                key={label}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-lexora-gold/10 border border-lexora-gold/20 flex items-center justify-center">
                  <Icon size={20} className="text-lexora-gold" />
                </div>
                <div className="text-4xl font-bold text-white mb-1">
                  <AnimatedCounter value={value} suffix={suffix} />
                </div>
                <div className="text-sm text-lexora-slate">{label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Featured Members ─────────────────────────────── */}
      {(loading || members.length > 0) && (
        <section className="py-24">
          <div className="section-container">
            <SectionHeader
              badge="Our People"
              title="Featured Members"
              subtitle="The minds driving Lexora's mission forward"
              cta={{ label: 'View All Members', to: '/members' }}
            />
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-12">
              {loading
                ? Array.from({ length: 6 }).map((_, i) => <MemberCardSkeleton key={i} />)
                : members.map((member, i) => (
                  <motion.div
                    key={member.id}
                    variants={fadeUp}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true }}
                    custom={i * 0.05}
                  >
                    <MemberCard member={member} />
                  </motion.div>
                ))
              }
            </div>
          </div>
        </section>
      )}

      {/* ── Internships ──────────────────────────────────── */}
      <section className="py-24 bg-dark-surface/30">
        <div className="section-container">
          <SectionHeader
            badge="Opportunities"
            title="Latest Internships"
            subtitle="Real-world opportunities curated for the Lexora community"
            cta={{ label: 'View All Internships', to: '/internships' }}
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
              : internships.length > 0
                ? internships.map((internship, i) => (
                  <motion.div key={internship.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.1}>
                    <InternshipCard internship={internship} />
                  </motion.div>
                ))
                : <p className="col-span-3 text-center text-lexora-slate py-12">No active internships at the moment. Check back soon!</p>
            }
          </div>
        </div>
      </section>

      {/* ── Magazines ────────────────────────────────────── */}
      {(loading || magazines.length > 0) && (
        <section className="py-24">
          <div className="section-container">
            <SectionHeader
              badge="Publications"
              title="Latest Magazines"
              subtitle="Thought-provoking content curated by the Lexora editorial team"
              cta={{ label: 'View All Issues', to: '/magazines' }}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
              {loading
                ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
                : magazines.map((magazine, i) => (
                  <motion.div key={magazine.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.1}>
                    <MagazineCard magazine={magazine} />
                  </motion.div>
                ))
              }
            </div>
          </div>
        </section>
      )}

      {/* ── Announcements ────────────────────────────────── */}
      <section className="py-24 bg-dark-surface/30">
        <div className="section-container">
          <SectionHeader
            badge="Updates"
            title="Latest Announcements"
            subtitle="Stay updated with the latest from Lexora Community"
            cta={{ label: 'All Announcements', to: '/announcements' }}
          />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
            {loading
              ? Array.from({ length: 3 }).map((_, i) => <SkeletonCard key={i} />)
              : announcements.length > 0
                ? announcements.map((announcement, i) => (
                  <motion.div key={announcement.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.1}>
                    <AnnouncementCard announcement={announcement} />
                  </motion.div>
                ))
                : <p className="col-span-3 text-center text-lexora-slate py-12">No announcements yet.</p>
            }
          </div>
        </div>
      </section>

      {/* ── CTA Banner ───────────────────────────────────── */}
      <section className="py-24">
        <div className="section-container">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="relative rounded-2xl overflow-hidden p-10 sm:p-16 text-center"
            style={{ background: 'linear-gradient(135deg, #0D1B2A 0%, #162F47 60%, #1E3A54 100%)' }}
          >
            <div className="absolute inset-0 bg-grid opacity-50" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-px bg-gradient-to-r from-transparent via-lexora-gold/40 to-transparent" />
            <div className="relative z-10">
              <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mb-4">
                Ready to join<br />
                <span className="text-gold-gradient">the community?</span>
              </h2>
              <p className="text-lexora-slate text-lg max-w-xl mx-auto mb-8">
                Enhance your LinkedIn presence, strengthen your CV, expand your network, and grow collectively.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" variant="primary" icon={<ArrowRight size={18} />} iconPosition="right" onClick={() => window.location.href = '/register'}>
                  Get Started Free
                </Button>
                <Button size="lg" variant="secondary" onClick={() => window.location.href = '/contact'}>
                  Contact Us
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  )
}

// ─── Sub-components ───────────────────────────────────────

function SectionHeader({ badge, title, subtitle, cta }: {
  badge: string; title: string; subtitle: string; cta?: { label: string; to: string }
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
      <div>
        <span className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-3">{badge}</span>
        <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">{title}</h2>
        <p className="text-lexora-slate max-w-lg">{subtitle}</p>
      </div>
      {cta && (
        <Link to={cta.to} className="flex items-center gap-2 text-lexora-gold text-sm font-medium hover:gap-3 transition-all duration-200 shrink-0">
          {cta.label} <ArrowRight size={16} />
        </Link>
      )}
    </div>
  )
}

function MemberCard({ member }: { member: Profile }) {
  return (
    <div className="glass-card p-4 text-center hover:-translate-y-1 transition-all duration-300 group">
      <Avatar
        src={member.avatar_url}
        name={member.full_name}
        size="lg"
        ring
        className="mx-auto mb-3"
      />
      <p className="text-sm font-semibold text-white truncate">{member.full_name}</p>
      {member.member_title && (
        <p className="text-xs text-lexora-slate mt-0.5 truncate">{member.member_title}</p>
      )}
      {member.is_founding_member && (
        <Badge color="gold" size="sm" className="mt-2">Founder</Badge>
      )}
      {member.is_core_member && !member.is_founding_member && (
        <Badge color="blue" size="sm" className="mt-2">Core</Badge>
      )}
    </div>
  )
}

function MemberCardSkeleton() {
  return (
    <div className="glass-card p-4 text-center">
      <Skeleton className="w-12 h-12 rounded-full mx-auto mb-3" />
      <Skeleton className="h-3 w-3/4 mx-auto mb-1.5" />
      <Skeleton className="h-2.5 w-1/2 mx-auto" />
    </div>
  )
}

function InternshipCard({ internship }: { internship: Internship }) {
  return (
    <Link to={`/internships/${internship.id}`}>
      <Card glass hover className="h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <div className="w-10 h-10 rounded-lg bg-lexora-gold/10 border border-lexora-gold/20 flex items-center justify-center">
            <Briefcase size={18} className="text-lexora-gold" />
          </div>
          <div className="flex gap-2">
            <Badge color={internship.type === 'remote' ? 'green' : internship.type === 'hybrid' ? 'blue' : 'slate'} size="sm">
              {internship.type}
            </Badge>
          </div>
        </div>
        <h3 className="text-white font-semibold mb-1">{internship.title}</h3>
        <p className="text-lexora-gold text-sm mb-2">{internship.organization}</p>
        <p className="text-lexora-slate text-sm flex-1 leading-relaxed">{truncate(internship.description, 120)}</p>
        {internship.deadline && (
          <p className="text-xs text-lexora-slate/70 mt-4 pt-4 border-t border-white/5">
            Deadline: <span className="text-lexora-slate">{formatDate(internship.deadline, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </p>
        )}
      </Card>
    </Link>
  )
}

function MagazineCard({ magazine }: { magazine: Magazine }) {
  return (
    <Card glass hover className="overflow-hidden p-0">
      <div className="aspect-[3/4] bg-gradient-navy flex items-center justify-center relative overflow-hidden">
        {magazine.cover_image_url ? (
          <img src={magazine.cover_image_url} alt={magazine.title} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center">
            <BookOpen size={40} className="text-lexora-gold/40 mx-auto mb-3" />
            <p className="text-lexora-gold font-display text-sm">Issue #{magazine.issue_number}</p>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute bottom-4 left-4 right-4">
          <p className="text-xs text-lexora-gold mb-1">Issue #{magazine.issue_number}</p>
          <h3 className="text-white font-semibold leading-tight">{magazine.title}</h3>
          <p className="text-xs text-white/60 mt-1">{formatDate(magazine.published_date, { month: 'long', year: 'numeric' })}</p>
        </div>
      </div>
      {magazine.pdf_url && (
        <div className="p-4">
          <a href={magazine.pdf_url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" fullWidth icon={<BookOpen size={14} />}>
              Read Issue
            </Button>
          </a>
        </div>
      )}
    </Card>
  )
}

function AnnouncementCard({ announcement }: { announcement: Announcement }) {
  return (
    <Card glass hover className="flex flex-col h-full">
      <div className="flex items-center gap-2 mb-3">
        <Bell size={14} className="text-lexora-gold shrink-0" />
        <span className="text-xs text-lexora-slate">{formatRelativeTime(announcement.created_at)}</span>
      </div>
      <h3 className="text-white font-semibold mb-2">{announcement.title}</h3>
      <p className="text-lexora-slate text-sm leading-relaxed flex-1">{truncate(announcement.content, 150)}</p>
      <Link to="/announcements" className="mt-4 text-xs text-lexora-gold hover:underline flex items-center gap-1">
        Read more <ArrowRight size={12} />
      </Link>
    </Card>
  )
}
