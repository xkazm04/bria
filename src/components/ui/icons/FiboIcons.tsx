'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export interface FiboIconProps {
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
}

const defaultProps: Partial<FiboIconProps> = {
  className: 'w-4 h-4',
  'aria-hidden': true,
};

// ==================== Lighting Icons ====================

/** Soft studio lighting - diffused light bulb */
export function SoftLightIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="soft-light-icon"
    >
      <path d="M9 18h6" />
      <path d="M10 22h4" />
      <path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 0 1 8.91 14" />
      {/* Diffused glow lines */}
      <circle cx="12" cy="8" r="2" strokeDasharray="2 2" opacity="0.5" />
    </svg>
  );
}

/** Dramatic studio lighting - theatrical spotlight */
export function DramaticLightIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="dramatic-light-icon"
    >
      {/* Spotlight cone */}
      <path d="M12 3v1" />
      <path d="M12 20v1" />
      <path d="M4.22 4.22l.7.7" />
      <path d="M19.07 4.93l-.7.7" />
      <path d="M20 12h1" />
      <path d="M3 12h1" />
      <circle cx="12" cy="12" r="4" />
      {/* Hard shadow edge */}
      <path d="M12 8v8" strokeWidth="3" opacity="0.3" />
    </svg>
  );
}

/** Golden hour - sunset with warm rays */
export function GoldenHourIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="golden-hour-icon"
    >
      <path d="M12 10V2" />
      <path d="m4.93 10.93 1.41 1.41" />
      <path d="M2 18h2" />
      <path d="M20 18h2" />
      <path d="m19.07 10.93-1.41 1.41" />
      <path d="M22 22H2" />
      <path d="M16 18a4 4 0 0 0-8 0" />
    </svg>
  );
}

/** Overcast - cloud with diffused light */
export function OvercastIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="overcast-icon"
    >
      <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
    </svg>
  );
}

/** Neon glow - gradient spectrum bar */
export function NeonGlowIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="neon-glow-icon"
    >
      {/* Neon tube shape */}
      <rect x="3" y="8" width="18" height="8" rx="4" />
      {/* Glow effect lines */}
      <path d="M7 6v-2" opacity="0.6" />
      <path d="M12 5v-3" opacity="0.8" />
      <path d="M17 6v-2" opacity="0.6" />
      <path d="M7 18v2" opacity="0.6" />
      <path d="M12 19v3" opacity="0.8" />
      <path d="M17 18v2" opacity="0.6" />
    </svg>
  );
}

/** Rim light - figure with backlight halo */
export function RimLightIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="rim-light-icon"
    >
      {/* Center figure/object */}
      <circle cx="12" cy="12" r="4" />
      {/* Rim light glow */}
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="M4.93 4.93l1.41 1.41" />
      <path d="M17.66 17.66l1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="M6.34 17.66l-1.41 1.41" />
      <path d="M19.07 4.93l-1.41 1.41" />
    </svg>
  );
}

/** Natural daylight - bright sun */
export function NaturalDaylightIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="natural-daylight-icon"
    >
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="M12 20v2" />
      <path d="m4.93 4.93 1.41 1.41" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M2 12h2" />
      <path d="M20 12h2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="m19.07 4.93-1.41 1.41" />
    </svg>
  );
}

/** Low key - crescent moon for dark/moody */
export function LowKeyIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="low-key-icon"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  );
}

// ==================== Camera Angle Icons ====================

/** Eye level - forward-facing eye */
export function EyeLevelIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="eye-level-icon"
    >
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Low angle - camera pointing up */
export function LowAngleIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="low-angle-icon"
    >
      {/* Camera body */}
      <rect x="6" y="14" width="12" height="6" rx="1" />
      {/* Lens pointing up */}
      <path d="M10 14V8l2-3 2 3v6" />
      <circle cx="12" cy="7" r="2" />
    </svg>
  );
}

/** High angle - camera pointing down */
export function HighAngleIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="high-angle-icon"
    >
      {/* Camera body */}
      <rect x="6" y="4" width="12" height="6" rx="1" />
      {/* Lens pointing down */}
      <path d="M10 10v6l2 3 2-3v-6" />
      <circle cx="12" cy="17" r="2" />
    </svg>
  );
}

/** Dutch angle - tilted frame */
export function DutchAngleIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="dutch-angle-icon"
    >
      {/* Tilted frame */}
      <rect x="4" y="4" width="16" height="16" rx="2" transform="rotate(15 12 12)" />
      {/* Horizon line for reference */}
      <path d="M2 12h20" strokeDasharray="3 3" opacity="0.5" />
    </svg>
  );
}

/** Close-up - magnifying focus */
export function CloseUpIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="close-up-icon"
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
      <circle cx="11" cy="11" r="3" />
    </svg>
  );
}

/** Wide shot - landscape frame */
export function WideShotIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="wide-shot-icon"
    >
      {/* Wide aspect ratio frame */}
      <rect x="2" y="6" width="20" height="12" rx="2" />
      {/* Mountain landscape inside */}
      <path d="M8 14l2-2 2 2" />
      <path d="M14 14l3-4 3 4" />
      <circle cx="6" cy="10" r="1" />
    </svg>
  );
}

