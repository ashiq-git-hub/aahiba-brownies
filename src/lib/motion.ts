/**
 * Unified Motion Language for Aahiba Brownies.
 * Controlled Apple-inspired easing & timings that respect reduced-motion preferences.
 */

export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export const MOTION_TIMING = {
  micro: 0.18,
  hover: 0.22,
  drawer: 0.3,
  entrance: 0.55,
} as const;

export const SPRING_TACTILE = {
  type: "spring" as const,
  stiffness: 420,
  damping: 34,
  mass: 0.8,
};
