import colorBarbellPull from '../assets/images/color-barbell-pull.webp'
import colorBattleRopes from '../assets/images/color-battle-ropes.webp'
import colorIndianDumbbells from '../assets/images/color-indian-dumbbells.webp'
import colorKettlebellPress from '../assets/images/color-kettlebell-press.webp'
import colorSquatRack from '../assets/images/color-squat-rack.webp'
import colorTurfRacks from '../assets/images/color-turf-racks.webp'
import galleryHeroWallball from '../assets/images/gallery-hero-wallball.webp'
import serviceColorMobility from '../assets/images/service-color-mobility.webp'
import serviceColorStrength from '../assets/images/service-color-strength.webp'

// Imported once into the editable gallery. The marker stored in SiteContent
// prevents deleted defaults from being recreated the next time Admin opens it.
export const SITE_GALLERY_DEFAULTS = [
  { title: 'GALLERY HERO WALLBALL', tag: 'HERO', src: galleryHeroWallball },
  { title: 'WAREHOUSE IRON FLOOR', tag: 'FACILITY', src: colorTurfRacks },
  { title: '1-ON-1 DUMBBELL COACHING', tag: 'COACHING', src: serviceColorStrength },
  { title: 'INDIAN DUMBBELL FLOOR', tag: 'STRENGTH', src: colorIndianDumbbells },
  { title: 'RECOVERY & PLUNGE LAB', tag: 'FACILITY', src: serviceColorMobility },
  { title: 'HEAVY DEADLIFT SETUP', tag: 'STRENGTH', src: colorBarbellPull },
  { title: 'HYROX PROWLER SLED', tag: 'CONDITIONING', src: colorBattleRopes },
  { title: 'COMPETITION BACK SQUAT', tag: 'STRENGTH', src: colorSquatRack },
  { title: 'KETTLEBELL POWER', tag: 'STRENGTH', src: colorKettlebellPress },
]

export const HOME_MOSAIC_DEFAULTS = [
  { title: 'KETTLEBELL POWER', tag: 'STRENGTH', src: colorKettlebellPress },
  { title: 'COMPETITION BACK SQUAT', tag: 'STRENGTH', src: colorSquatRack },
  { title: 'HYROX PROWLER SLED', tag: 'CONDITIONING', src: colorBattleRopes },
  { title: 'HEAVY DEADLIFT SETUP', tag: 'STRENGTH', src: colorBarbellPull },
  { title: 'RECOVERY & PLUNGE LAB', tag: 'FACILITY', src: serviceColorMobility },
]

export const GALLERY_DEFAULTS_MARKER = 'gallery-defaults-v1'
