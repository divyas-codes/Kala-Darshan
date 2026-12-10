import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ToastContainer } from './components/ToastContainer';
import { AppProvider } from './context/AppContext';
import { AuthProvider } from './context/AuthContext.jsx';
import { NotificationProvider } from './context/NotificationContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPanelPage } from './pages/AdminPanelPage';
import { ArtisanDashboardPage } from './pages/ArtisanDashboardPage';
import { ArtisanProfilePage } from './pages/ArtisanProfilePage';
import { ArtisansPage } from './pages/ArtisansPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { ContactPage } from './pages/ContactPage';
import { CustomOrderPage } from './pages/CustomOrderPage';
import { EventsPage } from './pages/EventsPage';
import { FaqPage } from './pages/FaqPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.jsx';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage.jsx';
import { OrdersPage } from './pages/OrdersPage';
import { PrivacyPage, ReturnPolicyPage, TermsPage } from './pages/PolicyPages';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage.jsx';
import { ReturnsPage } from './pages/ReturnsPage';
import { ShopPage } from './pages/ShopPage';
import { SignupPage } from './pages/SignupPage.jsx';
import { StoriesPage } from './pages/StoriesPage';

/**
 * Scrolls viewport smoothly to top on route navigation.
 */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/**
 * Root Kaladarshan SPA shell configuring AppProvider, NotificationProvider, sticky Navbar,
 * all 17+ marketplace routes, Footer, and Toast notifications.
 */
export default function App() {
  return (
    <AppProvider>
      <AuthProvider>
        <NotificationProvider>
          <BrowserRouter>
            <ScrollToTop />
            <div className="min-h-screen flex flex-col bg-[#F6EFE3] dark:bg-[#1A1411] text-[#3B2A20] dark:text-[#F3EAE0]">
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-[#C2643F] focus:text-white"
              >
                Skip to main content
              </a>
              <Navbar />
              <main id="main-content" className="flex-1">
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                  <Route path="/reset-password" element={<ResetPasswordPage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/product/:id" element={<ProductDetailPage />} />
                  <Route path="/artisans" element={<ArtisansPage />} />
                  <Route path="/artisan/:id" element={<ArtisanProfilePage />} />
                  <Route path="/stories" element={<StoriesPage />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<CheckoutPage />} />
                  <Route
                    path="/orders"
                    element={
                      <ProtectedRoute allow="auth">
                        <OrdersPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/returns"
                    element={
                      <ProtectedRoute allow="auth">
                        <ReturnsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/custom-order" element={<CustomOrderPage />} />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute allow="auth">
                        <AccountPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/artisan"
                    element={
                      <ProtectedRoute allow="artisan">
                        <ArtisanDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/artisan-dashboard"
                    element={
                      <ProtectedRoute allow="artisan">
                        <ArtisanDashboardPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/admin"
                    element={
                      <ProtectedRoute allow="admin">
                        <AdminPanelPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/events" element={<EventsPage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/faq" element={<FaqPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/privacy" element={<PrivacyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="/return-policy" element={<ReturnPolicyPage />} />
                  <Route path="*" element={<HomePage />} />
                </Routes>
              </main>
              <Footer />
              <ToastContainer />
            </div>
          </BrowserRouter>
        </NotificationProvider>
      </AuthProvider>
    </AppProvider>
  );
}
