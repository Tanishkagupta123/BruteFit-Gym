import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import BruteButton from '../../components/common/BruteButton'
import BruteCard from '../../components/common/BruteCard'
import BruteModal from '../../components/common/BruteModal'
import StatusBadge from '../../components/common/StatusBadge'
import BruteInput from '../../components/forms/BruteInput'
import { useToast } from '../../hooks/useToast'

const TOKENS = [
  { name: 'PURE BLACK', hex: '#050505', darkText: false },
  { name: 'NEON ACID LIME', hex: '#B6FF00', darkText: true },
  { name: 'CONCRETE WHITE', hex: '#E7E7E4', darkText: true },
  { name: 'PURE WHITE', hex: '#FFFFFF', darkText: true },
  { name: 'DARK GREY', hex: '#292929', darkText: false },
  { name: 'CONCRETE GREY', hex: '#D6D6D2', darkText: true },
]

export default function Phase1HomePreview() {
  const [modalOpen, setModalOpen] = useState(false)
  const { pushToast } = useToast()

  return (
    <div>
      {/* Hero Foundation Preview matching BRUTE|FIT theme */}
      <section className="border-b-4 border-[#050505] bg-[#050505] text-[#FFFFFF]">
        <div className="mx-auto max-w-[1440px] px-5 py-16 lg:py-20">
          <div className="max-w-4xl">
            <div className="mb-4 inline-flex items-center gap-2 border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              PHASE 1 FOUNDATION • DESIGN SYSTEM &amp; ARCHITECTURE READY
            </div>
            <h1 className="font-display text-6xl uppercase leading-[0.9] tracking-tight sm:text-7xl lg:text-8xl">
              BUILT BY <span className="text-[#B6FF00]">DISCIPLINE.</span>
            </h1>
            <p className="mt-4 max-w-2xl text-base text-[#D6D6D2]">
              Neo-Brutalist Industrial Fitness UI system for BRUTE|FIT Multi-Gym Management SaaS. All 4 portal layouts, router map, Tailwind design tokens, reusable components, and Axios API client are initialized.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <BruteButton variant="lime" size="lg" angled onClick={() => setModalOpen(true)}>
                <span>TEST MODAL &amp; FORM</span>
                <ArrowRight className="h-4 w-4" />
              </BruteButton>
              <BruteButton to="/customer" variant="outlineLight" size="lg">
                CUSTOMER PORTAL
              </BruteButton>
              <BruteButton to="/gym-admin" variant="outlineLight" size="lg">
                GYM ADMIN
              </BruteButton>
              <BruteButton to="/super-admin" variant="outlineLight" size="lg">
                SAAS SUPER ADMIN
              </BruteButton>
            </div>
          </div>
        </div>

        {/* Neon Acid Lime Stats Strip */}
        <div className="border-t-4 border-[#050505] bg-[#B6FF00] text-[#050505]">
          <div className="mx-auto grid max-w-[1440px] grid-cols-2 divide-x-4 divide-[#050505] lg:grid-cols-4">
            {[
              '12 PUBLIC PAGES WIRED',
              '10 CUSTOMER ROUTES',
              '16 GYM ADMIN ROUTES',
              '10 SUPER ADMIN ROUTES',
            ].map((stat) => (
              <div
                key={stat}
                className="px-5 py-4 text-center font-display text-xl uppercase tracking-wide sm:text-2xl"
              >
                {stat}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Concrete Surface Component Showcase */}
      <section className="bg-concrete py-14">
        <div className="mx-auto max-w-[1440px] space-y-10 px-5">
          <div>
            <h2 className="font-display text-4xl uppercase text-[#050505]">
              BRUTE|FIT EXACT COLOR TOKENS
            </h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
              {TOKENS.map((token) => (
                <div
                  key={token.hex}
                  className="border-4 border-[#050505] p-4 shadow-[4px_4px_0_#050505]"
                  style={{
                    backgroundColor: token.hex,
                    color: token.darkText ? '#050505' : '#FFFFFF',
                  }}
                >
                  <div className="font-condensed text-xs font-bold uppercase">{token.name}</div>
                  <div className="mt-4 font-display text-2xl">{token.hex}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <BruteCard
              surface="concrete"
              withCornerArrow
              onCornerClick={() => pushToast('PUBLIC WEBSITE READY FOR PHASE 2')}
            >
              <StatusBadge status="PHASE 2 NEXT" />
              <h3 className="mt-3 font-display text-3xl uppercase">PUBLIC WEBSITE</h3>
              <p className="mt-2 text-sm text-[#292929]">
                12 pages including Home (with Three.js 3D hero), About, Services, Trainers, Membership, Gallery, Contact, and Auth flows.
              </p>
            </BruteCard>

            <BruteCard
              surface="white"
              withCornerArrow
              onCornerClick={() => pushToast('CUSTOMER & GYM ADMIN LAYOUTS READY')}
            >
              <StatusBadge status="PHASE 3 & 4" />
              <h3 className="mt-3 font-display text-3xl uppercase">CUSTOMER &amp; GYM ADMIN</h3>
              <p className="mt-2 text-sm text-[#292929]">
                Dedicated sidebars, topbars, searchable/paginated tables, charts, forms, and checkout interfaces.
              </p>
            </BruteCard>

            <BruteCard
              surface="concrete"
              withCornerArrow
              onCornerClick={() => pushToast('SAAS SUPER ADMIN LAYOUT READY')}
            >
              <StatusBadge status="PHASE 5" />
              <h3 className="mt-3 font-display text-3xl uppercase">SAAS SUPER ADMIN</h3>
              <p className="mt-2 text-sm text-[#292929]">
                Multi-gym onboarding, approvals, SaaS pricing plans, subscriptions, and platform-wide analytics.
              </p>
            </BruteCard>
          </div>
        </div>
      </section>

      <BruteModal
        isOpen={modalOpen}
        title="DESIGN SYSTEM TEST"
        subtitle="NATIVE <DIALOG> + POST-INTERACTION VALIDATION"
        onClose={() => setModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            pushToast('PHASE 1 MODAL FORM VALIDATED')
            setModalOpen(false)
          }}
          className="space-y-4"
        >
          <BruteInput
            id="phase1-email"
            type="email"
            label="Test Email Field"
            hint="Format: athlete@brutefit.com"
            errorText="Enter a valid email address."
            required
            placeholder="athlete@brutefit.com"
          />
          <BruteInput
            id="phase1-pass"
            type="password"
            label="Test Password Toggle"
            hint="Minimum 6 characters"
            errorText="Password must be at least 6 characters."
            minLength={6}
            required
            placeholder="••••••"
          />
          <div className="flex justify-end gap-3 pt-2">
            <BruteButton variant="outlineDark" onClick={() => setModalOpen(false)}>
              CLOSE
            </BruteButton>
            <BruteButton type="submit" variant="lime" angled>
              VALIDATE
            </BruteButton>
          </div>
        </form>
      </BruteModal>
    </div>
  )
}
