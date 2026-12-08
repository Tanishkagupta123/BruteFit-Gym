import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, Calendar, Clock, Dumbbell, MapPin, UserCheck } from 'lucide-react'
import { useState } from 'react'
import { WEEKLY_WORKOUT_SCHEDULE } from '../../data/publicPagesData'
import { useAppContext } from '../../hooks/useAppContext'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export default function WeeklyTimetableBlock({ mode = 'public' }) {
  const { openJoinModal, pushToast } = useAppContext()
  const [activeDay, setActiveDay] = useState('DAY 1')

  const currentPlan =
    WEEKLY_WORKOUT_SCHEDULE.find((item) => item.dayKey === activeDay) || WEEKLY_WORKOUT_SCHEDULE[0]

  const handleBookWorkout = () => {
    if (mode === 'customer') {
      pushToast(`BOOKED ${currentPlan.dayNumber} WORKOUT (${currentPlan.shortLabel})`)
    } else {
      openJoinModal('join')
    }
  }

  return (
    <div className="space-y-6">
      {/* Header + 7-Day Selector Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.5, ease: EASE_INDUSTRIAL }}
        className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end"
      >
        <div>
          <div className="flex items-start gap-2 font-condensed text-[11px] font-bold uppercase tracking-[0.12em] text-[#292929] sm:items-center sm:text-xs sm:tracking-[0.22em]">
            <Calendar className="mt-0.5 h-3.5 w-3.5 shrink-0 sm:mt-0" />
            <span>7-DAY PROGRESSIVE SPLIT • START FROM DAY 01</span>
          </div>
          <h3 className="mt-1.5 font-display text-3xl uppercase leading-none text-[#050505] sm:text-4xl lg:text-5xl">
            7-DAY WORKOUT TIMETABLE
          </h3>
        </div>

        {/* Interactive Day Buttons with Sliding Pill */}
        <div
          role="tablist"
          aria-label="Select training cycle day"
          className="grid grid-cols-4 gap-1.5 sm:grid-cols-7"
        >
          {WEEKLY_WORKOUT_SCHEDULE.map((item, idx) => {
            const selected = item.dayKey === activeDay
            return (
              <motion.button
                key={item.dayKey}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setActiveDay(item.dayKey)}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_INDUSTRIAL }}
                className={`relative whitespace-nowrap border-2 border-[#050505] px-2 py-2 text-center font-condensed text-xs font-bold uppercase tracking-wider transition-colors duration-200 sm:px-2.5 ${
                  selected
                    ? 'text-[#B6FF00] shadow-[3px_3px_0_#B6FF00]'
                    : 'bg-[#FFFFFF] text-[#050505] hover:-translate-y-0.5 hover:bg-[#B6FF00]'
                }`}
              >
                {selected && (
                  <motion.span
                    layoutId={`timetable-day-pill-${mode}`}
                    transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                    className="absolute inset-0 bg-[#050505]"
                  />
                )}
                <span className="relative z-10">{item.dayKey}</span>
              </motion.button>
            )
          })}
        </div>
      </motion.div>

      {/* Interactive Split Card for Selected Day */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPlan.dayKey}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: EASE_INDUSTRIAL }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-12"
        >
          {/* Left: Active Day Overview Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: EASE_INDUSTRIAL }}
            whileHover={{ y: -3 }}
            className="flex min-w-0 flex-col justify-between border-4 border-[#050505] bg-[#050505] p-4 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00] transition-shadow duration-200 hover:shadow-[9px_9px_0_#B6FF00] sm:p-6 lg:col-span-5"
          >
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 border border-[#B6FF00] bg-[#B6FF00] px-2.5 py-0.5 font-condensed text-xs font-bold uppercase tracking-widest text-[#050505]">
                  <span className="relative flex h-2 w-2" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#050505] opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-[#050505]" />
                  </span>
                  <span>
                    {currentPlan.dayNumber} • {currentPlan.dayName}
                  </span>
                </span>
                <span className="border border-[#292929] bg-[#141414] px-2.5 py-0.5 font-condensed text-[11px] font-bold uppercase text-[#B6FF00]">
                  {currentPlan.intensity}
                </span>
              </div>

              <h4 className="mt-4 font-display text-2xl uppercase leading-[1.02] text-[#FFFFFF] sm:text-3xl lg:text-4xl">
                {currentPlan.focusTitle}
              </h4>
              <p className="mt-2.5 text-sm leading-relaxed text-[#D6D6D2]">
                {currentPlan.summary}
              </p>

              <div className="mt-5 space-y-2.5 border-t-2 border-[#292929] pt-4 text-xs font-bold uppercase">
                <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                  <Clock className="h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>SLOTS: {currentPlan.timings}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                  <UserCheck className="h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>COACH: {currentPlan.coach}</span>
                </div>
                <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                  <MapPin className="h-4 w-4 shrink-0 text-[#B6FF00]" />
                  <span>FLOOR: {currentPlan.zone}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-2">
              <button
                type="button"
                onClick={handleBookWorkout}
                className="group brute-angle-both inline-flex w-full items-center justify-center gap-2 bg-[#B6FF00] px-4 py-3 font-condensed text-xs font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF] sm:px-6 sm:py-3.5 sm:text-sm"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <Dumbbell className="relative z-10 h-4 w-4 stroke-[2.5]" />
                <span className="relative z-10">BOOK {currentPlan.dayNumber} WORKOUT</span>
                <ArrowRight className="relative z-10 h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </div>
          </motion.div>

          {/* Right: 4 Daily Drill / Task Blocks ("Is Din Ye Karna Hai") */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {currentPlan.tasks.map((task, idx) => (
              <motion.div
                key={`${currentPlan.dayKey}-${task.code}`}
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.38, delay: idx * 0.08, ease: EASE_INDUSTRIAL }}
                whileHover={{ x: -3, y: -5 }}
                className="group flex min-w-0 flex-col justify-between border-4 border-[#050505] bg-[#FFFFFF] p-4 text-[#050505] shadow-[5px_5px_0_#050505] transition-shadow duration-200 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00] sm:p-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 border-b-2 border-[#050505] pb-2">
                    <span className="bg-[#050505] px-2 py-0.5 font-condensed text-xs font-bold uppercase text-[#B6FF00] transition-colors duration-200 group-hover:bg-[#B6FF00] group-hover:text-[#050505]">
                      DRILL {task.code}
                    </span>
                    <span className="font-condensed text-xs font-bold uppercase tracking-wider text-[#292929]">
                      {task.volume}
                    </span>
                  </div>
                  <h5 className="mt-3 font-display text-2xl uppercase leading-tight text-[#050505] transition-transform duration-200 group-hover:translate-x-0.5">
                    {task.name}
                  </h5>
                </div>

                <p className="mt-3 border-l-2 border-[#B6FF00] pl-2.5 text-xs font-semibold text-[#292929] transition-all duration-200 group-hover:border-l-4">
                  {task.note}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Quick 7-Day At-A-Glance Overview Strip with Sliding Indicator */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
        {WEEKLY_WORKOUT_SCHEDULE.map((item, idx) => {
          const isActive = item.dayKey === activeDay
          return (
            <motion.button
              key={`mini-${item.dayKey}`}
              type="button"
              onClick={() => setActiveDay(item.dayKey)}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.3, delay: idx * 0.04, ease: EASE_INDUSTRIAL }}
              whileHover={{ y: -3 }}
              className={`relative border-2 border-[#050505] p-2.5 text-left transition-colors duration-150 ${
                isActive
                  ? 'text-[#050505] shadow-[4px_4px_0_#050505]'
                  : 'bg-[#FFFFFF] text-[#050505] hover:bg-[#050505] hover:text-[#B6FF00]'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId={`timetable-mini-pill-${mode}`}
                  transition={{ type: 'spring', stiffness: 460, damping: 32 }}
                  className="absolute inset-0 bg-[#B6FF00]"
                />
              )}
              <div className="relative z-10 font-condensed text-[10px] font-bold uppercase opacity-75">
                {item.dayNumber}
              </div>
              <div className="relative z-10 mt-0.5 font-display text-base uppercase leading-tight">
                {item.shortLabel}
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
