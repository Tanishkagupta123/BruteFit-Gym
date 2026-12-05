export const INITIAL_MEMBER_PROFILE = {
  memberId: 'BF-IND-2041',
  fullName: 'Aarav Sharma',
  email: 'aarav.sharma@brutefit.in',
  phone: '+91 98204 71820',
  clubName: 'THE CAGE HEADQUARTERS — CONNAUGHT PLACE',
  dateOfBirth: '1997-08-14',
  gender: 'Male',
  heightCm: '179',
  weightKg: '81',
  goal: 'Strength & Body Recomposition',
  emergencyName: 'Rohan Sharma',
  emergencyPhone: '+91 98204 71800',
  assignedCoach: 'ARJUN VERMA • STRENGTH COACH',
  joinedOn: '2025-11-10',
}

export const INITIAL_CUSTOMER_MEMBERSHIP = {
  planId: 'beast-pro',
  planName: 'BEAST PRO',
  billingCycle: 'Monthly',
  status: 'ACTIVE',
  startDate: '2026-11-01',
  expiryDate: '2026-12-31',
  daysRemaining: 28,
  monthlyPrice: 3999,
  autoRenew: true,
  freezeDaysUsed: 0,
  freezeDaysMax: 15,
  perks: [
    '24/7 Keycard & App QR Floor Access',
    'Unlimited Strength & Conditioning Classes',
    '2x 1-on-1 Personal Coach Check-Ins / Month',
    'Biometric Body Composition Scans',
    'Guest Weekend Pass (1/Month)',
  ],
}

export const CUSTOMER_PLANS_CATALOG = [
  {
    id: 'iron-base',
    name: 'IRON BASE',
    tagline: 'Essential open floor + calibrated rack access',
    monthlyPrice: 2499,
    quarterlyPrice: 6799,
    yearlyPrice: 24999,
    badge: 'STANDARD',
    features: [
      'Open Floor & Calibrated Squat Racks',
      '5:00 AM – 11:00 PM Club Hours',
      'Locker & Cold Shower Access',
      '1 Baseline Onboarding Assessment',
    ],
  },
  {
    id: 'beast-pro',
    name: 'BEAST PRO',
    tagline: 'All-access 24/7 floor + HIIT blocks & coach guidance',
    monthlyPrice: 3999,
    quarterlyPrice: 10999,
    yearlyPrice: 39999,
    badge: 'MOST POPULAR',
    features: [
      '24/7 Keycard & QR Floor Access',
      'Unlimited HIIT & Conditioning Blocks',
      '2x Personal Coach Form Reviews / Month',
      'InBody Biometric Scans & Macro Targets',
    ],
  },
  {
    id: 'apex-elite',
    name: 'APEX ELITE',
    tagline: 'Private locker, weekly 1-on-1 PT & multi-club passport',
    monthlyPrice: 6499,
    quarterlyPrice: 17999,
    yearlyPrice: 64999,
    badge: 'UNLIMITED PT',
    features: [
      'All-Club Multi-City Access Passport',
      'Weekly 1-on-1 Personal Training Session',
      'Dedicated Gear Locker & Laundry Service',
      'Recovery Lounge, Cryo & Unlimited Guest Passes',
    ],
  },
]

export const PROMO_CODES = {
  BRUTE20: 0.2,
  IRON10: 0.1,
  FIRST15: 0.15,
}

export const INITIAL_CUSTOMER_PAYMENTS = [
  {
    id: 'PAY-2026-108',
    receiptNo: 'REC-BF-9084',
    date: '2026-11-01',
    planName: 'BEAST PRO (MONTHLY)',
    method: 'UPI • Razorpay',
    subtotal: 3389,
    gstAmount: 610,
    amount: 3999,
    status: 'PAID',
    transactionRef: 'RZP_84KLM92Q11',
  },
  {
    id: 'PAY-2026-094',
    receiptNo: 'REC-BF-8841',
    date: '2026-10-01',
    planName: 'BEAST PRO (MONTHLY)',
    method: 'Card • Visa **4912',
    subtotal: 3389,
    gstAmount: 610,
    amount: 3999,
    status: 'PAID',
    transactionRef: 'RZP_72JHG41X08',
  },
  {
    id: 'PAY-2026-079',
    receiptNo: 'REC-BF-8510',
    date: '2026-09-01',
    planName: 'IRON BASE (MONTHLY)',
    method: 'UPI • PhonePe',
    subtotal: 2118,
    gstAmount: 381,
    amount: 2499,
    status: 'PAID',
    transactionRef: 'RZP_55PQR19Z03',
  },
  {
    id: 'PAY-2026-061',
    receiptNo: 'REC-BF-8102',
    date: '2026-08-05',
    planName: 'PT ASSESSMENT PACK',
    method: 'Card • Mastercard **1804',
    subtotal: 1271,
    gstAmount: 229,
    amount: 1500,
    status: 'PENDING',
    transactionRef: 'RZP_31WNV09A02',
  },
  {
    id: 'PAY-2026-044',
    receiptNo: 'REC-BF-7901',
    date: '2026-07-01',
    planName: 'IRON BASE (MONTHLY)',
    method: 'NetBanking • HDFC',
    subtotal: 2118,
    gstAmount: 381,
    amount: 2499,
    status: 'PAID',
    transactionRef: 'RZP_19DFG42K77',
  },
]

export const WEEKLY_ATTENDANCE_CHART = [
  { label: 'MON', value: 75 },
  { label: 'TUE', value: 60 },
  { label: 'WED', value: 90 },
  { label: 'THU', value: 0 },
  { label: 'FRI', value: 85 },
  { label: 'SAT', value: 95 },
  { label: 'SUN', value: 45 },
]

export const INITIAL_CHECKIN_LOGS = [
  { id: 'CHK-11', date: '2026-12-03', time: '06:42 AM', zone: 'CALIBRATED BARBELL FLOOR', duration: '74 MIN', status: 'PRESENT' },
  { id: 'CHK-10', date: '2026-12-01', time: '06:30 AM', zone: 'TURF & HIIT ZONE', duration: '62 MIN', status: 'PRESENT' },
  { id: 'CHK-09', date: '2026-11-29', time: '07:15 AM', zone: '1-ON-1 PT DECK', duration: '85 MIN', status: 'PRESENT' },
  { id: 'CHK-08', date: '2026-11-27', time: '06:50 AM', zone: 'CALIBRATED BARBELL FLOOR', duration: '70 MIN', status: 'PRESENT' },
]

export const UPCOMING_MEMBER_SESSIONS = [
  {
    id: 'SES-1',
    title: 'HEAVY LOWER BODY + BAR VELOCITY',
    coach: 'COACH ARJUN VERMA',
    slot: 'Tomorrow • 07:00 AM',
    zone: 'Rack Bay 03',
  },
  {
    id: 'SES-2',
    title: 'METCON SLED & ASSAULT INTERVALS',
    coach: 'COACH ANANYA RAO',
    slot: 'Saturday • 08:30 AM',
    zone: '45m Turf Track',
  },
]
