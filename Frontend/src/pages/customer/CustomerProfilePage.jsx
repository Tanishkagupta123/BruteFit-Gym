import { CheckCircle2, Dumbbell, Mail, Phone, Shield, User } from 'lucide-react'
import { useForm } from 'react-hook-form'
import BruteButton from '../../components/common/BruteButton'
import BruteInput from '../../components/forms/BruteInput'
import BruteSelect from '../../components/forms/BruteSelect'
import { useAppContext } from '../../hooks/useAppContext'
import { formatShortDate } from '../../utils/formatters'

const GOALS = [
  'Strength & Body Recomposition',
  'Powerlifting & Barbell Peaks',
  'Fat Loss & Conditioning',
  'Athletic Hypertrophy',
  'General Fitness & Mobility',
]

export default function CustomerProfilePage() {
  const { memberProfile, customerMembership, updateMemberProfile } = useAppContext()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: memberProfile.fullName,
      email: memberProfile.email,
      phone: memberProfile.phone,
      dateOfBirth: memberProfile.dateOfBirth,
      gender: memberProfile.gender,
      heightCm: memberProfile.heightCm,
      weightKg: memberProfile.weightKg,
      goal: memberProfile.goal,
      emergencyName: memberProfile.emergencyName,
      emergencyPhone: memberProfile.emergencyPhone,
    },
  })

  const onSubmit = (values) => {
    updateMemberProfile(values)
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505]">
        <div>
          <div className="font-condensed text-xs font-bold uppercase tracking-[0.22em] text-[#292929]">
            MEMBER IDENTITY &amp; BIOMETRICS
          </div>
          <h1 className="mt-1 font-display text-4xl uppercase leading-none text-[#050505]">
            MY PROFILE
          </h1>
        </div>
        <span className="border-2 border-[#050505] bg-[#B6FF00] px-4 py-1.5 font-condensed text-xs font-bold uppercase tracking-widest text-[#050505]">
          ID: {memberProfile.memberId}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Identity Summary Card */}
        <div className="space-y-5 lg:col-span-4">
          <div className="border-4 border-[#050505] bg-[#050505] p-6 text-[#FFFFFF] shadow-[6px_6px_0_#B6FF00]">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center border-4 border-[#B6FF00] bg-[#161616] text-[#B6FF00]">
                <User className="h-8 w-8 stroke-[2.5]" />
              </div>
              <div>
                <h2 className="font-display text-3xl uppercase leading-none">
                  {memberProfile.fullName}
                </h2>
                <div className="mt-1 font-condensed text-xs font-bold uppercase tracking-wider text-[#B6FF00]">
                  {customerMembership.planName} MEMBER
                </div>
              </div>
            </div>

            <dl className="mt-6 space-y-3 border-t-2 border-[#292929] pt-4 text-xs">
              <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                <Mail className="h-4 w-4 text-[#B6FF00]" />
                <span>{memberProfile.email}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                <Phone className="h-4 w-4 text-[#B6FF00]" />
                <span>{memberProfile.phone}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                <Dumbbell className="h-4 w-4 text-[#B6FF00]" />
                <span>{memberProfile.assignedCoach}</span>
              </div>
              <div className="flex items-center gap-2.5 text-[#E7E7E4]">
                <Shield className="h-4 w-4 text-[#B6FF00]" />
                <span>Member Since {formatShortDate(memberProfile.joinedOn)}</span>
              </div>
            </dl>
          </div>

          <div className="border-4 border-[#050505] bg-[#FFFFFF] p-5 shadow-[5px_5px_0_#050505]">
            <h3 className="font-display text-2xl uppercase">BODY METRICS SNAPSHOT</h3>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="border-2 border-[#050505] bg-[#E7E7E4] p-3">
                <div className="font-condensed text-[11px] font-bold uppercase text-[#292929]">
                  HEIGHT
                </div>
                <div className="font-display text-3xl uppercase">{memberProfile.heightCm} CM</div>
              </div>
              <div className="border-2 border-[#050505] bg-[#B6FF00] p-3">
                <div className="font-condensed text-[11px] font-bold uppercase text-[#050505]">
                  WEIGHT
                </div>
                <div className="font-display text-3xl uppercase">{memberProfile.weightKg} KG</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Edit Profile Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 border-4 border-[#050505] bg-[#FFFFFF] p-6 shadow-[6px_6px_0_#050505] lg:col-span-8"
        >
          <div className="border-b-2 border-[#050505] pb-3">
            <h2 className="font-display text-3xl uppercase">UPDATE PROFILE &amp; EMERGENCY INFO</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <BruteInput
                id="prof-name"
                label="Full Name"
                errorText={errors.fullName?.message}
                {...register('fullName', { required: 'Full name is required' })}
              />
            </div>

            <div>
              <BruteInput
                id="prof-email"
                type="email"
                label="Email Address"
                errorText={errors.email?.message}
                {...register('email', { required: 'Valid email is required' })}
              />
            </div>

            <div>
              <BruteInput
                id="prof-phone"
                type="tel"
                label="Phone Number"
                errorText={errors.phone?.message}
                {...register('phone', { required: 'Phone number is required' })}
              />
            </div>

            <div>
              <BruteInput
                id="prof-dob"
                type="date"
                label="Date of Birth"
                {...register('dateOfBirth')}
              />
            </div>

            <div>
              <BruteSelect
                id="prof-gender"
                label="Gender"
                options={['Male', 'Female', 'Non-Binary', 'Prefer Not to Say']}
                {...register('gender')}
              />
            </div>

            <div>
              <BruteSelect id="prof-goal" label="Training Goal" options={GOALS} {...register('goal')} />
            </div>

            <div>
              <BruteInput
                id="prof-height"
                type="number"
                label="Height (CM)"
                min={100}
                max={240}
                {...register('heightCm')}
              />
            </div>

            <div>
              <BruteInput
                id="prof-weight"
                type="number"
                label="Weight (KG)"
                min={30}
                max={250}
                {...register('weightKg')}
              />
            </div>

            <div>
              <BruteInput
                id="prof-em-name"
                label="Emergency Contact Name"
                {...register('emergencyName')}
              />
            </div>

            <div>
              <BruteInput
                id="prof-em-phone"
                label="Emergency Contact Number"
                {...register('emergencyPhone')}
              />
            </div>
          </div>

          <div className="flex justify-end border-t-2 border-[#050505] pt-4">
            <BruteButton type="submit" variant="lime" size="lg" angled>
              <CheckCircle2 className="h-4 w-4 stroke-[2.5]" />
              <span>SAVE PROFILE CHANGES</span>
            </BruteButton>
          </div>
        </form>
      </div>
    </div>
  )
}
