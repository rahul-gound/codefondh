import * as React from 'react';
import { motion } from 'motion/react';
import { User } from 'lucide-react';
import { cn, sanitizeColor } from '../utilities/cn';
import { useReducedMotion } from '../hooks/useReducedMotion';

export interface AvatarProps {
  src?: string;
  alt?: string;
  initials?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  shape?: 'circle' | 'rounded' | 'square' | 'squircle';
  status?: 'none' | 'online' | 'away' | 'busy' | 'offline';
  background?: string;
  borderColor?: string;
  hoverLift?: boolean;
  className?: string;
}

const sizeClasses = {
  xs: 'h-7 w-7 text-[11px]',
  sm: 'h-9 w-9 text-xs',
  md: 'h-11 w-11 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-18 w-18 text-lg',
};

const radiusMap = {
  circle: '9999px',
  rounded: '10px',
  squircle: '16px',
  square: '2px',
};

const statusColors = {
  online: '#10B981',
  away: '#F59E0B',
  busy: '#E11D48',
  offline: '#71717A',
};

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt = '',
  initials,
  size = 'md',
  shape = 'circle',
  status = 'none',
  background,
  borderColor,
  hoverLift = false,
  className,
}) => {
  const reduced = useReducedMotion();
  const [imgFailed, setImgFailed] = React.useState(false);

  React.useEffect(() => {
    setImgFailed(false);
  }, [src]);

  const showImage = Boolean(src && !imgFailed);
  const safeBg = sanitizeColor(background) ?? 'var(--cf-surface-muted)';
  const safeBorder = sanitizeColor(borderColor) ?? 'var(--cf-surface)';

  return (
    <motion.span
      whileHover={hoverLift && !reduced ? { y: -2, scale: 1.04 } : undefined}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      className={cn('relative inline-flex shrink-0 select-none', className)}
    >
      <span
        className={cn(
          'inline-flex items-center justify-center overflow-hidden border-2 font-semibold text-[var(--cf-fg)]',
          sizeClasses[size],
        )}
        style={{
          borderRadius: radiusMap[shape],
          backgroundColor: safeBg,
          borderColor: safeBorder,
        }}
      >
        {showImage ? (
          <img
            src={src}
            alt={alt}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        ) : initials ? (
          <span aria-label={alt || initials}>{initials.slice(0, 2).toUpperCase()}</span>
        ) : (
          <User className="h-[46%] w-[46%] text-[var(--cf-muted-fg)]" aria-label={alt || 'User avatar'} />
        )}
      </span>
      {status !== 'none' && (
        <span
          aria-label={`Status: ${status}`}
          className="absolute bottom-0 right-0 block h-2.5 w-2.5 rounded-full ring-2 ring-[var(--cf-surface)]"
          style={{ backgroundColor: statusColors[status] }}
        />
      )}
    </motion.span>
  );
};

export const AvatarGroup: React.FC<{
  children: React.ReactNode;
  max?: number;
  className?: string;
}> = ({ children, max = 4, className }) => {
  const items = React.Children.toArray(children);
  const visible = items.slice(0, max);
  const remaining = items.length - visible.length;

  return (
    <div className={cn('flex items-center -space-x-2.5', className)}>
      {visible}
      {remaining > 0 && (
        <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border-2 border-[var(--cf-surface)] bg-[var(--cf-secondary)] text-xs font-semibold text-[var(--cf-secondary-fg)]">
          +{remaining}
        </span>
      )}
    </div>
  );
};

Avatar.displayName = 'Avatar';
