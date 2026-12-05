import BruteButton from './BruteButton'
import BruteCard from './BruteCard'
import StatusBadge from './StatusBadge'

export default function PhasePlaceholder({ moduleName, pageTitle, phaseLabel, routePath }) {
  return (
    <div className="mx-auto max-w-5xl py-6">
      <BruteCard surface="white" className="p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-4 border-[#050505] pb-4">
          <div>
            <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              {moduleName} • {routePath}
            </div>
            <h1 className="mt-1 font-display text-4xl uppercase text-[#050505]">{pageTitle}</h1>
          </div>
          <StatusBadge status={phaseLabel} />
        </div>

        <p className="mt-5 text-sm leading-relaxed text-[#292929]">
          Phase 1 layout, sidebar navigation, routing, and BRUTE|FIT Neo-Brutalist design system are wired and ready. Full UI and interactive workflows for <strong>{pageTitle}</strong> will be built in <strong>{phaseLabel}</strong>.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <BruteButton to="/" variant="lime" angled>
            BACK TO HOME
          </BruteButton>
          <BruteButton to="/customer" variant="outlineDark">
            CUSTOMER PORTAL
          </BruteButton>
          <BruteButton to="/gym-admin" variant="outlineDark">
            GYM ADMIN
          </BruteButton>
          <BruteButton to="/super-admin" variant="black">
            SUPER ADMIN
          </BruteButton>
        </div>
      </BruteCard>
    </div>
  )
}
