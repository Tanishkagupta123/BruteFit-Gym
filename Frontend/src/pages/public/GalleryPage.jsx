import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import colorBarbellPullImg from '../../assets/images/color-barbell-pull.webp'
import colorBattleRopesImg from '../../assets/images/color-battle-ropes.webp'
import colorIndianDumbbellsImg from '../../assets/images/color-indian-dumbbells.webp'
import colorSquatRackImg from '../../assets/images/color-squat-rack.webp'
import colorTurfRacksImg from '../../assets/images/color-turf-racks.webp'
import galleryHeroWallballImg from '../../assets/images/gallery-hero-wallball.webp'
import serviceColorMobilityImg from '../../assets/images/service-color-mobility.webp'
import serviceColorStrengthImg from '../../assets/images/service-color-strength.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import { BruteColorBox, BruteHeroFrame, BruteKineticTicker } from '../../components/common/MotionPrimitives'
import { GALLERY_DEFAULTS_MARKER } from '../../data/siteGalleryAssets'
import { GALLERY_PHOTOS } from '../../data/publicPagesData'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'
import apiClient from '../../services/apiClient'

const PHOTO_MAP = {
  deadlift: colorBarbellPullImg,
  warehouse: colorTurfRacksImg,
  recovery: serviceColorMobilityImg,
  strengthWoman: colorSquatRackImg,
  hyrox: colorBattleRopesImg,
  ptCoed: serviceColorStrengthImg,
  ropes: colorIndianDumbbellsImg,
}

const PHOTO_POS_MAP = {
  deadlift: 'object-center',
  warehouse: 'object-center',
  recovery: 'object-[50%_18%]',
  strengthWoman: 'object-[50%_20%]',
  hyrox: 'object-[35%_25%]',
  ptCoed: 'object-[50%_18%]',
  ropes: 'object-[50%_15%]',
}

const CATEGORIES = ['ALL', 'STRENGTH', 'CONDITIONING', 'FACILITY', 'COACHING']

