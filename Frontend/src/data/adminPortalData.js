export const INITIAL_GYM_MEMBERS = [
  {
    id: 'MBR-101',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@brutefit.in',
    phone: '+91 98204 71820',
    plan: 'BEAST PRO',
    status: 'ACTIVE',
    expiry: '2026-12-31',
    coach: 'Arjun Verma',
    monthlyFee: 3999,
  },
  {
    id: 'MBR-102',
    name: 'Priya Nair',
    email: 'priya.nair@brutefit.in',
    phone: '+91 98112 44019',
    plan: 'APEX ELITE',
    status: 'ACTIVE',
    expiry: '2027-02-15',
    coach: 'Ananya Rao',
    monthlyFee: 6499,
  },
  {
    id: 'MBR-103',
    name: 'Devansh Kulkarni',
    email: 'devansh.k@brutefit.in',
    phone: '+91 98711 32904',
    plan: 'IRON BASE',
    status: 'TRIAL',
    expiry: '2026-12-10',
    coach: 'Kabir Nair',
    monthlyFee: 2499,
  },
  {
    id: 'MBR-104',
    name: 'Sanya Malhotra',
    email: 'sanya.m@brutefit.in',
    phone: '+91 99103 82711',
    plan: 'BEAST PRO',
    status: 'EXPIRED',
    expiry: '2026-11-28',
    coach: 'Meera Joshi',
    monthlyFee: 3999,
  },
  {
    id: 'MBR-105',
    name: 'Karanveer Gill',
    email: 'karan.gill@brutefit.in',
    phone: '+91 98990 12045',
    plan: 'APEX ELITE',
    status: 'ACTIVE',
    expiry: '2027-01-22',
    coach: 'Vikram Rathore',
    monthlyFee: 6499,
  },
  {
    id: 'MBR-106',
    name: 'Neha Deshmukh',
    email: 'neha.d@brutefit.in',
    phone: '+91 98331 54008',
    plan: 'BEAST PRO',
    status: 'ACTIVE',
    expiry: '2027-01-05',
    coach: 'Rohan Kapoor',
    monthlyFee: 3999,
  },
]

export const INITIAL_GYM_SUBSCRIPTIONS = [
  { id: 'SUB-801', memberName: 'Aarav Sharma', plan: 'BEAST PRO', cycle: 'Monthly', start: '2026-11-01', expiry: '2026-12-31', amount: 3999, status: 'ACTIVE' },
  { id: 'SUB-802', memberName: 'Priya Nair', plan: 'APEX ELITE', cycle: 'Quarterly', start: '2026-11-15', expiry: '2027-02-15', amount: 17999, status: 'ACTIVE' },
  { id: 'SUB-803', memberName: 'Devansh Kulkarni', plan: 'IRON BASE', cycle: 'Trial (7d)', start: '2026-12-03', expiry: '2026-12-10', amount: 0, status: 'TRIAL' },
  { id: 'SUB-804', memberName: 'Sanya Malhotra', plan: 'BEAST PRO', cycle: 'Monthly', start: '2026-10-28', expiry: '2026-11-28', amount: 3999, status: 'EXPIRED' },
  { id: 'SUB-805', memberName: 'Karanveer Gill', plan: 'APEX ELITE', cycle: 'Monthly', start: '2026-11-22', expiry: '2027-01-22', amount: 6499, status: 'ACTIVE' },
]

export const INITIAL_GYM_PAYMENTS = [
  { id: 'TXN-5104', member: 'Priya Nair', plan: 'APEX ELITE (QUARTERLY)', method: 'UPI • Razorpay', date: '2026-12-01', amount: 17999, status: 'PAID' },
  { id: 'TXN-5103', member: 'Aarav Sharma', plan: 'BEAST PRO (MONTHLY)', method: 'UPI • Razorpay', date: '2026-11-30', amount: 3999, status: 'PAID' },
  { id: 'TXN-5102', member: 'Sanya Malhotra', plan: 'BEAST PRO (RENEWAL)', method: 'Card • Visa', date: '2026-11-28', amount: 3999, status: 'PENDING' },
  { id: 'TXN-5101', member: 'Karanveer Gill', plan: 'APEX ELITE (MONTHLY)', method: 'NetBanking • ICICI', date: '2026-11-22', amount: 6499, status: 'PAID' },
  { id: 'TXN-5100', member: 'Neha Deshmukh', plan: 'BEAST PRO (MONTHLY)', method: 'Cash • Front Desk', date: '2026-11-20', amount: 3999, status: 'PAID' },
]