/** Cinematic - film clapperboard */
export function CinematicIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="cinematic-icon"
    >
      <rect x="2" y="8" width="20" height="14" rx="2" />
      <path d="M4 8V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2" />
      <path d="M4 8l3-4" />
      <path d="M9 8l3-4" />
      <path d="M14 8l3-4" />
      <path d="M19 8l1-1.3" />
    </svg>
  );
}

/** Bird's eye - aerial view indicator */
export function BirdsEyeIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="birds-eye-icon"
    >
      {/* Top-down grid perspective */}
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18" />
      <path d="M3 12h18" />
      {/* Center target/focus point */}
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

// ==================== Mood Icons ====================

/** Dramatic mood - theatrical masks */
export function DramaticMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="dramatic-mood-icon"
    >
      {/* Happy mask */}
      <circle cx="9" cy="10" r="6" />
      <path d="M6 8h.01" />
      <path d="M12 8h.01" />
      <path d="M6 12a3 3 0 0 0 6 0" />
      {/* Sad mask */}
      <circle cx="15" cy="14" r="6" />
      <path d="M12 12h.01" />
      <path d="M18 12h.01" />
      <path d="M12 18a3 3 0 0 1 6 0" />
    </svg>
  );
}

/** Serene mood - peaceful waves/zen */
export function SereneMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="serene-mood-icon"
    >
      {/* Zen circle (enso) */}
      <circle cx="12" cy="12" r="8" strokeWidth="2.5" />
      {/* Inner calm dot */}
      <circle cx="12" cy="12" r="2" />
    </svg>
  );
}

/** Energetic mood - lightning bolt */
export function EnergeticMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="energetic-mood-icon"
    >
      <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
    </svg>
  );
}

/** Mysterious mood - moon with stars */
export function MysteriousMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="mysterious-mood-icon"
    >
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
      {/* Mystery stars */}
      <path d="M19 3v2" />
      <path d="M18 4h2" />
      <path d="M3 8v1" />
      <path d="M2.5 8.5h1" />
    </svg>
  );
}

/** Warm mood - flame/heat */
export function WarmMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="warm-mood-icon"
    >
      <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
    </svg>
  );
}

/** Cool mood - snowflake */
export function CoolMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="cool-mood-icon"
    >
      <path d="M2 12h20" />
      <path d="M12 2v20" />
      <path d="m20 16-4-4 4-4" />
      <path d="m4 8 4 4-4 4" />
      <path d="m16 4-4 4-4-4" />
      <path d="m8 20 4-4 4 4" />
    </svg>
  );
}

/** Ethereal mood - sparkles/glow */
export function EtherealMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="ethereal-mood-icon"
    >
      <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
      <path d="M5 3v4" />
      <path d="M3 5h4" />
      <path d="M19 17v4" />
      <path d="M17 19h4" />
    </svg>
  );
}

/** Professional mood - clean briefcase */
export function ProfessionalMoodIcon({ className, 'aria-label': ariaLabel, 'aria-hidden': ariaHidden = true }: FiboIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(defaultProps.className, className)}
      aria-label={ariaLabel}
      aria-hidden={ariaHidden}
      role={ariaLabel ? 'img' : undefined}
      data-testid="professional-mood-icon"
    >
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v3" />
      <path d="M12 12v4" />
      <path d="M2 12h20" />
    </svg>
  );
}

// ==================== Icon Component Map ====================

export const FIBO_ICONS = {
  // Lighting
  soft_light: SoftLightIcon,
  dramatic_light: DramaticLightIcon,
  golden_hour: GoldenHourIcon,
  overcast: OvercastIcon,
  neon_glow: NeonGlowIcon,
  rim_light: RimLightIcon,
  natural_daylight: NaturalDaylightIcon,
  low_key: LowKeyIcon,

  // Camera
  eye_level: EyeLevelIcon,
  low_angle: LowAngleIcon,
  high_angle: HighAngleIcon,
  dutch_angle: DutchAngleIcon,
  close_up: CloseUpIcon,
  wide_shot: WideShotIcon,
  cinematic: CinematicIcon,
  birds_eye: BirdsEyeIcon,

  // Mood
  dramatic_mood: DramaticMoodIcon,
  serene: SereneMoodIcon,
  energetic: EnergeticMoodIcon,
  mysterious: MysteriousMoodIcon,
  warm: WarmMoodIcon,
  cool: CoolMoodIcon,
  ethereal: EtherealMoodIcon,
  professional: ProfessionalMoodIcon,
} as const;

export type FiboIconName = keyof typeof FIBO_ICONS;

/** Dynamic icon renderer by name */
export function FiboIcon({
  name,
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
}: FiboIconProps & { name: FiboIconName }) {
  const IconComponent = FIBO_ICONS[name];
  if (!IconComponent) {
    console.warn(`Unknown FIBO icon: ${name}`);
    return null;
  }
  return <IconComponent className={className} aria-label={ariaLabel} aria-hidden={ariaHidden} />;
}
