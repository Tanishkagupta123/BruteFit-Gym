export default function BruteBarChart({ title, subtitle, data = [], loading = false, isDemo = false }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0))
  const hasRevenue = isDemo || data.some((item) => Number(item.value) > 0)

  return (
    <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 text-[#050505] shadow-[5px_5px_0_#050505]">
      <div className="mb-5 flex items-end justify-between border-b-2 border-[#050505] pb-3">
        <div>
          {subtitle && (
            <div className="font-condensed text-xs font-bold uppercase tracking-widest text-[#292929]">
              {subtitle}
            </div>
          )}
          <h3 className="font-display text-2xl uppercase">{title}</h3>
        </div>
        <span className={`px-2.5 py-1 font-condensed text-xs font-bold uppercase ${isDemo ? 'bg-[#FACC15] text-[#050505]' : 'bg-[#050505] text-[#B6FF00]'}`}>
          {isDemo ? 'SAMPLE DATA' : 'LIVE METRIC'}
        </span>
      </div>

      {loading ? (
        <div className="flex h-44 items-center justify-center border-2 border-dashed border-[#292929] bg-[#E7E7E4]">
          <span className="font-condensed text-xs font-bold uppercase tracking-widest text-[#525252]">
            LOADING LIVE REVENUE…
          </span>
        </div>
      ) : !hasRevenue ? (
        <div className="flex min-h-44 flex-col items-center justify-center gap-2 border-2 border-dashed border-[#292929] bg-[#E7E7E4] px-4 text-center">
          <span className="font-display text-2xl uppercase">NO PAID REVENUE YET</span>
          <span className="max-w-sm text-sm text-[#525252]">
            Monthly bars will appear here when paid receipts are recorded.
          </span>
        </div>
      ) : (
        <div className="grid h-44 grid-cols-6 items-end gap-3 sm:grid-cols-8">
          {data.map((item) => {
            const value = Number(item.value) || 0
            const pct = Math.round((value / maxVal) * 100)
            return (
              <div key={item.label} className="flex h-full flex-col items-center justify-end gap-1.5">
                <span className="font-condensed text-xs font-bold">{value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                <div className="flex w-full flex-1 items-end border-2 border-[#050505] bg-[#E7E7E4] p-0.5">
                  <div
                    className="w-full border-t-2 border-[#050505] bg-[#B6FF00] transition-all duration-300"
                    style={{ height: `${pct}%` }}
                  />
                </div>
                <span className="font-condensed text-[11px] font-bold uppercase text-[#292929]">
                  {item.label}
                </span>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
