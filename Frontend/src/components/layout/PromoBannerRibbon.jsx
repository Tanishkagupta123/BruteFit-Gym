import { Megaphone, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import apiClient from '../../services/apiClient'

const DISMISS_KEY = 'brutefit_dismissed_banner'

export default function PromoBannerRibbon() {
  const [banner, setBanner] = useState(null)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    apiClient.get('/public/banners/')
      .then(({ data }) => {
        const active = (Array.isArray(data) ? data : []).filter((item) => item.active !== false)
        const hero = active.find((item) => /HERO|HOME|TOP/i.test(item.placement || '')) || active[0]
        if (!hero) return
        setBanner(hero)
        try {
          setDismissed(localStorage.getItem(DISMISS_KEY) === String(hero.id))
        } catch {
          setDismissed(false)
        }
      })
      .catch(() => {})
  }, [])

  if (!banner || dismissed) return null

  const handleDismiss = () => {
    setDismissed(true)
    try {
      localStorage.setItem(DISMISS_KEY, String(banner.id))
    } catch {
      /* storage unavailable — dismiss for this session only */
    }
  }

  return (
    <div className="relative z-30 border-b-2 border-[#050505] bg-[#B6FF00] text-[#050505]">
      <div className="mx-auto flex w-full max-w-[1500px] items-center justify-center gap-3 px-10 py-2 text-center">
        <Megaphone className="hidden h-4 w-4 shrink-0 sm:block" aria-hidden="true" />
        <p className="font-condensed text-xs font-bold uppercase tracking-wider sm:text-sm">
          {banner.title}
          {banner.cta ? (
            <span className="ml-2 border-2 border-[#050505] bg-[#050505] px-2 py-0.5 text-[10px] font-bold text-[#B6FF00]">
              {banner.cta}
            </span>
          ) : null}
        </p>
      </div>
      <button
        type="button"
        onClick={handleDismiss}
        aria-label="Dismiss promotion"
        className="absolute right-3 top-1/2 -translate-y-1/2 border-2 border-[#050505] bg-[#FFFFFF] p-1 transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
      >
        <X className="h-3 w-3 stroke-[3]" />
      </button>
    </div>
  )
}
