import { Check, ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'

export default function BruteSelectMenu({ id, label, options = [], value, onChange }) {
  const [open, setOpen] = useState(false)
  const [focusIndex, setFocusIndex] = useState(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const optionRefs = useRef([])
  const selectedIndex = Math.max(0, options.indexOf(value))

  useEffect(() => {
    if (!open) return undefined

    const handlePointerDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false)
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpen(false)
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  useEffect(() => {
    if (!open || focusIndex === null) return undefined
    const rafId = window.requestAnimationFrame(() => {
      optionRefs.current[focusIndex]?.focus()
    })
    return () => window.cancelAnimationFrame(rafId)
  }, [open, focusIndex])

  const chooseOption = (option) => {
    onChange(option)
    setOpen(false)
    triggerRef.current?.focus()
  }

  const moveFocus = (index, direction) => {
    const nextIndex = (index + direction + options.length) % options.length
    optionRefs.current[nextIndex]?.focus()
  }

  return (
    <div ref={rootRef} className="relative mt-1">
      <span id={`${id}-label`} className="sr-only">
        {label}
      </span>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-labelledby={`${id}-label`}
        onClick={() => setOpen((current) => !current)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            setFocusIndex(selectedIndex)
            setOpen(true)
          }
        }}
        className="flex min-h-10 w-full items-center justify-between gap-2 border-2 border-[#050505] bg-white px-3 py-2 text-left text-sm font-semibold text-[#050505] transition-colors hover:bg-[#F2F2EF] focus:outline-none focus:ring-2 focus:ring-[#B6FF00]"
      >
        <span className="min-w-0 truncate">{value}</span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-labelledby={`${id}-label`}
          className="absolute bottom-full left-0 z-[70] mb-1 max-h-[min(40vh,220px)] w-full overflow-y-auto border-2 border-[#050505] bg-white shadow-[4px_4px_0_#B6FF00]"
        >
          {options.map((option, index) => {
            const selected = option === value
            return (
              <button
                key={option}
                ref={(element) => {
                  optionRefs.current[index] = element
                }}
                type="button"
                role="option"
                aria-selected={selected}
                tabIndex={0}
                onClick={() => chooseOption(option)}
                onKeyDown={(event) => {
                  if (event.key === 'ArrowDown') {
                    event.preventDefault()
                    moveFocus(index, 1)
                  } else if (event.key === 'ArrowUp') {
                    event.preventDefault()
                    moveFocus(index, -1)
                  } else if (event.key === 'Home' || event.key === 'End') {
                    event.preventDefault()
                    const targetIndex = event.key === 'Home' ? 0 : options.length - 1
                    optionRefs.current[targetIndex]?.focus()
                  }
                }}
                className={`flex w-full items-center justify-between gap-2 border-b border-[#D6D6D2] px-3 py-2 text-left text-sm last:border-b-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#050505] ${
                  selected
                    ? 'bg-[#B6FF00] font-bold text-[#050505]'
                    : 'bg-white text-[#050505] hover:bg-[#E7E7E4]'
                }`}
              >
                <span>{option}</span>
                {selected && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
