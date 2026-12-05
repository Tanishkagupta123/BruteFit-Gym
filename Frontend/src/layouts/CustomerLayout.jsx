import { CUSTOMER_SIDEBAR_ITEMS } from '../data/navigationData'
import DashboardShell from './DashboardShell'

export default function CustomerLayout() {
  return (
    <DashboardShell
      portalTitle="Customer Portal"
      portalBadge="MEMBER"
      sidebarItems={CUSTOMER_SIDEBAR_ITEMS}
      sectionName="Member Dashboard"
      portalTag="CUSTOMER PORTAL"
    />
  )
}
