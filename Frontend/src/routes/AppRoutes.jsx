import { Navigate, Route, Routes } from 'react-router-dom'
import GymAdminLayout from '../layouts/GymAdminLayout'
import PublicLayout from '../layouts/PublicLayout'
import GymAdminDashboardPage from '../pages/gym-admin/GymAdminDashboardPage'
import {
  GymAdminEnquiriesPage,
  GymAdminPlansPage,
  GymAdminSubscriptionsPage,
} from '../pages/gym-admin/GymAdminFinancePages'
import GymAdminMembersPage from '../pages/gym-admin/GymAdminMembersPage'
import {
  GymAdminProfilePage,
  GymAdminReportsPage,
  GymAdminSettingsPage,
} from '../pages/gym-admin/GymAdminOpsPages'
import {
  GymAdminBannersPage,
  GymAdminCmsPage,
  GymAdminGalleryPage,
  GymAdminServicesPage,
  GymAdminTrainersPage,
} from '../pages/gym-admin/GymAdminWebsitePages'
import AboutPage from '../pages/public/AboutPage'
import ContactPage from '../pages/public/ContactPage'
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage'
import GalleryPage from '../pages/public/GalleryPage'
import HomePage from '../pages/public/HomePage'
import LoginPage from '../pages/public/LoginPage'
import MembershipPage from '../pages/public/MembershipPage'
import ResetPasswordPage from '../pages/public/ResetPasswordPage'
import ServicesPage from '../pages/public/ServicesPage'
import TrainersPage from '../pages/public/TrainersPage'
import PortalLoginPage from '../pages/public/PortalLoginPage'
import SuperAdminLayout from '../layouts/SuperAdminLayout'
import SuperAdminDashboardPage from '../pages/super-admin/SuperAdminDashboardPage'
import { SuperAdminAddGymPage, SuperAdminApprovalsPage, SuperAdminGymsPage, SuperAdminRegistrationsPage } from '../pages/super-admin/SuperAdminClubsPages'
import { SuperAdminAnalyticsPage, SuperAdminPricingPage, SuperAdminSettingsPage, SuperAdminSubscriptionsPage } from '../pages/super-admin/SuperAdminPlatformPages'

function PortalGate({ children }) {
  const token = localStorage.getItem('brutefit_platform_access_token')
  const role = localStorage.getItem('brutefit_platform_role')
  return token && role === 'SUPER_ADMIN' ? children : <Navigate to="/saas-login" replace />
}

export default function AppRoutes() {
  return (
    <Routes>
      {/* A. PUBLIC WEBSITE */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/trainers" element={<TrainersPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Private Admin Auth Gate (not linked publicly anywhere) */}
      <Route path="/cage-admin" element={<LoginPage />} />
      <Route path="/gym-admin/login" element={<LoginPage />} />
      <Route path="/saas-login" element={<PortalLoginPage />} />
      <Route path="/login" element={<Navigate to="/cage-admin" replace />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* B. GYM ADMIN DASHBOARD (Protected — redirects unauthenticated visitors to /cage-admin) */}
      <Route path="/admin" element={<Navigate to="/gym-admin" replace />} />
      <Route path="/gym-admin" element={<GymAdminLayout />}>
        <Route index element={<GymAdminDashboardPage />} />
        <Route path="members" element={<GymAdminMembersPage />} />
        <Route path="plans" element={<GymAdminPlansPage />} />
        <Route path="subscriptions" element={<GymAdminSubscriptionsPage />} />
        <Route path="enquiries" element={<GymAdminEnquiriesPage />} />
        <Route path="trainers" element={<GymAdminTrainersPage />} />
        <Route path="services" element={<GymAdminServicesPage />} />
        <Route path="gallery" element={<GymAdminGalleryPage />} />
        <Route path="cms" element={<GymAdminCmsPage />} />
        <Route path="banners" element={<GymAdminBannersPage />} />
        <Route path="reports" element={<GymAdminReportsPage />} />
        <Route path="settings" element={<GymAdminSettingsPage />} />
        <Route path="profile" element={<GymAdminProfilePage />} />
      </Route>

      <Route path="/super-admin" element={<PortalGate><SuperAdminLayout /></PortalGate>}>
        <Route index element={<SuperAdminDashboardPage />} />
        <Route path="gyms" element={<SuperAdminGymsPage />} />
        <Route path="gyms/new" element={<SuperAdminAddGymPage />} />
        <Route path="registrations" element={<SuperAdminRegistrationsPage />} />
        <Route path="approvals" element={<SuperAdminApprovalsPage />} />
        <Route path="subscriptions" element={<SuperAdminSubscriptionsPage />} />
        <Route path="pricing" element={<SuperAdminPricingPage />} />
        <Route path="analytics" element={<SuperAdminAnalyticsPage />} />
        <Route path="settings" element={<SuperAdminSettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
