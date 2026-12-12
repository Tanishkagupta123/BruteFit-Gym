import { motion } from 'framer-motion'
import { CheckCircle2, Download, Image as ImageIcon, Plus, Save, SlidersHorizontal, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import { INITIAL_ADMIN_BANNERS } from '../../data/adminPortalData'
import { SERVICES_CATALOG, TRAINERS_ROSTER } from '../../data/publicPagesData'
import { GALLERY_DEFAULTS_MARKER, SITE_GALLERY_DEFAULTS } from '../../data/siteGalleryAssets'
import { useAppContext } from '../../hooks/useAppContext'
import apiClient from '../../services/apiClient'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

const EMPTY_TRAINER_FORM = {
  name: '',
  specialty: 'STRENGTH COACH',
  discipline: '',
  category: '',
  experience: '',
  bio: '',
  imageUrl: '',
  bookingSlots: '',
  active: true,
}

let galleryBootstrapPromise = null

function trainerToForm(coach) {
  return {
    name: coach.name || '',
    specialty: coach.specialty || '',
    discipline: coach.discipline || '',
    category: coach.category || '',
    experience: coach.experience || '',
    bio: coach.bio || '',
    imageUrl: coach.image_url || '',
    bookingSlots: Array.isArray(coach.booking_slots) ? coach.booking_slots.join(', ') : '',
    active: coach.active !== false,
  }
}

export function GymAdminTrainersPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [coaches, setCoaches] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_TRAINER_FORM)

  useEffect(() => {
    apiClient.get('/admin/trainers/').then(async ({ data }) => {
      const rows = data.length ? data : await Promise.all(TRAINERS_ROSTER.map((coach) => apiClient.post('/admin/trainers/', {
        name: coach.name, specialty: coach.role, discipline: coach.discipline, category: coach.category,
        experience: coach.exp, image_key: coach.imageKey, booking_slots: coach.nextSlots, bio: coach.bio, active: true,
      }).then((response) => response.data)))
      setCoaches(rows.map((coach) => ({ ...coach, role: coach.specialty || coach.role || 'COACH', exp: coach.experience || coach.exp || '' })))
    }).catch(() => pushToast('COULD NOT LOAD TRAINERS', 'dark'))
  }, [pushToast])

  const openAdd = () => {
    setEditTarget(null)
    setForm(EMPTY_TRAINER_FORM)
    setModalOpen(true)
  }

  const openEdit = (coach) => {
    setEditTarget(coach)
    setForm(trainerToForm(coach))
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name.trim().toUpperCase(),
      specialty: form.specialty.trim().toUpperCase(),
      discipline: form.discipline.trim(),
      category: form.category.trim().toUpperCase(),
      experience: form.experience.trim(),
      bio: form.bio.trim(),
      image_url: form.imageUrl.trim(),
      booking_slots: form.bookingSlots.split(',').map((slot) => slot.trim()).filter(Boolean),
      active: form.active,
    }
    try {
      if (editTarget) {
        const { data } = await apiClient.patch(`/admin/trainers/${editTarget.id}/`, payload)
        setCoaches((prev) => prev.map((coach) => (coach.id === editTarget.id
          ? { ...data, role: data.specialty, exp: data.experience || '' }
          : coach)))
        pushToast(`COACH UPDATED: ${data.name}`)
      } else {
        const { data } = await apiClient.post('/admin/trainers/', payload)
        setCoaches((prev) => [{ ...data, role: data.specialty, exp: data.experience || '' }, ...prev])
        pushToast(`COACH ADDED TO ROSTER: ${data.name}`)
      }
      setModalOpen(false)
      setEditTarget(null)
      setForm(EMPTY_TRAINER_FORM)
    } catch (error) {
      pushToast(error.response?.data?.name?.[0] || 'COACH COULD NOT BE SAVED', 'dark')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (coach) => {
    try {
      const { data } = await apiClient.patch(`/admin/trainers/${coach.id}/`, { active: !coach.active })
      setCoaches((prev) => prev.map((item) => (item.id === coach.id ? { ...item, active: data.active } : item)))
      pushToast(`${coach.name} ${data.active ? 'PUBLISHED TO WEBSITE' : 'HIDDEN FROM WEBSITE'}`)
    } catch {
      pushToast('COACH STATUS COULD NOT BE SAVED', 'dark')
    }
  }

  const removeCoach = async (coach) => {
    if (!(await requestConfirm({ title: 'Remove this coach?', message: `Remove ${coach.name} from the coaching roster?`, confirmLabel: 'REMOVE' }))) return
    try {
      await apiClient.delete(`/admin/trainers/${coach.id}/`)
      setCoaches((prev) => prev.filter((item) => item.id !== coach.id))
      pushToast('COACH REMOVED FROM ROSTER', 'dark')
    } catch {
      pushToast('COACH COULD NOT BE REMOVED', 'dark')
    }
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
        <BruteButton variant="lime" angled onClick={openAdd}>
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
              {Array.isArray(coach.booking_slots) && coach.booking_slots.length > 0 && (
                <p className="mt-2 font-condensed text-[11px] font-bold uppercase text-[#292929]">
                  SLOTS: {coach.booking_slots.join(' • ')}
                </p>
              )}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#D6D6D2] pt-3">
              <StatusBadge status={coach.active ? 'ACTIVE' : 'INACTIVE'} />
              <div className="flex items-center gap-2">
                <BruteButton size="sm" variant="outlineDark" onClick={() => openEdit(coach)}>
                  EDIT
                </BruteButton>
                <BruteButton size="sm" variant={coach.active ? 'black' : 'lime'} onClick={() => toggleActive(coach)}>
                  {coach.active ? 'HIDE' : 'PUBLISH'}
                </BruteButton>
                <button
                  type="button"
                  onClick={() => removeCoach(coach)}
                  className="border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
                  aria-label={`Delete ${coach.name}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal
        isOpen={modalOpen}
        title={editTarget ? `EDIT COACH: ${editTarget.name}` : 'ADD NEW COACH'}
        subtitle="SYNCED TO PUBLIC TRAINERS PAGE"
        onClose={() => { setModalOpen(false); setEditTarget(null) }}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="ga-coach-name"
              label="Coach Name"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Siddharth Verma"
            />
            <BruteInput
              id="ga-coach-role"
              label="Specialty Role"
              required
              value={form.specialty}
              onChange={(e) => setForm((prev) => ({ ...prev, specialty: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="ga-coach-category"
              label="Category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              placeholder="STRENGTH"
            />
            <BruteInput
              id="ga-coach-experience"
              label="Experience"
              value={form.experience}
              onChange={(e) => setForm((prev) => ({ ...prev, experience: e.target.value }))}
              placeholder="8+ YEARS"
            />
          </div>
          <BruteInput
            id="ga-coach-discipline"
            label="Discipline"
            value={form.discipline}
            onChange={(e) => setForm((prev) => ({ ...prev, discipline: e.target.value }))}
            placeholder="Powerlifting & Olympic Lifts"
          />
          <BruteInput
            id="ga-coach-slots"
            label="Booking Slots (comma separated)"
            value={form.bookingSlots}
            onChange={(e) => setForm((prev) => ({ ...prev, bookingSlots: e.target.value }))}
            placeholder="MON 07:00, WED 18:00, SAT 09:00"
          />
          <BruteInput
            id="ga-coach-image"
            label="Photo URL (optional)"
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
            placeholder="https://..."
          />
          <div>
            <label htmlFor="ga-coach-bio" className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]">
              BIO
            </label>
            <textarea
              id="ga-coach-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm((prev) => ({ ...prev, bio: e.target.value }))}
              className="mt-1.5 w-full border-[3px] border-[#050505] bg-[#FFFFFF] p-3 text-sm font-medium focus:outline-none focus:shadow-[4px_4px_0_#B6FF00]"
            />
          </div>
          <label className="flex items-center gap-2 font-condensed text-xs font-bold uppercase">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
            />
            Publish to public website
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => { setModalOpen(false); setEditTarget(null) }}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" disabled={saving}>
              {saving ? 'SAVING…' : editTarget ? 'SAVE COACH' : 'ADD TO ROSTER'}
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

const EMPTY_SERVICE_FORM = {
  name: '',
  category: 'STRENGTH',
  description: '',
  duration: '',
  scheduleNote: '',
  intensity: '',
  imageUrl: '',
  features: '',
  active: true,
}

export function GymAdminServicesPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [services, setServices] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_SERVICE_FORM)

  useEffect(() => {
    apiClient.get('/admin/services/').then(async ({ data }) => {
      const rows = data.length ? data : await Promise.all(SERVICES_CATALOG.map((service) => apiClient.post('/admin/services/', {
        name: service.title, category: service.category, description: service.summary, duration: service.duration,
        schedule_note: service.scheduleNote, intensity: service.intensity, image_key: service.imageKey,
        features: service.features, active: true,
      }).then((response) => response.data)))
      setServices(rows.map((service) => ({
        ...service, title: service.name, summary: service.description, duration: service.duration || '',
        scheduleNote: service.schedule_note || '',
      })))
    }).catch(() => pushToast('COULD NOT LOAD SERVICES', 'dark'))
  }, [pushToast])

  const openAdd = () => {
    setEditTarget(null)
    setForm(EMPTY_SERVICE_FORM)
    setModalOpen(true)
  }

  const openEdit = (service) => {
    setEditTarget(service)
    setForm({
      name: service.name || '',
      category: service.category || '',
      description: service.description || '',
      duration: service.duration || '',
      scheduleNote: service.schedule_note || '',
      intensity: service.intensity || '',
      imageUrl: service.image_url || '',
      features: Array.isArray(service.features) ? service.features.join(', ') : '',
      active: service.active !== false,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name.trim(),
      category: form.category.trim().toUpperCase(),
      description: form.description.trim(),
      duration: form.duration.trim(),
      schedule_note: form.scheduleNote.trim(),
      intensity: form.intensity.trim().toUpperCase(),
      image_url: form.imageUrl.trim(),
      features: form.features.split(',').map((item) => item.trim()).filter(Boolean),
      active: form.active,
    }
    try {
      if (editTarget) {
        const { data } = await apiClient.patch(`/admin/services/${editTarget.id}/`, payload)
        setServices((prev) => prev.map((item) => (item.id === editTarget.id
          ? { ...data, title: data.name, summary: data.description, scheduleNote: data.schedule_note || '' }
          : item)))
        pushToast(`SERVICE UPDATED: ${data.name}`)
      } else {
        const { data } = await apiClient.post('/admin/services/', payload)
        setServices((prev) => [{ ...data, title: data.name, summary: data.description, scheduleNote: data.schedule_note || '' }, ...prev])
        pushToast(`SERVICE CREATED: ${data.name}`)
      }
      setModalOpen(false)
      setEditTarget(null)
      setForm(EMPTY_SERVICE_FORM)
    } catch (error) {
      pushToast(error.response?.data?.name?.[0] || 'SERVICE COULD NOT BE SAVED', 'dark')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (service) => {
    try {
      const { data } = await apiClient.patch(`/admin/services/${service.id}/`, { active: !service.active })
      setServices((prev) => prev.map((item) => (item.id === service.id ? { ...item, active: data.active } : item)))
      pushToast(`${service.title} ${data.active ? 'PUBLISHED TO WEBSITE' : 'HIDDEN FROM WEBSITE'}`)
    } catch {
      pushToast('SERVICE UPDATE COULD NOT BE SAVED', 'dark')
    }
  }

  const removeService = async (service) => {
    if (!(await requestConfirm({ title: 'Delete this service?', message: `Delete ${service.title}? It will be removed from the public website.` }))) return
    try {
      await apiClient.delete(`/admin/services/${service.id}/`)
      setServices((prev) => prev.filter((item) => item.id !== service.id))
      pushToast('SERVICE DELETED', 'dark')
    } catch {
      pushToast('SERVICE COULD NOT BE DELETED', 'dark')
    }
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
            TRAINING PROGRAMS &amp; FLOOR DISCIPLINES
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">
            CLUB SERVICES ({services.length})
          </h1>
        </div>
        <BruteButton variant="lime" angled onClick={openAdd}>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>ADD SERVICE</span>
        </BruteButton>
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
              <StatusBadge status={srv.active ? 'ACTIVE' : 'INACTIVE'} />
            </div>
            <h2 className="mt-3 font-display text-3xl uppercase">{srv.title}</h2>
            <p className="mt-2 text-sm text-[#292929]">{srv.summary}</p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t-2 border-[#D6D6D2] pt-3">
              <span className="font-condensed text-xs font-bold text-[#292929]">{srv.scheduleNote}</span>
              <div className="flex items-center gap-2">
                <BruteButton size="sm" variant="outlineDark" onClick={() => openEdit(srv)}>
                  EDIT
                </BruteButton>
                <BruteButton size="sm" variant={srv.active ? 'black' : 'lime'} onClick={() => toggleActive(srv)}>
                  {srv.active ? 'HIDE' : 'PUBLISH'}
                </BruteButton>
                <button
                  type="button"
                  onClick={() => removeService(srv)}
                  className="border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
                  aria-label={`Delete ${srv.title}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal
        isOpen={modalOpen}
        title={editTarget ? `EDIT SERVICE: ${editTarget.title}` : 'ADD CLUB SERVICE'}
        subtitle="SYNCED TO PUBLIC SERVICES PAGE"
        onClose={() => { setModalOpen(false); setEditTarget(null) }}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="ga-svc-name"
              label="Service Name"
              required
              value={form.name}
              onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="Strength & Conditioning"
            />
            <BruteInput
              id="ga-svc-category"
              label="Category"
              value={form.category}
              onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              placeholder="STRENGTH"
            />
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <BruteInput
              id="ga-svc-duration"
              label="Duration"
              value={form.duration}
              onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
              placeholder="60 MIN"
            />
            <BruteInput
              id="ga-svc-intensity"
              label="Intensity"
              value={form.intensity}
              onChange={(e) => setForm((prev) => ({ ...prev, intensity: e.target.value }))}
              placeholder="HIGH"
            />
          </div>
          <BruteInput
            id="ga-svc-schedule"
            label="Schedule Note"
            value={form.scheduleNote}
            onChange={(e) => setForm((prev) => ({ ...prev, scheduleNote: e.target.value }))}
            placeholder="MON–SAT • 6 AM & 7 PM"
          />
          <BruteInput
            id="ga-svc-image"
            label="Photo URL (optional)"
            type="url"
            value={form.imageUrl}
            onChange={(e) => setForm((prev) => ({ ...prev, imageUrl: e.target.value }))}
            placeholder="https://..."
          />
          <div>
            <label htmlFor="ga-svc-description" className="block font-condensed text-xs font-bold uppercase tracking-wider text-[#050505]">
              DESCRIPTION
            </label>
            <textarea
              id="ga-svc-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm((prev) => ({ ...prev, description: e.target.value }))}
              className="mt-1.5 w-full border-[3px] border-[#050505] bg-[#FFFFFF] p-3 text-sm font-medium focus:outline-none focus:shadow-[4px_4px_0_#B6FF00]"
            />
          </div>
          <BruteInput
            id="ga-svc-features"
            label="Features (comma separated)"
            value={form.features}
            onChange={(e) => setForm((prev) => ({ ...prev, features: e.target.value }))}
            placeholder="Coach-led, Small groups, Progress tracking"
          />
          <label className="flex items-center gap-2 font-condensed text-xs font-bold uppercase">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
            />
            Publish to public website
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => { setModalOpen(false); setEditTarget(null) }}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" disabled={saving}>
              {saving ? 'SAVING…' : editTarget ? 'SAVE SERVICE' : 'CREATE SERVICE'}
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}

export function GymAdminGalleryPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [photos, setPhotos] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [title, setTitle] = useState('')
  const [tag, setTag] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [active, setActive] = useState(true)

  useEffect(() => {
    let mounted = true

    const loadGallery = async () => {
      const [{ data: galleryData }, { data: contentData }] = await Promise.all([
        apiClient.get('/admin/gallery/'),
        apiClient.get('/admin/content/'),
      ])
      const seeded = contentData.some((item) => item.key === GALLERY_DEFAULTS_MARKER)
      const existingUrls = new Set(galleryData.map((photo) => photo.image_url))
      const rows = galleryData.map((photo) => ({ ...photo, src: photo.image_url }))

      if (!seeded) {
        for (const asset of SITE_GALLERY_DEFAULTS) {
          const imageUrl = new URL(asset.src, window.location.origin).href
          if (existingUrls.has(imageUrl)) continue
          const { data } = await apiClient.post('/admin/gallery/', {
            title: asset.title,
            tag: asset.tag,
            image_url: imageUrl,
            active: true,
          })
          rows.push({ ...data, src: data.image_url })
        }
        await apiClient.put(`/admin/content/${GALLERY_DEFAULTS_MARKER}/`, { imported: true })
      }

      return rows
    }

    if (!galleryBootstrapPromise) {
      galleryBootstrapPromise = loadGallery()
    }
    const currentPromise = galleryBootstrapPromise
    currentPromise
      .then((rows) => { if (mounted) setPhotos(rows) })
      .catch(() => { if (mounted) pushToast('COULD NOT LOAD GALLERY', 'dark') })
      .finally(() => {
        if (galleryBootstrapPromise === currentPromise) galleryBootstrapPromise = null
      })
    return () => { mounted = false }
  }, [pushToast])

  const resetForm = () => {
    setTitle('')
    setTag('')
    setImageUrl('')
    setImageFile(null)
    setActive(true)
    setEditTarget(null)
  }

  const openAdd = () => {
    resetForm()
    setModalOpen(true)
  }

  const openEdit = (photo) => {
    setEditTarget(photo)
    setTitle(photo.title || '')
    setTag(photo.tag || '')
    setImageUrl(photo.has_uploaded_file ? '' : (photo.image_url || ''))
    setImageFile(null)
    setActive(photo.active !== false)
    setModalOpen(true)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    if (!imageFile && !imageUrl.trim()) {
      pushToast('CHOOSE AN IMAGE FILE OR PROVIDE AN IMAGE URL', 'dark')
      return
    }
    setSaving(true)
    try {
      let data
      if (imageFile) {
        const body = new FormData()
        body.append('title', title.trim())
        body.append('tag', tag.trim())
        body.append('active', active ? 'true' : 'false')
        body.append('image_file', imageFile)
        if (imageUrl.trim()) body.append('image_url', imageUrl.trim())
        const config = { headers: { 'Content-Type': 'multipart/form-data' } }
        data = editTarget
          ? (await apiClient.patch(`/admin/gallery/${editTarget.id}/`, body, config)).data
          : (await apiClient.post('/admin/gallery/', body, config)).data
      } else {
        const payload = { title: title.trim(), tag: tag.trim(), image_url: imageUrl.trim(), active }
        data = editTarget
          ? (await apiClient.patch(`/admin/gallery/${editTarget.id}/`, payload)).data
          : (await apiClient.post('/admin/gallery/', payload)).data
      }
      const row = { ...data, src: data.image_url }
      setPhotos((prev) => (editTarget
        ? prev.map((photo) => (photo.id === editTarget.id ? row : photo))
        : [row, ...prev]))
      pushToast(editTarget ? 'GALLERY PHOTO UPDATED' : 'PHOTO ADDED TO GALLERY')
      setModalOpen(false)
      resetForm()
    } catch (error) {
      const detail = error.response?.data
      const firstDetail = detail && typeof detail === 'object' ? Object.values(detail)[0] : undefined
      const message = (typeof detail === 'string' && detail)
        || (typeof firstDetail === 'string' && firstDetail)
        || (Array.isArray(firstDetail) && firstDetail[0])
        || 'PHOTO COULD NOT BE SAVED'
      pushToast(message, 'dark')
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (photo) => {
    try {
      const { data } = await apiClient.patch(`/admin/gallery/${photo.id}/`, { active: !photo.active })
      setPhotos((prev) => prev.map((item) => (item.id === photo.id ? { ...item, active: data.active } : item)))
      pushToast('GALLERY VISIBILITY SAVED')
    } catch {
      pushToast('GALLERY STATUS COULD NOT BE SAVED', 'dark')
    }
  }

  const handleRemove = async (photo) => {
    if (!(await requestConfirm({ title: 'Delete this photo?', message: `Delete "${photo.title}" from the gallery?` }))) return
    try {
      await apiClient.delete(`/admin/gallery/${photo.id}/`)
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id))
      pushToast('PHOTO REMOVED FROM GALLERY', 'dark')
    } catch {
      pushToast('PHOTO COULD NOT BE REMOVED', 'dark')
    }
  }

  const handleDownload = async (photo) => {
    try {
      const response = await fetch(photo.src)
      if (!response.ok) throw new Error('Image download failed')
      const blob = await response.blob()
      const objectUrl = URL.createObjectURL(blob)
      const link = document.createElement('a')
      const extension = photo.src.split(/[?#]/)[0].split('.').pop() || 'jpg'
      link.href = objectUrl
      link.download = `${(photo.title || 'gallery-image').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.${extension}`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(objectUrl)
    } catch {
      window.open(photo.src, '_blank', 'noopener,noreferrer')
    }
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
        <BruteButton variant="lime" angled onClick={openAdd}>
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
              {photo.src ? (
                <img
                  src={photo.src}
                  alt={photo.title}
                  className="h-full w-full object-cover grayscale contrast-125 transition-transform duration-500 group-hover:scale-110"
                />
              ) : (
                <div className="flex h-full items-center justify-center font-condensed text-xs font-bold uppercase text-[#B6FF00]">
                  NO IMAGE
                </div>
              )}
              <span className="absolute left-2.5 top-2.5 bg-[#B6FF00] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#050505]">
                {photo.tag || 'CLUB'}
              </span>
              {!photo.active && (
                <span className="absolute right-2.5 top-2.5 bg-[#050505] px-2 py-0.5 font-condensed text-[10px] font-bold uppercase text-[#B6FF00]">
                  HIDDEN
                </span>
              )}
            </div>
            <div className="space-y-2 p-3.5">
              <span className="block truncate font-condensed text-sm font-bold uppercase">{photo.title}</span>
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => toggleActive(photo)}
                  className="border-2 border-[#050505] bg-[#FFFFFF] px-2 py-1 font-condensed text-[10px] font-bold uppercase hover:bg-[#B6FF00]"
                >
                  {photo.active ? 'HIDE' : 'PUBLISH'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDownload(photo)}
                    className="inline-flex items-center gap-1 border-2 border-[#050505] bg-[#FFFFFF] px-2 py-1 font-condensed text-[10px] font-bold uppercase hover:bg-[#B6FF00]"
                    aria-label={`Download ${photo.title}`}
                  >
                    <Download className="h-3 w-3" />
                    DOWNLOAD
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(photo)}
                    className="border-2 border-[#050505] bg-[#FFFFFF] px-2 py-1 font-condensed text-[10px] font-bold uppercase hover:bg-[#B6FF00]"
                  >
                    EDIT
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(photo)}
                    className="border-2 border-[#050505] p-1.5 hover:bg-[#B6FF00]"
                    aria-label={`Delete ${photo.title}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal
        isOpen={modalOpen}
        title={editTarget ? `EDIT GALLERY IMAGE: ${editTarget.title}` : 'ADD GALLERY IMAGE'}
        onClose={() => { setModalOpen(false); resetForm() }}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <BruteInput id="gallery-title" label="Image Title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <BruteInput id="gallery-tag" label="Category Tag" value={tag} onChange={(e) => setTag(e.target.value)} />
          <div>
            <label htmlFor="gallery-file" className="block font-condensed text-sm font-bold uppercase tracking-wider text-[#050505]">
              Upload Image File
            </label>
            <input
              id="gallery-file"
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="mt-1.5 w-full border-[3px] border-[#050505] bg-[#FFFFFF] p-2 text-sm font-semibold file:mr-3 file:border-2 file:border-[#050505] file:bg-[#B6FF00] file:px-3 file:py-1 file:font-condensed file:text-xs file:font-bold file:uppercase"
            />
            {editTarget?.has_uploaded_file && (
              <p className="mt-1 font-condensed text-[11px] font-bold uppercase text-[#292929]">
                CURRENT FILE ACTIVE — CHOOSE A NEW FILE ONLY TO REPLACE IT.
              </p>
            )}
          </div>
          <BruteInput
            id="gallery-url"
            label="Or Public Image URL"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://..."
            hint="Provide a hosted image URL if you are not uploading a file."
          />
          <label className="flex items-center gap-2 font-condensed text-xs font-bold uppercase">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            Visible on public gallery
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => { setModalOpen(false); resetForm() }}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" disabled={saving}>
              {saving ? 'SAVING…' : editTarget ? 'SAVE IMAGE' : 'SAVE IMAGE'}
            </BruteButton>
          </div>
        </form>
      </BruteModal>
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

  useEffect(() => {
    apiClient.get('/admin/content/').then(({ data }) => {
      const page = data.find((item) => item.key === 'homepage')?.content
      if (page) {
        setHeadline(page.headline || 'BUILT BY DISCIPLINE.')
        setSubcopy(page.subcopy || '')
        setAboutText(page.aboutText || '')
      }
    }).catch(() => pushToast('COULD NOT LOAD WEBSITE COPY', 'dark'))
  }, [pushToast])

  const handleSave = async (e) => {
    e.preventDefault()
    try {
      await apiClient.put('/admin/content/homepage/', { headline, subcopy, aboutText })
      pushToast('WEBSITE CMS COPY SAVED')
    } catch {
      pushToast('WEBSITE COPY COULD NOT BE SAVED', 'dark')
    }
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

const EMPTY_BANNER_FORM = { placement: 'HOME HERO', title: '', cta: 'JOIN NOW', active: true }

export function GymAdminBannersPage() {
  const { pushToast, requestConfirm } = useAppContext()
  const [banners, setBanners] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editTarget, setEditTarget] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState(EMPTY_BANNER_FORM)

  useEffect(() => {
    apiClient.get('/admin/banners/').then(async ({ data }) => {
      const rows = data.length ? data : await Promise.all(INITIAL_ADMIN_BANNERS.map((banner) => apiClient.post('/admin/banners/', {
        placement: banner.placement, title: banner.title, cta: banner.cta, active: banner.active,
      }).then((response) => response.data)))
      setBanners(rows)
    }).catch(() => pushToast('COULD NOT LOAD BANNERS', 'dark'))
  }, [pushToast])

  const openAdd = () => {
    setEditTarget(null)
    setForm(EMPTY_BANNER_FORM)
    setModalOpen(true)
  }

  const openEdit = (banner) => {
    setEditTarget(banner)
    setForm({
      placement: banner.placement || '',
      title: banner.title || '',
      cta: banner.cta || '',
      active: banner.active !== false,
    })
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    const payload = {
      placement: form.placement.trim().toUpperCase(),
      title: form.title.trim(),
      cta: form.cta.trim(),
      active: form.active,
    }
    try {
      if (editTarget) {
        const { data } = await apiClient.patch(`/admin/banners/${editTarget.id}/`, payload)
        setBanners((prev) => prev.map((b) => (b.id === editTarget.id ? data : b)))
        pushToast('BANNER UPDATED')
      } else {
        const { data } = await apiClient.post('/admin/banners/', payload)
        setBanners((prev) => [...prev, data])
        pushToast('BANNER CREATED')
      }
      setModalOpen(false)
      setEditTarget(null)
      setForm(EMPTY_BANNER_FORM)
    } catch (error) {
      pushToast(error.response?.data?.title?.[0] || 'BANNER COULD NOT BE SAVED', 'dark')
    } finally {
      setSaving(false)
    }
  }

  const toggleBanner = async (banner) => {
    try {
      const { data } = await apiClient.patch(`/admin/banners/${banner.id}/`, { active: !banner.active })
      setBanners((prev) => prev.map((b) => (b.id === banner.id ? data : b)))
      pushToast('BANNER VISIBILITY SAVED')
    } catch {
      pushToast('BANNER UPDATE COULD NOT BE SAVED', 'dark')
    }
  }

  const removeBanner = async (banner) => {
    if (!(await requestConfirm({ title: 'Delete this banner?', message: `Delete banner "${banner.title}"?` }))) return
    try {
      await apiClient.delete(`/admin/banners/${banner.id}/`)
      setBanners((prev) => prev.filter((b) => b.id !== banner.id))
      pushToast('BANNER DELETED', 'dark')
    } catch {
      pushToast('BANNER COULD NOT BE DELETED', 'dark')
    }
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
            HERO CALLOUTS &amp; PROMO RIBBONS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none">BANNER MANAGEMENT</h1>
        </div>
        <BruteButton variant="lime" angled onClick={openAdd}>
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>ADD BANNER</span>
        </BruteButton>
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

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={b.active ? 'ACTIVE' : 'EXPIRED'} />
              <BruteButton
                size="sm"
                variant={b.active ? 'black' : 'lime'}
                onClick={() => toggleBanner(b)}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{b.active ? 'DISABLE' : 'ENABLE'}</span>
              </BruteButton>
              <BruteButton size="sm" variant="outlineDark" onClick={() => openEdit(b)}>
                EDIT
              </BruteButton>
              <button
                type="button"
                onClick={() => removeBanner(b)}
                className="border-2 border-[#050505] bg-[#FFFFFF] p-1.5 hover:bg-[#B6FF00]"
                aria-label={`Delete banner ${b.title}`}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      <BruteModal
        isOpen={modalOpen}
        title={editTarget ? 'EDIT PROMO BANNER' : 'ADD PROMO BANNER'}
        subtitle="ACTIVE BANNERS APPEAR ON THE PUBLIC WEBSITE"
        onClose={() => { setModalOpen(false); setEditTarget(null) }}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <BruteInput
            id="ga-banner-placement"
            label="Placement"
            required
            value={form.placement}
            onChange={(e) => setForm((prev) => ({ ...prev, placement: e.target.value }))}
            placeholder="HOME HERO"
          />
          <BruteInput
            id="ga-banner-title"
            label="Banner Text"
            required
            value={form.title}
            onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            placeholder="FOUNDERS OFFER — SAVE 20% THIS WEEK"
          />
          <BruteInput
            id="ga-banner-cta"
            label="CTA Label"
            value={form.cta}
            onChange={(e) => setForm((prev) => ({ ...prev, cta: e.target.value }))}
            placeholder="JOIN NOW"
          />
          <label className="flex items-center gap-2 font-condensed text-xs font-bold uppercase">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm((prev) => ({ ...prev, active: e.target.checked }))}
            />
            Show on public website
          </label>
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => { setModalOpen(false); setEditTarget(null) }}>
              CANCEL
            </BruteButton>
            <BruteButton type="submit" variant="lime" disabled={saving}>
              {saving ? 'SAVING…' : editTarget ? 'SAVE BANNER' : 'CREATE BANNER'}
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}
