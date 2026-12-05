import { GYM_ADMIN_SIDEBAR_ITEMS } from '../data/navigationData'
import DashboardShell from './DashboardShell'

export default function GymAdminLayout() {
  return (
    <DashboardShell
      portalTitle="Gym Operations"
      portalBadge="ADMIN"
      sidebarItems={GYM_ADMIN_SIDEBAR_ITEMS}
      sectionName="Gym Admin Console"
      portalTag="GYM ADMIN"
    />
  )
}
