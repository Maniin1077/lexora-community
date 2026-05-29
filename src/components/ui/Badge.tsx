import React from 'react'
import { cn, formatRole } from '@/utils'
import type { UserRole } from '@/types'

type BadgeVariant = 'role' | 'status' | 'type' | 'default'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  role?: UserRole
  color?: 'gold' | 'blue' | 'green' | 'red' | 'purple' | 'slate'
  size?: 'sm' | 'md'
  dot?: boolean
}

const roleColorMap: Record<UserRole, string> = {
  permanent_owner: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
  owner: 'bg-lexora-gold/10 text-lexora-gold border-lexora-gold/25',
  admin: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
  user: 'bg-white/5 text-lexora-slate border-white/10',
}

const colorMap: Record<string, string> = {
  gold: 'bg-lexora-gold/10 text-lexora-gold border-lexora-gold/25',
  blue: 'bg-blue-500/10 text-blue-300 border-blue-500/25',
  green: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25',
  red: 'bg-red-500/10 text-red-400 border-red-500/25',
  purple: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
  slate: 'bg-white/5 text-lexora-slate border-white/10',
}

const dotColorMap: Record<string, string> = {
  gold: 'bg-lexora-gold',
  blue: 'bg-blue-400',
  green: 'bg-emerald-400',
  red: 'bg-red-400',
  purple: 'bg-purple-400',
  slate: 'bg-lexora-slate',
}

export function Badge({ variant = 'default', role, color = 'slate', size = 'sm', dot = false, className, children, ...props }: BadgeProps) {
  const isRole = variant === 'role' && role

  const colorClass = isRole ? roleColorMap[role!] : (colorMap[color] ?? colorMap.slate)
  const sizeClass = size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm'

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium rounded-full border',
        colorClass,
        sizeClass,
        className
      )}
      {...props}
    >
      {dot && (
        <span className={cn('w-1.5 h-1.5 rounded-full shrink-0', isRole ? dotColorMap[role!] : dotColorMap[color])} />
      )}
      {isRole ? formatRole(role!) : children}
    </span>
  )
}