export const INITIAL_GYM_ENQUIRIES = [
  { id: 'ENQ-401', name: 'Rohan Mehta', phone: '+91 98110 23890', interest: 'BEAST PRO + PT', source: 'Website Form', date: 'Today • 10:15 AM', status: 'PENDING' },
  { id: 'ENQ-402', name: 'Anjali Verma', phone: '+91 99104 71234', interest: 'HIIT & Conditioning Trial', source: 'QR Walk-in', date: 'Today • 09:00 AM', status: 'PENDING' },
  { id: 'ENQ-403', name: 'Siddharth Rao', phone: '+91 98222 11908', interest: 'APEX ELITE Yearly', source: 'Instagram DM', date: 'Yesterday', status: 'APPROVED' },
  { id: 'ENQ-404', name: 'Meenakshi Iyer', phone: '+91 98401 66210', interest: 'Morning Mobility Pass', source: 'Website Form', date: '2d ago', status: 'ACTIVE' },
]

export const INITIAL_ADMIN_BANNERS = [
  { id: 'BNR-1', placement: 'HERO MAIN CTA', title: 'BUILT BY DISCIPLINE — 24/7 IRON FLOOR', cta: 'JOIN THE MOVEMENT', active: true },
  { id: 'BNR-2', placement: 'PROMO RIBBON', title: 'USE CODE BRUTE20 FOR 20% OFF ANNUAL PASSES', cta: 'CLAIM OFFER', active: true },
  { id: 'BNR-3', placement: 'TRAIN HARD BANNER', title: '1-ON-1 FREE FORM ASSESSMENT TRIAL', cta: 'BOOK FREE SESSION', active: true },
  { id: 'BNR-4', placement: 'HOLIDAY SCHEDULE', title: 'SUNDAY RECOVERY BAY OPEN UNTIL 9 PM', cta: 'VIEW TIMETABLE', active: false },
]

export const INITIAL_ADMIN_ATTENDANCE = [
  { id: 'AT-901', memberId: 'BF-IND-2041', name: 'Aarav Sharma', zone: 'THE POWER CAGE', checkIn: '06:42 AM', mode: 'QR SCANNER', status: 'PRESENT' },
  { id: 'AT-902', memberId: 'BF-IND-1988', name: 'Priya Nair', zone: '45M METCON TURF', checkIn: '07:05 AM', mode: 'KEYCARD', status: 'PRESENT' },
  { id: 'AT-903', memberId: 'BF-IND-2090', name: 'Karanveer Gill', zone: 'OLYMPIC DECKS', checkIn: '07:18 AM', mode: 'QR SCANNER', status: 'PRESENT' },
  { id: 'AT-904', memberId: 'BF-IND-2104', name: 'Devansh Kulkarni', zone: 'TRIAL FLOOR', checkIn: '08:12 AM', mode: 'FRONT DESK', status: 'TRIAL' },
]

export const GYM_ADMIN_REVENUE_CHART = [
  { label: 'JUL', value: 420 },
  { label: 'AUG', value: 485 },
  { label: 'SEP', value: 510 },
  { label: 'OCT', value: 565 },
  { label: 'NOV', value: 615 },
  { label: 'DEC', value: 684 },
]

export const INITIAL_REGISTERED_GYMS = [
  { id: 'GYM-01', name: 'THE CAGE HEADQUARTERS', city: 'New Delhi', owner: 'Vikram Rathore', plan: 'ENTERPRISE OS', members: 540, mrr: 14999, status: 'ACTIVE' },
  { id: 'GYM-02', name: 'IRONWORKS BARBELL CLUB', city: 'Gurugram', owner: 'Sameer Chauhan', plan: 'PRO NETWORK', members: 380, mrr: 9999, status: 'ACTIVE' },
  { id: 'GYM-03', name: 'APEX FOUNDRY ATHLETICS', city: 'Mumbai', owner: 'Tara Deshmukh', plan: 'PRO NETWORK', members: 415, mrr: 9999, status: 'ACTIVE' },
  { id: 'GYM-04', name: 'TITAN WAREHOUSE GYM', city: 'Bengaluru', owner: 'Rishi Hegde', plan: 'STARTER CLUB', members: 190, mrr: 4999, status: 'PENDING' },
  { id: 'GYM-05', name: 'RAW STEEL FITNESS HUB', city: 'Pune', owner: 'Nikhil Joshi', plan: 'STARTER CLUB', members: 145, mrr: 4999, status: 'TRIAL' },
]

export const INITIAL_SAAS_PLANS = [
  { id: 'saas-starter', name: 'STARTER CLUB', price: 4999, membersCap: 'Up to 250 Members', branches: '1 Club Location', badge: 'SINGLE GYM', active: true },
  { id: 'saas-pro', name: 'PRO NETWORK', price: 9999, membersCap: 'Up to 1,000 Members', branches: 'Up to 3 Branches', badge: 'MOST POPULAR', active: true },
  { id: 'saas-ent', name: 'ENTERPRISE OS', price: 14999, membersCap: 'Unlimited Members', branches: 'Unlimited Franchises + Custom Domain', badge: 'FULL SAAS', active: true },
]

export const SAAS_PLATFORM_GROWTH = [
  { label: 'JUL', value: 38 },
  { label: 'AUG', value: 44 },
  { label: 'SEP', value: 51 },
  { label: 'OCT', value: 58 },
  { label: 'NOV', value: 67 },
  { label: 'DEC', value: 78 },
]
