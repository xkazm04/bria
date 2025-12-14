'use client';

import React, { forwardRef, type ReactNode, type ComponentType } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2, type LucideProps } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface IconButtonProps extends HTMLMotionProps<'button'> {
  icon: ComponentType<LucideProps> | ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  tooltip?: string;
}

const variantStyles = {
  primary: `
    bg-gradient-to-r from-violet-600 to-indigo-600
    hover:from-violet-500 hover:to-indigo-500
    text-white shadow-lg shadow-violet-500/20
  `,
  secondary: `
    bg-white/10 hover:bg-white/15
    text-white border border-white/10
  `,
  ghost: `
    bg-transparent hover:bg-white/10
    text-white/60 hover:text-white
  `,
  danger: `
    bg-red-500/20 hover:bg-red-500/30
    text-red-400 border border-red-500/20
  `,
};

const sizeStyles = {
  xs: 'w-6 h-6 rounded-md [&>svg]:w-3 [&>svg]:h-3',
  sm: 'w-8 h-8 rounded-lg [&>svg]:w-4 [&>svg]:h-4',
  md: 'w-10 h-10 rounded-lg [&>svg]:w-5 [&>svg]:h-5',
  lg: 'w-12 h-12 rounded-xl [&>svg]:w-6 [&>svg]:h-6',
};

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  (
    {
      className,
      variant = 'ghost',
      size = 'md',
      isLoading = false,
      icon: Icon,
      disabled,
      ...props
    },
    ref
  ) => {
    // Render the icon
    // If it's a function component, call it. If it has a render property (forwardRef), use it.
    // Otherwise, treat it as a ReactNode.
    let renderedIcon: React.ReactNode;

    if (typeof Icon === 'function') {
      // Regular function component
      renderedIcon = <Icon />;
    } else if (
      typeof Icon === 'object' &&
      Icon !== null &&
      'render' in Icon &&
      typeof (Icon as { render: unknown }).render === 'function'
    ) {
      // ForwardRef component - has a render property
      const IconComponent = Icon as unknown as ComponentType<LucideProps>;
      renderedIcon = <IconComponent />;
    } else {
      // Already a ReactNode (JSX element or null)
      renderedIcon = Icon as ReactNode;
    }

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: disabled || isLoading ? 1 : 1.05 }}
        whileTap={{ scale: disabled || isLoading ? 1 : 0.95 }}
        transition={{ duration: 0.1 }}
        className={cn(
          'inline-flex items-center justify-center',
          'transition-all duration-200 ease-out',
          'focus:outline-none focus:ring-2 focus:ring-violet-500/50',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        disabled={disabled || isLoading}
        {...props}
      >
        {isLoading ? <Loader2 className="animate-spin" /> : renderedIcon}
      </motion.button>
    );
  }
);

IconButton.displayName = 'IconButton';
