interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'print'
  className?: string
}

const sizeMap = { sm: 'h-8', md: 'h-10', lg: 'h-20', print: 'h-9' }

export default function Logo({ size = 'md', className = '' }: LogoProps) {
  const h = sizeMap[size]
  return (
    <img
      src="/Logo.png"
      alt="Tapout Fitness"
      className={`${h} w-auto object-contain ${className}`}
      onError={(e) => {
        const el = e.currentTarget
        el.style.display = 'none'
        const fb = document.createElement('span')
        fb.textContent = 'TAPOUT FITNESS'
        fb.style.cssText = 'font-weight:800;letter-spacing:.05em;color:#00AEEF;font-family:Impact,Arial Narrow,sans-serif'
        el.parentNode?.insertBefore(fb, el)
      }}
    />
  )
}