export default function GalleryPage() {
  const [category, setCategory] = useState('ALL')
  const [lightboxIdx, setLightboxIdx] = useState(-1)
  const [photos, setPhotos] = useState(GALLERY_PHOTOS)
  const [heroPhoto, setHeroPhoto] = useState({
    src: galleryHeroWallballImg,
    title: 'Athlete launching wall ball inside BRUTE FIT warehouse',
  })

  useEffect(() => {
    Promise.all([apiClient.get('/public/gallery/'), apiClient.get('/public/content/')]).then(([gallery, content]) => {
      const managed = content.data.some((item) => item.key === GALLERY_DEFAULTS_MARKER)
      const galleryHero = gallery.data.find((photo) => photo.tag === 'HERO')
      if (galleryHero) setHeroPhoto({ src: galleryHero.image_url, title: galleryHero.title })
      else if (managed || Array.isArray(gallery.data)) setHeroPhoto(null)
      if (Array.isArray(gallery.data)) setPhotos(gallery.data.filter((photo) => photo.tag !== 'HERO').map((photo) => ({
        ...photo, src: photo.image_url, category: photo.tag || 'FACILITY', zone: 'BRUTE|FIT FACILITY',
        imageKey: null, span: 'lg:col-span-4', caption: '',
      })))
    }).catch(() => {})
  }, [])

  const filteredPhotos = useMemo(() => {
    if (category === 'ALL') return photos
    return photos.filter((p) => p.category === category)
  }, [category, photos])

  const activePhoto = lightboxIdx >= 0 ? filteredPhotos[lightboxIdx] : null

  const stepPhoto = (delta) => {
    if (!filteredPhotos.length) return
    setLightboxIdx((prev) => (prev + delta + filteredPhotos.length) % filteredPhotos.length)
  }

  return (
    <div className="w-full min-w-0 overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO BANNER */}
      <section className="border-b-4 border-[#050505] bg-[#050505]">
        <div className="mx-auto grid w-full grid-cols-1 items-center gap-8 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-12 lg:px-8 lg:py-14">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE_INDUSTRIAL }}
            className="space-y-5 lg:col-span-6"
          >
            <div className="inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              05 / INSIDE THE IRON CAGE
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-7xl lg:text-[84px]">
              RAW IRON
              <br />
              <span className="text-[#B6FF00]">ARCHIVE.</span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#E7E7E4]">
              Unfiltered monochrome frames straight from our power cages, Olympic platforms, and conditioning turf. Click any frame to inspect full screen.
            </p>
          </motion.div>

          {heroPhoto ? (
            <BruteHeroFrame
              src={heroPhoto.src}
              alt={heroPhoto.title}
              badgeLeft="THE CAGE // ARCHIVE"
              badgeRight="RAW MONOCHROME"
              heightClass="h-[340px]"
              offset={20}
            />
          ) : (
            <div className="flex h-[340px] items-center justify-center border-4 border-[#B6FF00] bg-[#141414] font-condensed text-sm font-bold uppercase tracking-widest text-[#B6FF00] lg:col-span-6">
              GALLERY HERO PHOTO HIDDEN
            </div>
          )}
        </div>

        {/* Category Filter Strip */}
        <div className="border-t-4 border-[#050505] bg-[#B6FF00] px-4 py-3.5 text-[#050505] sm:px-6 lg:px-8">
          <div className="mx-auto flex w-full flex-wrap items-center justify-between gap-3 sm:gap-4">
            <span className="font-display text-xl uppercase sm:text-2xl">GALLERY CATEGORY:</span>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => {
                      setCategory(cat)
                      setLightboxIdx(-1)
                    }}
                    className={`relative border-2 border-[#050505] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-wider transition-colors ${
                      active ? 'text-[#B6FF00]' : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#E7E7E4]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="gallery-filter-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 bg-[#050505]"
                      />
                    )}
                    <span className="relative z-10">{cat}</span>
                  </button>
                )
              })}
            </div>
          </div>
        </div>
        <BruteKineticTicker />
      </section>

      {/* 2. MOSAIC PHOTO GRID */}
      <section className="border-b-4 border-[#050505] bg-concrete py-12 text-[#050505] lg:py-16">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <motion.div layout className="grid auto-rows-[230px] grid-cols-1 gap-5 sm:auto-rows-[260px] sm:grid-cols-2 lg:auto-rows-[280px] lg:grid-cols-12">
            <AnimatePresence mode="popLayout">
              {filteredPhotos.map((item, idx) => (
                <motion.button
                  key={item.id}
                  type="button"
                  layout
                  data-cursor="media"
                  initial={{ opacity: 0, scale: 0.94, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ duration: 0.38, delay: Math.min(idx * 0.06, 0.25), ease: EASE_INDUSTRIAL }}
                  whileHover={{ x: -3, y: -5 }}
                  onClick={() => setLightboxIdx(idx)}
                  className={`group relative ${category === 'ALL' ? item.span : 'col-span-1 lg:col-span-4'} overflow-hidden border-4 border-[#050505] bg-[#050505] text-left shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[9px_9px_0_#B6FF00]`}
                >
                  <BruteColorBox className="h-full w-full">
                    <img
                      src={item.src || PHOTO_MAP[item.imageKey]}
                      alt={item.title}
                      className={`brute-color-img h-full w-full object-cover ${PHOTO_POS_MAP[item.imageKey] || 'object-center'} group-hover:scale-110`}
                    />
                  </BruteColorBox>

                  <span className="absolute left-3 top-3 border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-xs font-bold uppercase text-[#050505] transition-colors duration-200 group-hover:bg-[#050505] group-hover:text-[#B6FF00]">
                    {item.category}
                  </span>

                  <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center border-2 border-[#050505] bg-[#FFFFFF] text-[#050505] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                    <Maximize2 className="h-4 w-4" />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 flex items-end justify-between border-t-4 border-[#050505] bg-[#E7E7E4] px-4 py-3 translate-y-full transition-transform duration-300 ease-out group-hover:translate-y-0">
                    <div>
                      <div className="font-display text-2xl uppercase leading-none text-[#050505]">
                        {item.title}
                      </div>
                      <div className="font-condensed text-[11px] font-bold uppercase text-[#292929]">
                        {item.zone}
                      </div>
                    </div>
                    <span className="flex h-8 w-8 items-center justify-center border-2 border-[#050505] bg-[#B6FF00] text-[#050505]">
                      <ArrowUpRight className="h-4 w-4 stroke-[2.5]" />
                    </span>
                  </div>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
          {filteredPhotos.length === 0 && (
            <div className="mt-5 border-4 border-[#050505] bg-[#FFFFFF] p-8 text-center shadow-[5px_5px_0_#050505]">
              <h2 className="font-display text-2xl uppercase">GALLERY EMPTY</h2>
              <p className="mt-1 text-sm text-[#525252]">New club photos will appear here.</p>
            </div>
          )}
        </div>
      </section>

      {/* Lightbox Modal */}
      <BruteModal
        isOpen={Boolean(activePhoto)}
        title={activePhoto?.title || ''}
        subtitle={activePhoto ? `${activePhoto.category} • ${activePhoto.zone}` : ''}
        onClose={() => setLightboxIdx(-1)}
      >
        {activePhoto && (
          <div className="space-y-4">
            <div className="aspect-video w-full overflow-hidden border-4 border-[#050505] bg-[#050505]">
              <img
                src={activePhoto.src || PHOTO_MAP[activePhoto.imageKey]}
                alt={activePhoto.title}
                className="h-full w-full object-contain contrast-105"
              />
            </div>
            <p className="text-sm font-medium text-[#292929]">{activePhoto.caption}</p>
            <div className="flex items-center justify-between border-t-2 border-[#050505] pt-4">
              <div className="flex gap-2">
                <BruteButton variant="outlineDark" size="sm" onClick={() => stepPhoto(-1)}>
                  <ChevronLeft className="h-4 w-4" />
                  <span>PREV</span>
                </BruteButton>
                <BruteButton variant="outlineDark" size="sm" onClick={() => stepPhoto(1)}>
                  <span>NEXT</span>
                  <ChevronRight className="h-4 w-4" />
                </BruteButton>
              </div>
              <BruteButton variant="lime" size="sm" onClick={() => setLightboxIdx(-1)}>
                CLOSE
              </BruteButton>
            </div>
          </div>
        )}
      </BruteModal>
    </div>
  )
}
