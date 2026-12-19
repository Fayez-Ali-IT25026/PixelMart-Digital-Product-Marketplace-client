"use client"

import type { ReactNode } from "react"

import { motion, useReducedMotion } from "framer-motion"

type MotionRevealProps = {
  children: ReactNode
  className?: string
  delay?: number
  id?: string
}

/**
 * Subtle fade/slide reveal for sections and grids.
 * Renders without animation when the user prefers reduced motion.
 */
export function MotionReveal({ children, className, delay = 0, id }: MotionRevealProps) {
  const reduceMotion = useReducedMotion()

  if (reduceMotion) {
    return (
      <div id={id} className={className}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      id={id}
      className={className}
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
