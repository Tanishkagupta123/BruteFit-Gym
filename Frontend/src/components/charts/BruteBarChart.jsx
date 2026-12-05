export default function BruteBarChart({ title, subtitle, data = [] }) {
  const maxVal = Math.max(1, ...data.map((d) => Number(d.value) || 0))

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
        <span className="bg-[#050505] px-2.5 py-1 font-condensed text-xs font-bold uppercase text-[#B6FF00]">
          LIVE METRIC
        </span>
      </div>

      <div className="grid h-44 grid-cols-6 items-end gap-3 sm:grid-cols-8">
        {data.map((item) => {
          const pct = Math.round(((Number(item.value) || 0) / maxVal) * 100)
          return (
            <div key={item.label} className="flex h-full flex-col items-center justify-end gap-1.5">
              <span className="font-condensed text-xs font-bold">{item.value}</span>
              <div className="flex w-full flex-1 items-end border-2 border-[#050505] bg-[#E7E7E4] p-0.5">
                <div
                  className="w-full bg-[#B6FF00] border-t-2 border-[#050505] transition-all duration-300"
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
    </div>
  )
}
