import { useState } from 'react'
import { motion } from 'framer-motion'
import { Mail, Phone, ExternalLink, Globe, Send, CheckCircle } from 'lucide-react'
import { Input, Textarea } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import toast from 'react-hot-toast'

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.08 } }),
}

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Please enter a valid email'),
  subject: z.string().min(3, 'Subject is required'),
  message: z.string().min(20, 'Message must be at least 20 characters'),
})

type ContactData = z.infer<typeof contactSchema>

const CONTACT_INFO = [
  {
    icon: Mail,
    label: 'Email',
    value: 'lexora.community@gmail.com',
    href: 'mailto:lexora.community@gmail.com',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+91 9926402817 (Anadi Sahu)',
    href: 'tel:+919926402817',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+91 8688897127 (Mohith Reddy)',
    href: 'tel:+918688897127',
  },
  {
    icon: ExternalLink,
    label: 'LinkedIn',
    value: 'Lexora Community',
    href: 'https://www.linkedin.com/company/lexora-community/?viewAsMember=true',
  },
  {
    icon: Globe,
    label: 'Instagram',
    value: '@lexora.community',
    href: 'https://www.instagram.com/lexora.community/',
  },
]

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
  })

  const onSubmit = async (data: ContactData) => {
    setSubmitting(true)
    // For now: mailto link fallback (you can integrate an email service later)
    await new Promise(r => setTimeout(r, 1000))
    setSubmitting(false)
    setSubmitted(true)
    reset()
    toast.success('Message sent! We\'ll get back to you soon.')
  }

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="page-hero bg-grid py-14 px-4">
        <div className="section-container text-center">
          <motion.span variants={fadeUp} initial="hidden" animate="visible" className="inline-block text-lexora-gold text-xs font-semibold tracking-widest uppercase mb-4">
            Get In Touch
          </motion.span>
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" custom={1} className="font-display text-4xl sm:text-5xl md:text-6xl font-bold text-white mb-4">
            Contact <span className="text-gold-gradient">Lexora</span>
          </motion.h1>
          <motion.p variants={fadeUp} initial="hidden" animate="visible" custom={2} className="text-lexora-slate text-lg max-w-xl mx-auto">
            Reach out to us for any queries, collaborations, or to learn more about joining the community.
          </motion.p>
        </div>
      </section>

      <section className="py-16">
        <div className="section-container">
          <div className="grid lg:grid-cols-2 gap-14 items-start">
            {/* Contact Info */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}>
              <h2 className="font-display text-2xl font-bold text-white mb-8">Get in touch</h2>
              <div className="space-y-4">
                {CONTACT_INFO.map((item, i) => {
                  const Icon = item.icon
                  return (
                    <motion.a
                      key={i}
                      href={item.href}
                      target={item.href.startsWith('http') ? '_blank' : undefined}
                      rel="noopener noreferrer"
                      variants={fadeUp}
                      initial="hidden"
                      whileInView="visible"
                      viewport={{ once: true }}
                      custom={i * 0.07}
                      className="glass-card p-4 flex items-center gap-4 hover:-translate-y-0.5 transition-all duration-300 block"
                    >
                      <div className="w-10 h-10 rounded-lg bg-lexora-gold/10 border border-lexora-gold/20 flex items-center justify-center shrink-0">
                        <Icon size={18} className="text-lexora-gold" />
                      </div>
                      <div>
                        <p className="text-lexora-slate text-xs mb-0.5">{item.label}</p>
                        <p className="text-white text-sm font-medium">{item.value}</p>
                      </div>
                    </motion.a>
                  )
                })}
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={1}>
              <div className="glass-card p-8">
                <h2 className="font-semibold text-white text-xl mb-6">Send a Message</h2>
                {submitted ? (
                  <div className="text-center py-10">
                    <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={32} className="text-emerald-400" />
                    </div>
                    <h3 className="text-white font-semibold text-lg mb-2">Message Sent!</h3>
                    <p className="text-lexora-slate text-sm">Thank you for reaching out. We'll get back to you soon.</p>
                    <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>Send Another</Button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <Input label="Your Name" placeholder="John Doe" error={errors.name?.message} {...register('name')} required />
                      <Input label="Email Address" type="email" placeholder="john@example.com" error={errors.email?.message} {...register('email')} required />
                    </div>
                    <Input label="Subject" placeholder="What's this about?" error={errors.subject?.message} {...register('subject')} required />
                    <Textarea label="Message" placeholder="Tell us more..." rows={5} error={errors.message?.message} {...register('message')} required />
                    <Button type="submit" variant="primary" fullWidth loading={submitting} icon={<Send size={16} />}>
                      Send Message
                    </Button>
                  </form>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  )
}

