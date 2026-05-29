import React from 'react'
import { cn, getInitials } from '@/utils'

interface AvatarProps {
  src?: string | null
  name?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'
  className?: string
  ring?: boolean
}

const sizeClasses = {
  xs: 'w-6 h-6 text-2xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
  '2xl': 'w-24 h-24 text-2xl',
}

export function Avatar({ src, name = '', size = 'md', className, ring = false }: AvatarProps) {
  const [imgError, setImgError] = React.useState(false)
  const initials = getInitials(name)

  return (
    <div
      className={cn(
        'rounded-full overflow-hidden flex items-center justify-center shrink-0',
        sizeClasses[size],
        ring && 'ring-2 ring-lexora-gold/40 ring-offset-2 ring-offset-dark-bg',
        className
      )}
    >
      {src && !imgError ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
          onError={() => setImgError(true)}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-br from-lexora-gold/20 to-lexora-gold/5 flex items-center justify-center text-lexora-gold font-semibold border border-lexora-gold/20">
          {initials || '?'}
        </div>
      )}
    </div>
  )
}
