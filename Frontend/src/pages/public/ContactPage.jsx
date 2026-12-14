import { motion } from 'framer-motion'
import { ArrowRight, ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router-dom'
import contactHeroDeskImg from '../../assets/images/contact-hero-desk.webp'
import { BruteParallaxBox, BruteReveal } from '../../components/common/MotionPrimitives'
import { SuccessReplyCard } from '../../components/common/StateViews'
import { FieldError } from '../../components/forms/BruteInput'
import { BRUTEFIT_LOCATION_CONFIG } from '../../data/gymLocationConfig'
import { useAppContext } from '../../hooks/useAppContext'
import {
  EMAIL_REGEX,
  formatIndianPhone,
  isValidPhoneNumber,
  NAME_REGEX,
  sanitizeTenDigitPhone,
} from '../../utils/formValidation'
import { EASE_INDUSTRIAL } from '../../utils/motionTokens'

export default function ContactPage() {
  const { pushToast, openCallModal, submitJoinEnquiry } = useAppContext()
  const [submittedRecord, setSubmittedRecord] = useState(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      email: '',
      phone: '',
      subject: '',
      message: '',
    },
  })

  const onSubmit = async (values) => {
    const formattedPhone = formatIndianPhone(values.phone)
    try {
      const saved = await submitJoinEnquiry({
        name: values.fullName,
        phone: formattedPhone,
        email: values.email,
        interest: values.subject || 'Contact Form Enquiry',
        source: 'Contact Page Form',
        notes: values.message?.trim() || '',
      })
      setSubmittedRecord({
        ...values,
        phone: formattedPhone,
        ticketId: saved.id,
      })
      pushToast('ENQUIRY SUBMITTED — OUR TEAM WILL REACH OUT SHORTLY')
      reset()
    } catch (error) {
      pushToast(error.message || 'ENQUIRY COULD NOT BE SENT — PLEASE RETRY', 'dark')
    }
  }

  return (
    <div className="flex min-h-full w-full min-w-0 flex-col overflow-x-clip bg-[#050505] text-[#FFFFFF]">
      {/* 1. HERO SECTION matching contac_Bruitefit.webp */}
      <section className="relative overflow-hidden border-b-4 border-[#050505] bg-[#050505]">
        <motion.div
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.85, ease: EASE_INDUSTRIAL }}
          className="pointer-events-none absolute inset-y-0 right-0 w-full opacity-45 sm:opacity-65 lg:w-[62%] lg:opacity-100"
        >
          <BruteParallaxBox offset={18} className="h-full">
            <img
              src={contactHeroDeskImg}
              alt="BRUTE FIT concierge coach at concrete reception desk"
              className="h-full w-full object-cover object-[68%_20%] grayscale contrast-125"
            />
          </BruteParallaxBox>
          <div
            aria-hidden="true"
            className="absolute inset-0 w-full bg-gradient-to-r from-[#050505]/95 via-[#050505]/70 to-[#050505]/25 lg:w-[48%] lg:from-[#050505] lg:via-[#050505]/55 lg:to-transparent"
          />
        </motion.div>

        <div className="relative z-10 w-full px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: EASE_INDUSTRIAL }}
            className="max-w-xl"
          >
            <div className="mb-3 inline-block border-2 border-[#B6FF00] px-3 py-1 font-condensed text-xs font-bold uppercase tracking-widest text-[#B6FF00]">
              06 / CONTACT HEADQUARTERS
            </div>
            <h1 className="font-display text-5xl uppercase leading-[1.04] tracking-tight text-[#FFFFFF] sm:text-7xl lg:text-[84px]">
              GET IN TOUCH.
            </h1>
            <p className="mt-5 text-base text-[#E7E7E4]">
              Have questions? No excuses. Reach out and start your journey.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={openCallModal}
                className="brute-angle-both inline-flex items-center gap-2 bg-[#B6FF00] px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider text-[#050505] hover:bg-[#FFFFFF]"
              >
                <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                <Phone className="relative z-10 h-4 w-4 stroke-[2.5]" />
                <span className="relative z-10">CALL US NOW</span>
              </button>
              <a
                href="#contact-form"
                className="brute-angle-both brute-angle-outline-white inline-flex items-center gap-2 px-7 py-3.5 font-condensed text-sm font-bold uppercase tracking-wider"
              >
                <span>SEND ENQUIRY</span>
                <ArrowRight className="h-4 w-4 stroke-[2.5]" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. CONCRETE INFO STRIP & SEND A MESSAGE + LOCATION MAP */}
      <section className="flex-1 bg-concrete py-12 text-[#050505] lg:py-14">
        <div className="w-full space-y-8 px-4 sm:px-6 lg:space-y-10 lg:px-8">
          {/* 3 Contact Cards matching contac_Bruitefit.webp */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <BruteReveal className="flex flex-col justify-between border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] transition-all duration-200 hover:-translate-y-1 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]">
              <div>
                <h2 className="font-display text-4xl uppercase">GYM ADDRESS</h2>
                <p className="mt-2 font-condensed text-sm font-bold uppercase text-[#292929]">
                  {BRUTEFIT_LOCATION_CONFIG.clubName}
                  <br />
                  {BRUTEFIT_LOCATION_CONFIG.gymAddress}
                </p>
              </div>
              <a
                href="#location-map"
                className="mt-6 inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase underline-offset-4 hover:underline"
              >
                <MapPin className="h-5 w-5" />
                <span>FIND US ON MAP</span>
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </BruteReveal>

            <BruteReveal
              delay={0.08}
              className="flex flex-col justify-between border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] transition-all duration-200 hover:-translate-y-1 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]"
            >
              <div>
                <h2 className="font-display text-4xl uppercase">PHONE &amp; EMAIL</h2>
                <p className="mt-2 font-condensed text-sm font-bold uppercase text-[#292929]">
                  PHONE: {BRUTEFIT_LOCATION_CONFIG.contactNumber}
                  <br />
                  EMAIL: {BRUTEFIT_LOCATION_CONFIG.emailAddress}
                </p>
              </div>
              <div className="mt-6 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={openCallModal}
                  className="inline-flex items-center gap-2 border-2 border-[#050505] bg-[#B6FF00] px-3 py-1 font-condensed text-sm font-bold uppercase transition-colors hover:bg-[#050505] hover:text-[#B6FF00]"
                >
                  <Phone className="h-4 w-4" />
                  <span>CALL NOW</span>
                </button>
                <a
                  href={BRUTEFIT_LOCATION_CONFIG.emailComposeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase underline-offset-4 hover:underline"
                >
                  <Mail className="h-4 w-4" />
                  <span>EMAIL US</span>
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            </BruteReveal>

            <BruteReveal
              delay={0.16}
              className="flex flex-col justify-between border-4 border-[#050505] bg-[#E7E7E4] p-6 shadow-[6px_6px_0_#050505] transition-all duration-200 hover:-translate-y-1 hover:bg-[#FFFFFF] hover:shadow-[8px_8px_0_#B6FF00]"
            >
              <div>
                <h2 className="font-display text-4xl uppercase">OPENING HOURS</h2>
                <p className="mt-2 font-condensed text-sm font-bold uppercase text-[#292929]">
                  {BRUTEFIT_LOCATION_CONFIG.openingHours}
                  <br />
                  24/7 FOR KEYCARD MEMBERS
                </p>
              </div>
              <Link
                to="/membership"
                className="mt-6 inline-flex items-center gap-2 font-condensed text-sm font-bold uppercase underline-offset-4 hover:underline"
              >
                <Clock className="h-5 w-5" />
                <span>MEMBERSHIP ACCESS</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </BruteReveal>
          </div>

          {/* 2-Column Lower Block: SEND A MESSAGE + OUR LOCATION */}
          <div id="contact-form" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Send a Message Form */}
            <BruteReveal className="border-4 border-[#050505] bg-[#E7E7E4] p-5 shadow-[6px_6px_0_#050505] sm:p-6 lg:col-span-6">
              <h2 className="font-display text-3xl uppercase sm:text-4xl">SEND A MESSAGE</h2>

              {submittedRecord && (
                <SuccessReplyCard
                  className="mt-4"
                  badge="ENQUIRY SUBMITTED"
                  referenceId={submittedRecord.ticketId}
                  title={`Thank you, ${submittedRecord.fullName}`}
                  message="We've logged your message and our team will respond to your email shortly."
                  meta={`Ticket logged for ${submittedRecord.email}`}
                  onDismiss={() => setSubmittedRecord(null)}
                />
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-3.5" noValidate>
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="sr-only">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      placeholder="FULL NAME"
                      {...register('fullName', {
                        required: 'Full name is required',
                        minLength: { value: 2, message: 'Minimum 2 characters' },
                        validate: (val) =>
                          NAME_REGEX.test(val.trim()) || 'Enter a valid name (letters and spaces only)',
                      })}
                      className={`w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:font-condensed placeholder:font-bold placeholder:uppercase placeholder:text-[#292929]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                        errors.fullName ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                      }`}
                    />
                    <FieldError message={errors.fullName?.message} />
                  </div>

                  <div>
                    <label htmlFor="contact-email" className="sr-only">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      placeholder="EMAIL ADDRESS"
                      {...register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: EMAIL_REGEX,
                          message: 'Enter a valid email (e.g. name@domain.com)',
                        },
                      })}
                      className={`w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:font-condensed placeholder:font-bold placeholder:uppercase placeholder:text-[#292929]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                        errors.email ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                      }`}
                    />
                    <FieldError message={errors.email?.message} />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-phone" className="sr-only">
                      Phone Number
                    </label>
                    <div className="flex items-stretch">
                      <span className="inline-flex shrink-0 select-none items-center border-2 border-r-0 border-[#050505] bg-[#E7E7E4] px-3 font-condensed text-sm font-bold text-[#050505]">
                        +91
                      </span>
                      <input
                        id="contact-phone"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel-national"
                        maxLength={10}
                        placeholder="9876543210"
                        {...register('phone', {
                          required: 'Phone number is required',
                          onChange: (e) => {
                            e.target.value = sanitizeTenDigitPhone(e.target.value)
                          },
                          validate: (val) =>
                            isValidPhoneNumber(val) || 'Enter a valid 10-digit mobile number',
                        })}
                        className={`w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:font-condensed placeholder:font-bold placeholder:uppercase placeholder:text-[#292929]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                          errors.phone ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                        }`}
                      />
                    </div>
                    <FieldError message={errors.phone?.message} />
                  </div>

                  <div>
                    <label htmlFor="contact-subject" className="sr-only">
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      type="text"
                      placeholder="SUBJECT"
                      {...register('subject', {
                        required: 'Subject is required',
                        minLength: { value: 3, message: 'Subject must be at least 3 characters' },
                      })}
                      className={`w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:font-condensed placeholder:font-bold placeholder:uppercase placeholder:text-[#292929]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                        errors.subject ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                      }`}
                    />
                    <FieldError message={errors.subject?.message} />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-message" className="sr-only">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    placeholder="MESSAGE"
                    {...register('message', {
                      required: 'Message cannot be empty',
                      minLength: { value: 8, message: 'Please provide at least 8 characters' },
                    })}
                    className={`w-full border-2 bg-[#FFFFFF] px-3.5 py-2.5 text-sm font-medium text-[#050505] placeholder:font-condensed placeholder:font-bold placeholder:uppercase placeholder:text-[#292929]/60 transition-colors focus:outline-none focus:ring-2 focus:ring-[#B6FF00] ${
                      errors.message ? 'border-[#dc2626] ring-1 ring-[#dc2626]/25' : 'border-[#050505]'
                    }`}
                  />
                  <FieldError message={errors.message?.message} />
                </div>

                <button
                  type="submit"
                  className="brute-angle-both w-full bg-[#B6FF00] py-3.5 font-condensed text-base font-bold uppercase tracking-wider text-[#050505] hover:bg-[#050505] hover:text-[#B6FF00]"
                >
                  <span aria-hidden="true" className="brute-gleam-pingpong brute-gleam-pingpong--light" />
                  <span className="relative z-10">SEND MESSAGE</span>
                </button>
              </form>
            </BruteReveal>

            {/* Right: Our Location Industrial Map */}
            <BruteReveal
              id="location-map"
              delay={0.1}
              className="flex flex-col justify-between border-4 border-[#050505] bg-[#E7E7E4] p-5 shadow-[6px_6px_0_#050505] sm:p-6 lg:col-span-6"
            >
              <h2 className="font-display text-3xl uppercase sm:text-4xl">OUR LOCATION</h2>

              <div className="relative mt-4 flex-1 min-h-[280px] overflow-hidden border-4 border-[#050505] bg-[#141414]">
                <iframe
                  title="BRUTE FIT Headquarters Google Map"
                  src={BRUTEFIT_LOCATION_CONFIG.googleMapsEmbedUrl}
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full min-h-[280px] w-full border-0 grayscale contrast-115"
                  allowFullScreen
                />

                {/* Callout Address Box */}
                <div className="absolute bottom-3 left-3 border-2 border-[#050505] bg-[#E7E7E4] px-3.5 py-2.5 text-[#050505] shadow-[3px_3px_0_#050505]">
                  <div className="font-condensed text-[11px] font-bold uppercase">
                    {BRUTEFIT_LOCATION_CONFIG.clubName}
                  </div>
                  <div className="font-condensed text-xs font-bold uppercase text-[#292929]">
                    PHONE: {BRUTEFIT_LOCATION_CONFIG.contactNumber}
                    <br />
                    {BRUTEFIT_LOCATION_CONFIG.gymAddress}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-4 border-[#050505] bg-[#050505] px-5 py-3 text-[#FFFFFF]">
                <span className="font-display text-2xl uppercase">FOLLOW THE BEAST</span>
                <div className="flex items-center gap-4 font-condensed text-xs font-bold uppercase text-[#B6FF00]">
                  <span className="inline-flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5" />
                    @BRUTEFIT
                  </span>
                </div>
              </div>
            </BruteReveal>
          </div>
        </div>
      </section>
    </div>
  )
}
