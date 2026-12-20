import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { useAppStore } from './store/useAppStore';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/ToastContainer';
import { AiConciergeWidget } from './components/AiConciergeWidget';
import { HomePage } from './pages/HomePage';

const FlightSearchPage = lazy(() => import('./pages/FlightPages').then((m) => ({ default: m.FlightSearchPage })));
const FlightResultsPage = lazy(() => import('./pages/FlightPages').then((m) => ({ default: m.FlightResultsPage })));
const FlightDetailsPage = lazy(() => import('./pages/FlightPages').then((m) => ({ default: m.FlightDetailsPage })));
const FlightCheckoutPage = lazy(() => import('./pages/FlightPages').then((m) => ({ default: m.FlightCheckoutPage })));

const HotelSearchPage = lazy(() => import('./pages/HotelPages').then((m) => ({ default: m.HotelSearchPage })));
const HotelResultsPage = lazy(() => import('./pages/HotelPages').then((m) => ({ default: m.HotelResultsPage })));
const HotelDetailsPage = lazy(() => import('./pages/HotelPages').then((m) => ({ default: m.HotelDetailsPage })));
const RoomSelectionPage = lazy(() => import('./pages/HotelPages').then((m) => ({ default: m.RoomSelectionPage })));

const TrainSearchPage = lazy(() => import('./pages/TrainPages').then((m) => ({ default: m.TrainSearchPage })));
const TrainResultsPage = lazy(() => import('./pages/TrainPages').then((m) => ({ default: m.TrainResultsPage })));
const TrainCheckoutPage = lazy(() => import('./pages/TrainPages').then((m) => ({ default: m.TrainCheckoutPage })));
const BusSearchPage = lazy(() => import('./pages/TransportPages').then((m) => ({ default: m.BusSearchPage })));
const BusResultsPage = lazy(() => import('./pages/TransportPages').then((m) => ({ default: m.BusResultsPage })));
const BusSeatSelectionPage = lazy(() => import('./pages/TransportPages').then((m) => ({ default: m.BusSeatSelectionPage })));
const CabSearchPage = lazy(() => import('./pages/TransportPages').then((m) => ({ default: m.CabSearchPage })));
const CabResultsPage = lazy(() => import('./pages/TransportPages').then((m) => ({ default: m.CabResultsPage })));

const HolidayPackagesPage = lazy(() => import('./pages/PackagesAndPlannerPages').then((m) => ({ default: m.HolidayPackagesPage })));
const PackageDetailsPage = lazy(() => import('./pages/PackagesAndPlannerPages').then((m) => ({ default: m.PackageDetailsPage })));
const TripPlannerPage = lazy(() => import('./pages/PackagesAndPlannerPages').then((m) => ({ default: m.TripPlannerPage })));

const ActivitiesPage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.ActivitiesPage })));
const ActivityDetailsPage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.ActivityDetailsPage })));
const CruisesPage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.CruisesPage })));
const InsurancePage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.InsurancePage })));
const VisaAssistancePage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.VisaAssistancePage })));
const DestinationGuidesPage = lazy(() => import('./pages/ExperiencesAndGuidesPages').then((m) => ({ default: m.DestinationGuidesPage })));

const LoginPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.ForgotPasswordPage })));
const CustomerSupportPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.CustomerSupportPage })));
const AboutPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.ContactPage })));
const LegalPage = lazy(() => import('./pages/AuthAndInfoPages').then((m) => ({ default: m.LegalPage })));

const PaymentPage = lazy(() => import('./pages/PaymentAndBookingPages').then((m) => ({ default: m.PaymentPage })));
const PaymentSuccessPage = lazy(() => import('./pages/PaymentAndBookingPages').then((m) => ({ default: m.PaymentSuccessPage })));
const PaymentFailedPage = lazy(() => import('./pages/PaymentAndBookingPages').then((m) => ({ default: m.PaymentFailedPage })));

