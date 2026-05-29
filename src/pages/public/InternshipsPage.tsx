import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Briefcase, MapPin, Clock, Calendar, ArrowLeft, ExternalLink, CheckCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import { Input, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Skeleton } from '@/components/ui/Skeleton'
import { internshipsService, applicationsService } from '@/services'
import type { Internship } from '@/types'
import { formatDate, truncate } from '@/utils'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.07 } }),
}

const applicationSchema = z.object({
  applicant_name: z.string().min(2, 'Name must be at least 2 characters'),
  applicant_email: z.string().email('Please enter a valid email'),
  college: z.string().min(2, 'College name is required'),
  course: z.string().min(2, 'Course is required'),
  year: z.string().min(1, 'Year of study is required'),
  interest_note: z.string().min(50, 'Please write at least 50 characters explaining your interest'),
})

type ApplicationFormData = z.infer<typeof applicationSchema>

// ─── Internship list page ─────────────────────────────────
export default function InternshipsPage() {
  const [internships, setInternships] = useState<Internship[]>([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState<'all' | 'remote' | 'onsite' | 'hybrid'>('all')

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 5000)
    internshipsService.getActive().then(({ data }) => {
      setInternships(data ?? [])
    }).catch(() => {}).finally(() => {
      clearTimeout(timer)
      setLoading(false)
    })
    return () => clearTimeout(timer)
  }, [])

  const filtered = filter === 'all' ? internships : internships.filter(i => i.type === filter)

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            Opportunities
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            Internship <span className="text-gold-gradient">Opportunities</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-xl mx-auto">
            Real-world learning opportunities curated for the Lexora community. Grow your skills and strengthen your CV.
          </motion.p>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container">
          {/* Filters */}
          <div className="flex flex-wrap gap-2 mb-10">
            {(['all', 'remote', 'onsite', 'hybrid'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all border ${
                  filter === f
                    ? 'bg-lexora-gold text-lexora-navy border-lexora-gold'
                    : 'border-white/10 text-lexora-slate hover:text-white hover:border-white/20 bg-white/5'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="glass-card p-6 space-y-3">
                  <Skeleton className="h-6 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-16 w-full" />
                </div>
              ))
              : filtered.length > 0
                ? filtered.map((internship, i) => (
                  <motion.div key={internship.id} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i * 0.07}>
                    <InternshipListCard internship={internship} />
                  </motion.div>
                ))
                : (
                  <div className="col-span-2 text-center py-20 glass-card">
                    <Briefcase size={40} className="text-lexora-gold/30 mx-auto mb-4" />
                    <p className="text-lexora-slate">No {filter !== 'all' ? filter : ''} internships available right now. Check back soon!</p>
                  </div>
                )
            }
          </div>
        </div>
      </section>
    </div>
  )
}

