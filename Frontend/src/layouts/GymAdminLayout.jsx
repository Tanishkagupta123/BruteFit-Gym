import { Navigate, useLocation } from 'react-router-dom'
import { GYM_ADMIN_SIDEBAR_ITEMS } from '../data/navigationData'
import { useAppContext } from '../hooks/useAppContext'
import DashboardShell from './DashboardShell'

export default function GymAdminLayout() {
  const { isAdminAuthenticated } = useAppContext()
  const location = useLocation()

  if (!isAdminAuthenticated) {
    return <Navigate to="/cage-admin" state={{ from: location.pathname }} replace />
  }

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
