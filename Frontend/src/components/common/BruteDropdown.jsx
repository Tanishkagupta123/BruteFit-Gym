import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function BruteDropdown({ label, items = [], onSelect, align = 'right' }) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false)
      }
    }
    document.addEventListener('pointerdown', handleOutside)
    return () => document.removeEventListener('pointerdown', handleOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 border-2 border-[#FFFFFF] bg-[#050505] px-3.5 py-2 font-condensed text-xs font-bold uppercase tracking-wider text-[#FFFFFF] hover:border-[#B6FF00] hover:text-[#B6FF00]"
      >
        <span>{label}</span>
        <ChevronDown className="h-3.5 w-3.5" />
      </button>

      {open && (
        <div
          className={`absolute top-full z-50 mt-2 min-w-[200px] border-4 border-[#050505] bg-[#FFFFFF] text-[#050505] shadow-[5px_5px_0_#050505] ${
            align === 'left' ? 'left-0' : 'right-0'
          }`}
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                setOpen(false)
                onSelect?.(item)
              }}
              className="flex w-full items-center justify-between border-b-2 border-[#D6D6D2] px-4 py-2.5 text-left font-condensed text-xs font-bold uppercase tracking-wider last:border-b-0 hover:bg-[#B6FF00]"
            >
              <span>{item.label}</span>
              {item.tag && (
                <span className="bg-[#050505] px-1.5 py-0.5 text-[10px] text-[#B6FF00]">
                  {item.tag}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
