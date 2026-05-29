import { Mail, Phone, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Members', to: '/members' },
  { label: 'Internships', to: '/internships' },
  { label: 'Magazines', to: '/magazines' },
  { label: 'Announcements', to: '/announcements' },
  { label: 'Contact', to: '/contact' },
]

export function Footer() {
  return (
    <footer className="mt-auto border-t border-lexora-gold/15 bg-dark-bg/90 backdrop-blur-sm">
      {/* Navigation strip */}
      <div className="section-container py-5 border-b border-white/5">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          {NAV_LINKS.map(({ label, to }) => (
            <Link
              key={label}
              to={to}
              className="text-lexora-slate text-xs font-medium hover:text-lexora-gold transition-colors duration-200"
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Gold info banner */}
      <div
        className="section-container py-4"
        style={{ borderTop: '1px solid rgba(201,168,76,0.1)' }}
      >
        {/* Contact row */}
        <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-2 mb-3">
          <a
            href="mailto:lexora.community@gmail.com"
            className="flex items-center gap-2 text-lexora-slate text-xs hover:text-lexora-gold transition-colors group"
          >
            <Mail size={13} className="text-lexora-gold group-hover:scale-110 transition-transform" />
            lexora.community@gmail.com
          </a>
          <span className="flex items-center gap-2 text-lexora-slate text-xs">
            <Phone size={13} className="text-lexora-gold shrink-0" />
            +91 9926402817 / +91 8688897127
          </span>
          <a
            href="https://www.linkedin.com/company/lexora-community/?viewAsMember=true"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-lexora-slate text-xs hover:text-lexora-gold transition-colors group"
          >
            <ExternalLink size={13} className="text-lexora-gold group-hover:scale-110 transition-transform" />
            Lexora on LinkedIn
          </a>
        </div>

        {/* Divider line */}
        <div
          className="w-full h-px mx-auto mb-3"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(201,168,76,0.3), transparent)',
          }}
        />

        {/* Copyright + credit */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-1">
          <p className="text-lexora-slate/70 text-xs">
            © {new Date().getFullYear()}{' '}
            <span className="text-lexora-gold/80 font-medium">Lexora Community</span>
            . All rights reserved.
          </p>
          <p className="text-lexora-slate/50 text-xs">
            Website designed &amp; implemented by{' '}
            <a
              href="mailto:bsmanikanta2004@gmail.com"
              className="text-lexora-gold/70 hover:text-lexora-gold transition-colors"
            >
              bsmanikanta2004@gmail.com
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