function InternshipListCard({ internship }: { internship: Internship }) {
  const [expanded, setExpanded] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ApplicationFormData>({
    resolver: zodResolver(applicationSchema),
  })

  const onSubmit = async (data: ApplicationFormData) => {
    setSubmitting(true)
    const { error } = await applicationsService.submit({ ...data, internship_id: internship.id, cv_url: null })
    setSubmitting(false)
    if (error) {
      toast.error('Failed to submit application. Please try again.')
    } else {
      setSubmitted(true)
      reset()
      toast.success('Application submitted successfully!')
    }
  }

  return (
    <Card glass className="flex flex-col">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-lexora-gold/10 border border-lexora-gold/20 flex items-center justify-center shrink-0">
            <Briefcase size={20} className="text-lexora-gold" />
          </div>
          <div>
            <h3 className="text-white font-semibold">{internship.title}</h3>
            <p className="text-lexora-gold text-sm">{internship.organization}</p>
          </div>
        </div>
        <Badge
          color={internship.type === 'remote' ? 'green' : internship.type === 'hybrid' ? 'blue' : 'slate'}
          size="sm"
        >
          {internship.type}
        </Badge>
      </div>

      {/* Meta */}
      <div className="flex flex-wrap gap-4 text-xs text-lexora-slate mb-4">
        {internship.location && (
          <span className="flex items-center gap-1"><MapPin size={12} />{internship.location}</span>
        )}
        {internship.duration && (
          <span className="flex items-center gap-1"><Clock size={12} />{internship.duration}</span>
        )}
        {internship.deadline && (
          <span className="flex items-center gap-1"><Calendar size={12} />Deadline: {formatDate(internship.deadline, { month: 'short', day: 'numeric' })}</span>
        )}
      </div>

      {/* Description */}
      <p className="text-lexora-slate text-sm leading-relaxed mb-4">
        {expanded ? internship.description : truncate(internship.description, 200)}
      </p>

      {/* Expandable details */}
      {(internship.roles_and_responsibilities || internship.perks_and_benefits || internship.eligibility_criteria) && (
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 text-xs text-lexora-gold mb-4 hover:underline"
        >
          {expanded ? <><ChevronUp size={14} />Show less</> : <><ChevronDown size={14} />View full details</>}
        </button>
      )}

      {expanded && (
        <div className="space-y-4 mb-4 pt-4 border-t border-white/5">
          {internship.roles_and_responsibilities && (
            <ExpandSection title="Roles & Responsibilities" content={internship.roles_and_responsibilities} />
          )}
          {internship.perks_and_benefits && (
            <ExpandSection title="Perks & Benefits" content={internship.perks_and_benefits} />
          )}
          {internship.eligibility_criteria && (
            <ExpandSection title="Eligibility Criteria" content={internship.eligibility_criteria} />
          )}
          {internship.selection_process && (
            <ExpandSection title="Selection Process" content={internship.selection_process} />
          )}
          {internship.important_info && (
            <ExpandSection title="Important Information" content={internship.important_info} />
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3 mt-auto pt-4 border-t border-white/5">
        <Button variant="primary" size="sm" fullWidth onClick={() => setApplyOpen(true)}>
          Apply Now
        </Button>
        {internship.apply_url && (
          <a href={internship.apply_url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="sm" icon={<ExternalLink size={14} />}>
              External Form
            </Button>
          </a>
        )}
      </div>

      {/* Application modal */}
      <Modal open={applyOpen} onClose={() => { setApplyOpen(false); setSubmitted(false) }} title={`Apply: ${internship.title}`} description={internship.organization} size="lg">
        {submitted ? (
          <div className="text-center py-8">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
              <CheckCircle size={32} className="text-emerald-400" />
            </div>
            <h3 className="text-white font-semibold text-lg mb-2">Application Submitted!</h3>
            <p className="text-lexora-slate text-sm max-w-sm mx-auto">
              Thank you for applying. The Lexora team will review your application and get back to you.
            </p>
            <Button variant="primary" className="mt-6" onClick={() => { setApplyOpen(false); setSubmitted(false) }}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Full Name" placeholder="Your full name" error={errors.applicant_name?.message} {...register('applicant_name')} required />
              <Input label="Email Address" type="email" placeholder="you@example.com" error={errors.applicant_email?.message} {...register('applicant_email')} required />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="College / University" placeholder="Your institution" error={errors.college?.message} {...register('college')} required />
              <Input label="Course / Degree" placeholder="e.g. LLB, BBA, BA" error={errors.course?.message} {...register('course')} required />
            </div>
            <Input label="Year of Study" placeholder="e.g. 2nd Year, Final Year" error={errors.year?.message} {...register('year')} required />
            <Textarea
              label="Why do you want to join Lexora?"
              placeholder="Write at least 50 characters explaining your interest and what you bring to the team..."
              rows={5}
              error={errors.interest_note?.message}
              {...register('interest_note')}
              required
            />
            <p className="text-xs text-lexora-slate">
              No application, registration, or participation fees are required. All roles are conducted in online/remote mode.
            </p>
            <div className="flex gap-3 justify-end pt-2">
              <Button variant="ghost" type="button" onClick={() => setApplyOpen(false)}>Cancel</Button>
              <Button variant="primary" type="submit" loading={submitting}>Submit Application</Button>
            </div>
          </form>
        )}
      </Modal>
    </Card>
  )
}

function ExpandSection({ title, content }: { title: string; content: string }) {
  return (
    <div>
      <h4 className="text-white font-semibold text-sm mb-2">{title}</h4>
      <p className="text-lexora-slate text-sm leading-relaxed whitespace-pre-line">{content}</p>
    </div>
  )
}

