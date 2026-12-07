import { motion } from 'framer-motion'
import { CheckCircle2, Image as ImageIcon, Plus, Save, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useState } from 'react'
import aboutWarehouseImg from '../../assets/images/about-warehouse.webp'
import galleryKettlebellImg from '../../assets/images/gallery-kettlebell.webp'
import galleryRopesImg from '../../assets/images/gallery-ropes.webp'
import gallerySquatImg from '../../assets/images/gallery-squat.webp'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import { INITIAL_ADMIN_BANNERS } from '../../data/adminPortalData'
import { SERVICES_CATALOG, TRAINERS_ROSTER } from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export function GymAdminTrainersPage() {
  const { pushToast } = useAppContext()
  const [coaches, setCoaches] = useState(TRAINERS_ROSTER)
  const [addOpen, setAddOpen] = useState(false)
  const [coachName, setCoachName] = useState('')
  const [coachRole, setCoachRole] = useState('STRENGTH COACH')

  const handleAdd = (e) => {
    e.preventDefault()
    setCoaches((prev) => [
      {
        id: `coach-${Date.now()}`,
        name: coachName.trim().toUpperCase(),
        role: coachRole.trim().toUpperCase(),
        discipline: 'PERSONAL COACHING',
        category: 'STRENGTH',
        exp: '6+ YEARS EXP',
        spec: '1-ON-1 FORM SPEC',
        bio: 'Club strength and biomechanics specialist added via Gym Admin Console.',
      },
      ...prev,
    ])
    pushToast(`COACH ADDED TO ROSTER — ${coachName.trim().toUpperCase()}`)
    setAddOpen(false)
    setCoachName('')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            COACHING ROSTER SYNCED WITH PUBLIC WEBSITE
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            TRAINERS ({coaches.length})
          </h1>
        </div>
        <BruteButton variant="lime" angled onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>ADD COACH</span>
        </BruteButton>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {coaches.map((coach, idx) => (
          <motion.div
            key={coach.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -4 }}
            className="flex flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div>
              <div className="flex items-center justify-between border-b-2 border-[#050505] pb-2">
                <span className="bg-[#050505] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#B6FF00]">
                  {coach.role}
                </span>
                <span className="font-condensed text-xs font-bold text-[#292929]">{coach.exp}</span>
              </div>
              <h2 className="mt-3 font-display text-3xl uppercase">{coach.name}</h2>
              <p className="mt-2 text-xs text-[#292929]">{coach.bio}</p>
            </div>
            <div className="mt-4 flex items-center justify-between border-t-2 border-[#D6D6D2] pt-3">
              <StatusBadge status="ACTIVE" />
              <BruteButton
                size="sm"
                variant="outlineDark"
                onClick={() => pushToast(`${coach.name} SCHEDULE SYNCED`)}
              >
                SYNC SLOTS
              </BruteButton>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal isOpen={addOpen} title="ADD NEW COACH" onClose={() => setAddOpen(false)}>
        <form onSubmit={handleAdd} className="space-y-4">
          <BruteInput
            id="ga-coach-name"
            label="Coach Name"
            required
            value={coachName}
            onChange={(e) => setCoachName(e.target.value)}
            placeholder="Siddharth Verma"
          />
          <BruteInput
            id="ga-coach-role"
            label="Specialty Role"
            required
            value={coachRole}
            onChange={(e) => setCoachRole(e.target.value)}
          />
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => setAddOpen(false)}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime">
              ADD TO ROSTER
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

export function GymAdminServicesPage() {
  const { pushToast } = useAppContext()
  const [services, setServices] = useState(SERVICES_CATALOG)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          TRAINING PROGRAMS &amp; FLOOR DISCIPLINES
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">
          CLUB SERVICES ({services.length})
        </h1>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {services.map((srv, idx) => (
          <motion.div
            key={srv.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.06, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -4 }}
            className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div className="flex items-center justify-between">
              <span className="border-2 border-[#050505] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase">
                {srv.category} • {srv.duration}
              </span>
              <StatusBadge status="ACTIVE" />
            </div>
            <h2 className="mt-3 font-display text-3xl uppercase">{srv.title}</h2>
            <p className="mt-2 text-sm text-[#292929]">{srv.summary}</p>
            <div className="mt-4 flex justify-between border-t-2 border-[#D6D6D2] pt-3">
              <span className="font-condensed text-xs font-bold text-[#292929]">{srv.scheduleNote}</span>
              <button
                type="button"
                onClick={() => {
                  setServices((prev) => prev.map((x) => x))
                  pushToast(`PUBLISHED ${srv.title} TO WEBSITE`)
                }}
                className="font-condensed text-xs font-bold uppercase underline hover:bg-[#B6FF00]"
              >
                PUBLISH UPDATE
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function GymAdminGalleryPage() {
  const { pushToast } = useAppContext()
  const [photos, setPhotos] = useState([
    { id: 'g1', title: 'POWER RACK FLOOR', tag: 'STRENGTH', src: gallerySquatImg },
    { id: 'g2', title: 'BATTLE ROPES TURF', tag: 'HIIT', src: galleryRopesImg },
    { id: 'g3', title: 'KETTLEBELL CONDITIONING', tag: 'METCON', src: galleryKettlebellImg },
    { id: 'g4', title: 'THE CAGE INTERIOR', tag: 'FACILITY', src: aboutWarehouseImg },
  ])

  const handleRemove = (id) => {
    setPhotos((prev) => prev.filter((p) => p.id !== id))
    pushToast('PHOTO REMOVED FROM GALLERY', 'dark')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            PUBLIC GALLERY &amp; HOMEPAGE MOSAIC ASSETS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            GALLERY MANAGER ({photos.length})
          </h1>
        </div>
        <BruteButton
          variant="lime"
          angled
          onClick={() => pushToast('GALLERY UPLOAD QUEUED — READY FOR MEDIA API')}
        >
          <ImageIcon className="h-4 w-4" />
          <span>UPLOAD PHOTO</span>
        </BruteButton>
      </motion.div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {photos.map((photo, idx) => (
          <motion.div
            key={photo.id}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.4, delay: idx * 0.07, ease: EASE_INDUSTRIAL }}
            whileHover={{ y: -4 }}
            className="group overflow-hidden border-4 border-[#050505] bg-[#FFFFFF] shadow-[5px_5px_0_#050505] transition-shadow hover:shadow-[8px_8px_0_#B6FF00]"
          >
            <div className="relative h-44 overflow-hidden bg-[#050505]">
              <img
                src={photo.src}
                alt={photo.title}
                className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-500 group-hover:scale-110"
              />
              <span className="absolute left-2.5 top-2.5 bg-[#B6FF00] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#050505]">
                {photo.tag}
              </span>
            </div>
            <div className="flex items-center justify-between p-3.5">
              <span className="font-condensed text-sm font-bold uppercase">{photo.title}</span>
              <button
                type="button"
                onClick={() => handleRemove(photo.id)}
                className="border-2 border-[#050505] p-1.5 hover:bg-[#B6FF00]"
                aria-label={`Delete ${photo.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export function GymAdminCmsPage() {
  const { pushToast } = useAppContext()
  const [headline, setHeadline] = useState('BUILT BY DISCIPLINE.')
  const [subcopy, setSubcopy] = useState('No excuses. Just raw progress and elite coaching.')
  const [aboutText, setAboutText] = useState(
    'Raw training philosophy built on iron, grit, and measurable progression.',
  )

  const handleSave = (e) => {
    e.preventDefault()
    pushToast('WEBSITE CMS COPY PUBLISHED LIVE')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          PUBLIC LANDING CONTENT CONTROLS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">WEBSITE CMS</h1>
      </motion.div>

      <motion.form
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, delay: 0.08, ease: EASE_INDUSTRIAL }}
        onSubmit={handleSave}
        className="space-y-5 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <BruteInput
          id="cms-headline"
          label="Hero Primary Headline"
          value={headline}
          onChange={(e) => setHeadline(e.target.value)}
          required
        />
        <BruteInput
          id="cms-subcopy"
          label="Hero Subtitle"
          value={subcopy}
          onChange={(e) => setSubcopy(e.target.value)}
          required
        />
        <div>
          <label
            htmlFor="cms-about"
            className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]"
          >
            ABOUT SECTION MANIFESTO
          </label>
          <textarea
            id="cms-about"
            rows={4}
            value={aboutText}
            onChange={(e) => setAboutText(e.target.value)}
            className="mt-1.5 w-full border-[3px] border-[#050505] bg-[#FFFFFF] p-3 text-sm font-medium focus:outline-none focus:shadow-[4px_4px_0_#B6FF00]"
          />
        </div>
        <BruteButton type="submit" variant="lime" size="lg" angled>
          <Save className="h-4 w-4 stroke-[2.5]" />
          <span>PUBLISH CMS CHANGES</span>
        </BruteButton>
      </motion.form>
    </div>
  )
}

export function GymAdminBannersPage() {
  const { pushToast } = useAppContext()
  const [banners, setBanners] = useState(INITIAL_ADMIN_BANNERS)

  const toggleBanner = (id) => {
    setBanners((prev) => prev.map((b) => (b.id === id ? { ...b, active: !b.active } : b)))
    pushToast('BANNER VISIBILITY UPDATED')
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: EASE_INDUSTRIAL }}
        className="border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]"
      >
        <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
          HERO CALLOUTS &amp; PROMO RIBBONS
        </div>
        <h1 className="mt-1 font-display text-4xl uppercase leading-none">BANNER MANAGEMENT</h1>
      </motion.div>

      <div className="space-y-4">
        {banners.map((b, idx) => (
          <motion.div
            key={b.id}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: idx * 0.07, ease: EASE_INDUSTRIAL }}
            whileHover={{ x: -3, y: -3 }}
            className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505] transition-shadow hover:shadow-[7px_7px_0_#B6FF00]"
          >
            <div className="flex items-start gap-3">
              <SlidersHorizontal className="mt-1 h-5 w-5 shrink-0" />
              <div>
                <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
                  {b.placement}
                </div>
                <div className="font-display text-2xl uppercase">{b.title}</div>
                <div className="text-xs font-bold text-[#292929]">CTA: {b.cta}</div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <StatusBadge status={b.active ? 'ACTIVE' : 'EXPIRED'} />
              <BruteButton
                size="sm"
                variant={b.active ? 'black' : 'lime'}
                onClick={() => toggleBanner(b.id)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{b.active ? 'DISABLE' : 'ENABLE'}</span>
              </BruteButton>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
