import { useEffect, useState } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import { AdminLayout } from './components/AdminLayout';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProtectedRoute } from './components/ProtectedRoute';
import { SmoothScroll } from './components/SmoothScroll';
import { AuthProvider } from './context/AuthContext';
import { fetchPublicSettings } from './lib/api';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminSettingsPage } from './pages/admin/AdminSettingsPage';
import { AdminTourFormPage } from './pages/admin/AdminTourFormPage';
import { AdminToursPage } from './pages/admin/AdminToursPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TourDetailPage } from './pages/TourDetailPage';

function ScrollToHash() {
  const { hash, pathname } = useLocation();

  useEffect(() => {
    if (!hash) return;
    const id = hash.replace('#', '');
    const timer = window.setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }, 80);
    return () => window.clearTimeout(timer);
  }, [hash, pathname]);

  return null;
}

function PublicLayout({
  defaultWhatsappNumber,
}: {
  defaultWhatsappNumber: string;
}) {
  return (
    <SmoothScroll>
      <ScrollToHash />
      <div className="noise-overlay flex min-h-screen flex-col bg-[#F4F3EF] text-[#0D0D0D]">
        <Navbar />
        <main className="flex-1">
          <Outlet />
        </main>
        <Footer defaultWhatsappNumber={defaultWhatsappNumber} />
        <FloatingWhatsAppButton
          defaultWhatsappNumber={defaultWhatsappNumber}
        />
      </div>
    </SmoothScroll>
  );
}

export function App() {
  const [defaultWhatsappNumber, setDefaultWhatsappNumber] =
    useState<string>('+919800000000');

  useEffect(() => {
    let active = true;

    async function loadSettings() {
      try {
        const settings = await fetchPublicSettings();
        if (active && settings.defaultWhatsappNumber) {
          setDefaultWhatsappNumber(settings.defaultWhatsappNumber);
        }
      } catch {
        // Keep safe fallback if settings endpoint is temporarily unavailable
      }
    }

    loadSettings();
    return () => {
      active = false;
    };
  }, []);

  return (
    <HelmetProvider>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            {/* Public Routes */}
            <Route
              element={
                <PublicLayout defaultWhatsappNumber={defaultWhatsappNumber} />
              }
            >
              <Route
                path="/"
                element={
                  <HomePage defaultWhatsappNumber={defaultWhatsappNumber} />
                }
              />
              <Route
                path="/tours/:slug"
                element={
                  <TourDetailPage
                    defaultWhatsappNumber={defaultWhatsappNumber}
                  />
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>

            {/* Admin Auth Route */}
            <Route path="/admin/login" element={<AdminLoginPage />} />

            {/* Protected Admin Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route
                  index
                  element={<Navigate to="/admin/tours" replace />}
                />
                <Route path="tours" element={<AdminToursPage />} />
                <Route path="tours/new" element={<AdminTourFormPage />} />
                <Route path="tours/:id" element={<AdminTourFormPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>
            </Route>
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </HelmetProvider>
  );
}

export default App;
