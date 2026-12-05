import { SUPER_ADMIN_SIDEBAR_ITEMS } from '../data/navigationData'
import DashboardShell from './DashboardShell'

export default function SuperAdminLayout() {
  return (
    <DashboardShell
      portalTitle="Multi-Gym SaaS"
      portalBadge="SUPER ADMIN"
      sidebarItems={SUPER_ADMIN_SIDEBAR_ITEMS}
      sectionName="Platform Command"
      portalTag="SAAS SUPER ADMIN"
    />
  )
}
