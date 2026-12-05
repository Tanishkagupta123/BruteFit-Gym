export const PUBLIC_NAV_LINKS = [
  { label: 'HOME', path: '/' },
  { label: 'ABOUT', path: '/about' },
  { label: 'SERVICES', path: '/services' },
  { label: 'TRAINERS', path: '/trainers' },
  { label: 'MEMBERSHIP', path: '/membership' },
  { label: 'GALLERY', path: '/gallery' },
  { label: 'CONTACT', path: '/contact' },
]

export const PUBLIC_AUTH_LINKS = [
  { label: 'LOGIN', path: '/login' },
  { label: 'SIGN UP', path: '/register' },
]

export const CUSTOMER_SIDEBAR_ITEMS = [
  { label: 'Dashboard', path: '/customer', icon: 'LayoutDashboard', end: true },
  { label: 'My Profile', path: '/customer/profile', icon: 'User' },
  { label: 'My Membership', path: '/customer/membership', icon: 'ShieldCheck' },
  { label: 'Browse Plans', path: '/customer/plans', icon: 'Layers' },
  { label: 'Renew Membership', path: '/customer/renew', icon: 'RefreshCw' },
  { label: 'Payment History', path: '/customer/payments', icon: 'CreditCard' },
  { label: 'My Receipts', path: '/customer/receipts', icon: 'Receipt' },
  { label: 'Notifications', path: '/customer/notifications', icon: 'Bell' },
  { label: 'Change Password', path: '/customer/change-password', icon: 'KeyRound' },
  { label: 'Logout', path: '/login', icon: 'LogOut', isLogout: true },
]

export const GYM_ADMIN_SIDEBAR_ITEMS = [
  { label: 'Dashboard', path: '/gym-admin', icon: 'LayoutDashboard', end: true },
  { label: 'Members', path: '/gym-admin/members', icon: 'Users' },
  { label: 'Membership Plans', path: '/gym-admin/plans', icon: 'Layers' },
  { label: 'Subscriptions', path: '/gym-admin/subscriptions', icon: 'BadgeCheck' },
  { label: 'Payments', path: '/gym-admin/payments', icon: 'CreditCard' },
  { label: 'Enquiries', path: '/gym-admin/enquiries', icon: 'MessageSquare' },
  { label: 'Trainers', path: '/gym-admin/trainers', icon: 'Dumbbell' },
  { label: 'Services', path: '/gym-admin/services', icon: 'Zap' },
  { label: 'Gallery', path: '/gym-admin/gallery', icon: 'Image' },
  { label: 'Website CMS', path: '/gym-admin/cms', icon: 'FileEdit' },
  { label: 'Banner Management', path: '/gym-admin/banners', icon: 'SlidersHorizontal' },
  { label: 'Attendance', path: '/gym-admin/attendance', icon: 'ScanLine' },
  { label: 'Reports & Analytics', path: '/gym-admin/reports', icon: 'BarChart3' },
  { label: 'Gym Settings', path: '/gym-admin/settings', icon: 'Settings' },
  { label: 'My Profile', path: '/gym-admin/profile', icon: 'User' },
  { label: 'Logout', path: '/login', icon: 'LogOut', isLogout: true },
]

export const PORTAL_SWITCHER_ITEMS = [
  { label: 'Public Website', path: '/', tag: 'PUBLIC' },
  { label: 'Customer Portal', path: '/customer', tag: 'MEMBER' },
  { label: 'Gym Admin', path: '/gym-admin', tag: 'ADMIN' },
]