const CustomerDashboardPage = lazy(() => import('./pages/CustomerDashboardPages').then((m) => ({ default: m.CustomerDashboardPage })));
const MyBookingsPage = lazy(() => import('./pages/CustomerDashboardPages').then((m) => ({ default: m.MyBookingsPage })));
const BookingDetailsPage = lazy(() => import('./pages/CustomerDashboardPages').then((m) => ({ default: m.BookingDetailsPage })));
const CancellationsAndRefundsPage = lazy(() => import('./pages/CustomerDashboardPages').then((m) => ({ default: m.CancellationsAndRefundsPage })));
const WishlistPage = lazy(() => import('./pages/CustomerDashboardPages').then((m) => ({ default: m.WishlistPage })));

const PartnerRegisterPage = lazy(() => import('./pages/PartnerPages').then((m) => ({ default: m.PartnerRegisterPage })));
const PartnerDashboardPage = lazy(() => import('./pages/PartnerPages').then((m) => ({ default: m.PartnerDashboardPage })));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })));

const PageLoader: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 py-16 space-y-4">
    <div className="h-10 w-64 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
    <div className="h-64 w-full rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
  </div>
);

export function App() {
  const fetchMe = useAppStore((s) => s.fetchMe);

  useEffect(() => {
    fetchMe();
  }, [fetchMe]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#060D1B] text-slate-900 dark:text-slate-100">
        <Navbar />
        <ToastContainer />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route path="/flights" element={<FlightSearchPage />} />
              <Route path="/flights/results" element={<FlightResultsPage />} />
              <Route path="/flights/:id" element={<FlightDetailsPage />} />
              <Route path="/flights/:id/checkout" element={<FlightCheckoutPage />} />

              <Route path="/hotels" element={<HotelSearchPage />} />
              <Route path="/hotels/results" element={<HotelResultsPage />} />
              <Route path="/hotels/:id" element={<HotelDetailsPage />} />
              <Route path="/hotels/:id/rooms" element={<RoomSelectionPage />} />

              <Route path="/trains" element={<TrainSearchPage />} />
              <Route path="/trains/results" element={<TrainResultsPage />} />
              <Route path="/trains/:id/checkout" element={<TrainCheckoutPage />} />
              <Route path="/buses" element={<BusSearchPage />} />
              <Route path="/buses/results" element={<BusResultsPage />} />
              <Route path="/buses/:id/seats" element={<BusSeatSelectionPage />} />
              <Route path="/cabs" element={<CabSearchPage />} />
              <Route path="/cabs/results" element={<CabResultsPage />} />

              <Route path="/packages" element={<HolidayPackagesPage />} />
              <Route path="/packages/:id" element={<PackageDetailsPage />} />
              <Route path="/trip-planner" element={<TripPlannerPage />} />
              <Route path="/activities" element={<ActivitiesPage />} />
              <Route path="/activities/:id" element={<ActivityDetailsPage />} />
              <Route path="/cruises" element={<CruisesPage />} />
              <Route path="/insurance" element={<InsurancePage />} />
              <Route path="/visa-assistance" element={<VisaAssistancePage />} />
              <Route path="/destinations" element={<DestinationGuidesPage />} />
              <Route path="/destinations/:slug" element={<DestinationGuidesPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/forgot-password" element={<ForgotPasswordPage />} />

              <Route path="/dashboard" element={<CustomerDashboardPage />} />
              <Route path="/dashboard/bookings" element={<MyBookingsPage />} />
              <Route path="/dashboard/bookings/:id" element={<BookingDetailsPage />} />
              <Route path="/dashboard/cancellations" element={<CancellationsAndRefundsPage />} />
              <Route path="/dashboard/wishlist" element={<WishlistPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/payment/success/:bookingId" element={<PaymentSuccessPage />} />
              <Route path="/payment/failed" element={<PaymentFailedPage />} />
              <Route path="/support" element={<CustomerSupportPage />} />

              <Route path="/partner/register" element={<PartnerRegisterPage />} />
              <Route path="/partner/dashboard" element={<PartnerDashboardPage />} />
              <Route path="/admin/login" element={<LoginPage isAdminPortal />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

              <Route path="/legal/:type" element={<LegalPage />} />
              <Route path="*" element={<HomePage />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <AiConciergeWidget />
      </div>
    </BrowserRouter>
  );
}

export default App;
