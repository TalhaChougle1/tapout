import { motion, HTMLMotionProps } from 'framer-motion'
import { ReactNode } from 'react'

interface CardProps extends Omit<HTMLMotionProps<'div'>, 'children'> {
  children: ReactNode
  hover?: boolean
  className?: string
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

const paddingMap = { none: '', sm: 'p-3', md: 'p-4 sm:p-5', lg: 'p-5 sm:p-6' }

export default function Card({ children, hover = false, className = '', padding = 'md', ...rest }: CardProps) {
  return (
    <motion.div
      className={`card transition-all duration-200 ${hover ? 'card-hover cursor-pointer' : ''} ${paddingMap[padding]} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
