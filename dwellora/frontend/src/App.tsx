import React, { Suspense, lazy } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { useAppStore } from './store/useAppStore';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const ServicesPage = lazy(() => import('./pages/ServicesPage').then((m) => ({ default: m.ServicesPage })));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage').then((m) => ({ default: m.ServiceDetailPage })));
const BookingEnginePage = lazy(() => import('./pages/BookingEnginePage').then((m) => ({ default: m.BookingEnginePage })));
const SecurityServicesPage = lazy(() => import('./pages/SecurityServicesPage').then((m) => ({ default: m.SecurityServicesPage })));
const PropertyManagementPage = lazy(() => import('./pages/PropertyManagementPage').then((m) => ({ default: m.PropertyManagementPage })));
const CorporateSolutionsPage = lazy(() => import('./pages/CorporateSolutionsPage').then((m) => ({ default: m.CorporateSolutionsPage })));
const BecomePartnerPage = lazy(() => import('./pages/BecomePartnerPage').then((m) => ({ default: m.BecomePartnerPage })));
const AboutPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.ContactPage })));
const FaqPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.FaqPage })));
const PolicyPage = lazy(() => import('./pages/InfoPages').then((m) => ({ default: m.PolicyPage })));

const LoginPage = lazy(() => import('./pages/auth/LoginPage').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/auth/RegisterPage').then((m) => ({ default: m.RegisterPage })));
const ProviderRegisterPage = lazy(() => import('./pages/auth/ProviderRegisterPage').then((m) => ({ default: m.ProviderRegisterPage })));
const AgencyRegisterPage = lazy(() => import('./pages/auth/AgencyRegisterPage').then((m) => ({ default: m.AgencyRegisterPage })));

const CustomerPortal = lazy(() => import('./pages/portals/CustomerPortal').then((m) => ({ default: m.CustomerPortal })));
const ProviderPortal = lazy(() => import('./pages/portals/ProviderPortal').then((m) => ({ default: m.ProviderPortal })));
const AgencyPortal = lazy(() => import('./pages/portals/AgencyPortal').then((m) => ({ default: m.AgencyPortal })));
const AdminPortal = lazy(() => import('./pages/portals/AdminPortal').then((m) => ({ default: m.AdminPortal })));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

const ProtectedRoute: React.FC<{ roles: string[]; children: React.ReactNode }> = ({ roles, children }) => {
  const { user } = useAppStore();
  if (!user) return <Navigate to={roles.includes('admin') ? '/admin/login' : '/login'} replace />;
  if (!roles.includes(user.role)) return <Navigate to="/" replace />;
  return <>{children}</>;
};

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Layout>
          <Suspense
            fallback={
              <div className="min-h-[60vh] flex items-center justify-center text-sm font-semibold text-slate-500">
                Loading DWELLORA...
              </div>
            }
          >
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/services/:category" element={<ServicesPage />} />
              <Route path="/service/:slug" element={<ServiceDetailPage />} />
              <Route path="/book" element={<BookingEnginePage />} />
              <Route path="/security-services" element={<SecurityServicesPage />} />
              <Route path="/property-management" element={<PropertyManagementPage />} />
              <Route path="/corporate-solutions" element={<CorporateSolutionsPage />} />
              <Route path="/become-a-partner" element={<BecomePartnerPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy-policy" element={<PolicyPage title="Privacy Policy" type="privacy" />} />
              <Route path="/terms" element={<PolicyPage title="Terms of Service" type="terms" />} />
              <Route path="/cancellation-policy" element={<PolicyPage title="Cancellation & Refund Policy" type="cancellation" />} />

              {/* Customer Routes */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/customer/dashboard" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="overview" /></ProtectedRoute>} />
              <Route path="/customer/bookings" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="bookings" /></ProtectedRoute>} />
              <Route path="/customer/addresses" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="addresses" /></ProtectedRoute>} />
              <Route path="/customer/payments" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="payments" /></ProtectedRoute>} />
              <Route path="/customer/profile" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="profile" /></ProtectedRoute>} />
              <Route path="/customer/support" element={<ProtectedRoute roles={['customer', 'corporate', 'admin']}><CustomerPortal section="support" /></ProtectedRoute>} />

              {/* Provider Routes */}
              <Route path="/provider/register" element={<ProviderRegisterPage />} />
              <Route path="/provider/dashboard" element={<ProtectedRoute roles={['provider', 'admin']}><ProviderPortal section="overview" /></ProtectedRoute>} />
              <Route path="/provider/bookings" element={<ProtectedRoute roles={['provider', 'admin']}><ProviderPortal section="bookings" /></ProtectedRoute>} />
              <Route path="/provider/services" element={<ProtectedRoute roles={['provider', 'admin']}><ProviderPortal section="services" /></ProtectedRoute>} />
              <Route path="/provider/earnings" element={<ProtectedRoute roles={['provider', 'admin']}><ProviderPortal section="earnings" /></ProtectedRoute>} />
              <Route path="/provider/profile" element={<ProtectedRoute roles={['provider', 'admin']}><ProviderPortal section="profile" /></ProtectedRoute>} />

              {/* Agency Routes */}
              <Route path="/agency/register" element={<AgencyRegisterPage />} />
              <Route path="/agency/dashboard" element={<ProtectedRoute roles={['agency', 'admin']}><AgencyPortal section="overview" /></ProtectedRoute>} />
              <Route path="/agency/staff" element={<ProtectedRoute roles={['agency', 'admin']}><AgencyPortal section="staff" /></ProtectedRoute>} />
              <Route path="/agency/contracts" element={<ProtectedRoute roles={['agency', 'admin']}><AgencyPortal section="contracts" /></ProtectedRoute>} />
              <Route path="/agency/deployments" element={<ProtectedRoute roles={['agency', 'admin']}><AgencyPortal section="deployments" /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<LoginPage adminMode />} />
              <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminPortal section="overview" /></ProtectedRoute>} />
              <Route path="/admin/customers" element={<ProtectedRoute roles={['admin']}><AdminPortal section="customers" /></ProtectedRoute>} />
              <Route path="/admin/providers" element={<ProtectedRoute roles={['admin']}><AdminPortal section="providers" /></ProtectedRoute>} />
              <Route path="/admin/agencies" element={<ProtectedRoute roles={['admin']}><AdminPortal section="agencies" /></ProtectedRoute>} />
              <Route path="/admin/bookings" element={<ProtectedRoute roles={['admin']}><AdminPortal section="bookings" /></ProtectedRoute>} />
              <Route path="/admin/services" element={<ProtectedRoute roles={['admin']}><AdminPortal section="services" /></ProtectedRoute>} />
              <Route path="/admin/payments" element={<ProtectedRoute roles={['admin']}><AdminPortal section="payments" /></ProtectedRoute>} />
              <Route path="/admin/reports" element={<ProtectedRoute roles={['admin']}><AdminPortal section="reports" /></ProtectedRoute>} />
              <Route path="/admin/settings" element={<ProtectedRoute roles={['admin']}><AdminPortal section="settings" /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </BrowserRouter>
    </QueryClientProvider>
  );
}

export default App;
