import { Navigate, Route, Routes } from 'react-router-dom'
import CustomerLayout from '../layouts/CustomerLayout'
import GymAdminLayout from '../layouts/GymAdminLayout'
import PublicLayout from '../layouts/PublicLayout'
import CustomerChangePasswordPage from '../pages/customer/CustomerChangePasswordPage'
import CustomerDashboardPage from '../pages/customer/CustomerDashboardPage'
import CustomerMembershipPage from '../pages/customer/CustomerMembershipPage'
import CustomerNotificationsPage from '../pages/customer/CustomerNotificationsPage'
import CustomerPaymentsPage from '../pages/customer/CustomerPaymentsPage'
import CustomerPlansPage from '../pages/customer/CustomerPlansPage'
import CustomerProfilePage from '../pages/customer/CustomerProfilePage'
import CustomerReceiptsPage from '../pages/customer/CustomerReceiptsPage'
import CustomerRenewPage from '../pages/customer/CustomerRenewPage'
import GymAdminDashboardPage from '../pages/gym-admin/GymAdminDashboardPage'
import {
  GymAdminEnquiriesPage,
  GymAdminPaymentsPage,
  GymAdminPlansPage,
  GymAdminSubscriptionsPage,
} from '../pages/gym-admin/GymAdminFinancePages'
import GymAdminMembersPage from '../pages/gym-admin/GymAdminMembersPage'
import {
  GymAdminAttendancePage,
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
import EmailVerificationPage from '../pages/public/EmailVerificationPage'
import ForgotPasswordPage from '../pages/public/ForgotPasswordPage'
import GalleryPage from '../pages/public/GalleryPage'
import HomePage from '../pages/public/HomePage'
import LoginPage from '../pages/public/LoginPage'
import MembershipPage from '../pages/public/MembershipPage'
import RegisterPage from '../pages/public/RegisterPage'
import ResetPasswordPage from '../pages/public/ResetPasswordPage'
import ServicesPage from '../pages/public/ServicesPage'
import TrainersPage from '../pages/public/TrainersPage'

export default function AppRoutes() {
  return (
    <Routes>
      {/* A. PUBLIC WEBSITE (12 Pages) */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/trainers" element={<TrainersPage />} />
        <Route path="/membership" element={<MembershipPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
      </Route>

      {/* Public Auth Pages (Full-screen 50/50 split Neo-Brutalist layout) */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<EmailVerificationPage />} />

      {/* B. CUSTOMER PORTAL */}
      <Route path="/customer" element={<CustomerLayout />}>
        <Route index element={<CustomerDashboardPage />} />
        <Route path="profile" element={<CustomerProfilePage />} />
        <Route path="membership" element={<CustomerMembershipPage />} />
        <Route path="plans" element={<CustomerPlansPage />} />
        <Route path="renew" element={<CustomerRenewPage />} />
        <Route path="payments" element={<CustomerPaymentsPage />} />
        <Route path="receipts" element={<CustomerReceiptsPage />} />
        <Route path="notifications" element={<CustomerNotificationsPage />} />
        <Route path="change-password" element={<CustomerChangePasswordPage />} />
      </Route>

      {/* C. GYM ADMIN DASHBOARD */}
      <Route path="/gym-admin" element={<GymAdminLayout />}>
        <Route index element={<GymAdminDashboardPage />} />
        <Route path="members" element={<GymAdminMembersPage />} />
        <Route path="plans" element={<GymAdminPlansPage />} />
        <Route path="subscriptions" element={<GymAdminSubscriptionsPage />} />
        <Route path="payments" element={<GymAdminPaymentsPage />} />
        <Route path="enquiries" element={<GymAdminEnquiriesPage />} />
        <Route path="trainers" element={<GymAdminTrainersPage />} />
        <Route path="services" element={<GymAdminServicesPage />} />
        <Route path="gallery" element={<GymAdminGalleryPage />} />
        <Route path="cms" element={<GymAdminCmsPage />} />
        <Route path="banners" element={<GymAdminBannersPage />} />
        <Route path="attendance" element={<GymAdminAttendancePage />} />
        <Route path="reports" element={<GymAdminReportsPage />} />
        <Route path="settings" element={<GymAdminSettingsPage />} />
        <Route path="profile" element={<GymAdminProfilePage />} />
      </Route>

      <Route path="/super-admin/*" element={<Navigate to="/gym-admin" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
