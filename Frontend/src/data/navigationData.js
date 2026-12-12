export const PUBLIC_NAV_LINKS = [
  { label: 'HOME', path: '/' },
  { label: 'ABOUT', path: '/about' },
  { label: 'SERVICES', path: '/services' },
  { label: 'TRAINERS', path: '/trainers' },
  { label: 'MEMBERSHIP', path: '/membership' },
  { label: 'GALLERY', path: '/gallery' },
  { label: 'CONTACT', path: '/contact' },
]

export const GYM_ADMIN_SIDEBAR_ITEMS = [
  { label: 'Dashboard', path: '/gym-admin', icon: 'LayoutDashboard', end: true },
  { label: 'Members', path: '/gym-admin/members', icon: 'Users' },
  { label: 'Membership Plans', path: '/gym-admin/plans', icon: 'Layers' },
  { label: 'Subscriptions', path: '/gym-admin/subscriptions', icon: 'BadgeCheck' },
  { label: 'Enquiries', path: '/gym-admin/enquiries', icon: 'MessageSquare' },
  { label: 'Trainers', path: '/gym-admin/trainers', icon: 'Dumbbell' },
  { label: 'Services', path: '/gym-admin/services', icon: 'Zap' },
  { label: 'Gallery', path: '/gym-admin/gallery', icon: 'Image' },
  { label: 'Website CMS', path: '/gym-admin/cms', icon: 'FileEdit' },
  { label: 'Banner Management', path: '/gym-admin/banners', icon: 'SlidersHorizontal' },
  { label: 'Attendance', path: '/gym-admin/attendance', icon: 'ScanLine', hidden: true },
  { label: 'Reports & Analytics', path: '/gym-admin/reports', icon: 'BarChart3' },
  { label: 'Gym Settings', path: '/gym-admin/settings', icon: 'Settings' },
  { label: 'My Profile', path: '/gym-admin/profile', icon: 'User' },
  { label: 'Logout', path: '/cage-admin', icon: 'LogOut', isLogout: true },
]

export const SUPER_ADMIN_SIDEBAR_ITEMS = [
  { label: 'Overview', path: '/super-admin', icon: 'LayoutDashboard', end: true },
  { label: 'Gyms', path: '/super-admin/gyms', icon: 'Building2' },
  { label: 'Approvals', path: '/super-admin/approvals', icon: 'CheckSquare' },
  { label: 'Subscriptions', path: '/super-admin/subscriptions', icon: 'CreditCard' },
  { label: 'Pricing', path: '/super-admin/pricing', icon: 'Layers' },
  { label: 'Analytics', path: '/super-admin/analytics', icon: 'BarChart3' },
  { label: 'Settings', path: '/super-admin/settings', icon: 'Settings' },
  { label: 'Sign out', path: '/saas-login', icon: 'LogOut', isLogout: true },
]
