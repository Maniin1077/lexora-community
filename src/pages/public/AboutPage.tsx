import { motion } from 'framer-motion'
import { Check, Users, Globe, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useNavigate } from 'react-router-dom'

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { duration: 0.55, delay: i * 0.08, ease: 'easeOut' as const },
  }),
}

const ACTIVITIES = [
  'Debates', 'Webinars', 'Blog Writing', 'Seminars',
  'Conferences', 'Monthly Magazines', 'Internship Opportunities',
]

const WHY_JOIN = [
  'To enhance your LinkedIn presence',
  'To strengthen your CV through meaningful initiatives',
  'To expand a multidisciplinary network',
  'To grow collectively as influence widens',
]

const PRESENCE = [
  { label: 'LinkedIn', icon: ExternalLink, href: 'https://www.linkedin.com/company/lexora-community/?viewAsMember=true' },
  { label: 'Instagram', icon: Globe, href: 'https://www.instagram.com/lexora.community/' },
]

export default function AboutPage() {
  const navigate = useNavigate()

  return (
    <div className="overflow-x-hidden">
      {/* Page Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" custom={0} className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            About Lexora
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            Knowledge. Community. <span className="text-gold-gradient">Purpose.</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-2xl mx-auto">
            Lexora is founded with a singular purpose — to maximise the spread of knowledge through collective contribution and minimal individual burden.
          </motion.p>
        </div>
      </section>

      {/* Mission */}
      <section className="py-24">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <span className="text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-3 block">Our Mission</span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-6">
                About <span className="text-gold-gradient">Us</span>
              </h2>
              <div className="space-y-4 text-lexora-slate leading-relaxed">
                <p>
                  Lexora is founded with a singular purpose to maximise the spread of knowledge through collective contribution and minimal individual burden.
                </p>
                <p>
                  We aim to build a dynamic, multidisciplinary ecosystem where students and young professionals from law, management, and allied domains come together to learn, grow, and elevate each other.
                </p>
                <p>
                  Lexora is more than a group — it is an ecosystem of collaboration, credibility, and continuous learning. Your participation, commitment, and contributions are central to nurturing our culture and expanding our footprint.
                </p>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
              <div className="glass-card p-8">
                <h3 className="text-white font-semibold text-lg mb-6 flex items-center gap-2">
                  <Users size={20} className="text-lexora-gold" />
                  Our Community
                </h3>
                <p className="text-lexora-slate leading-relaxed">
                  Let's build a community that grows because everyone lifts together. Your participation, commitment, and contributions are central to nurturing our culture and expanding our footprint.
                </p>
                <div className="mt-6 pt-6 border-t border-white/5">
                  <div className="font-display text-xl italic text-lexora-gold">"Sa Vidyā Ya Vimuktaye"</div>
                  <p className="text-lexora-slate text-sm mt-1">That knowledge which liberates</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Activities */}
      <section className="py-24 bg-dark-surface/40">
        <div className="section-container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14">
            <span className="text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-3 block">What We Do</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">Our Activities</h2>
            <p className="text-lexora-slate max-w-xl mx-auto">
              We organize a wide range of academic and professional activities, including:
            </p>
          </motion.div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {ACTIVITIES.map((activity, i) => (
              <motion.div
                key={activity}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.06}
                className="flex items-center gap-3 glass-card p-4"
              >
                <div className="w-6 h-6 rounded-full bg-lexora-gold flex items-center justify-center shrink-0">
                  <Check size={12} className="text-lexora-navy" strokeWidth={3} />
                </div>
                <span className="text-sm text-white font-medium">{activity}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Join */}
      <section className="py-24">
        <div className="section-container max-w-4xl">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mb-12">
            <span className="text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-3 block">Reasons to Join</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">Why Join Us?</h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 gap-6">
            {WHY_JOIN.map((reason, i) => (
              <motion.div
                key={reason}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.08}
                className="glass-card p-6 flex items-start gap-4"
              >
                <div className="w-8 h-8 rounded-lg bg-lexora-gold/10 border border-lexora-gold/20 flex items-center justify-center shrink-0 mt-0.5">
                  <span className="text-lexora-gold font-bold text-sm">{i + 1}</span>
                </div>
                <p className="text-white font-medium leading-relaxed">{reason}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Presence */}
      <section className="py-24 bg-dark-surface/40">
        <div className="section-container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-12">
            <span className="text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-3 block">Find Us Online</span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-3">Our Presence</h2>
            <p className="text-lexora-slate">Connect with us across platforms</p>
          </motion.div>
          <div className="flex flex-wrap justify-center gap-4">
            {PRESENCE.map(({ label, icon: Icon, href }) => (
              <motion.a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                className="glass-card px-8 py-5 flex items-center gap-3 hover:-translate-y-1 transition-all duration-300 gold-glow"
              >
                <Icon size={22} className="text-lexora-gold" />
                <span className="text-white font-medium">{label}</span>
              </motion.a>
            ))}
            {['Lawctopus', 'Unstop', 'LawBhoomi'].map((platform, i) => (
              <motion.div
                key={platform}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true }}
                custom={i * 0.06}
                className="glass-card px-8 py-5 flex items-center gap-3"
              >
                <Globe size={22} className="text-lexora-gold" />
                <span className="text-white font-medium">{platform}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="section-container text-center">
          <h2 className="font-display text-3xl font-bold text-white mb-4">Ready to be part of Lexora?</h2>
          <p className="text-lexora-slate mb-8 max-w-md mx-auto">Join a community that believes in collective growth and shared knowledge.</p>
          <Button size="lg" variant="primary" onClick={() => navigate('/register')}>Join Now</Button>
        </div>
      </section>
    </div>
  )
}

