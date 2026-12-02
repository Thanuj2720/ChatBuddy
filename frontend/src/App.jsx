import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ChatPage } from './pages/ChatPage';
import { FaqPage } from './pages/FaqPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminFaqsPage } from './pages/AdminFaqsPage';
import { AdminIntentsPage } from './pages/AdminIntentsPage';
import { AdminEscalationsPage } from './pages/AdminEscalationsPage';
import { AdminKnowledgePage } from './pages/AdminKnowledgePage';
import { NotFoundPage } from './pages/NotFoundPage';

// Protected Route for authenticated users
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return null;
  return isAuthenticated ? children : <Navigate to="/login" replace />;
};

// Protected Route for Admins and Agents
const AdminRoute = ({ children }) => {
  const { isAuthenticated, isAgent, loading } = useAuth();
  if (loading) return null;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAgent) return <Navigate to="/chat" replace />;
  return children;
};

export const App = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
          <Routes>
            {/* Public Layout Routes */}
            <Route element={<AppLayout showSidebar={false} />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/faqs" element={<FaqPage />} />
            </Route>

            {/* Auth Routes */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Application Chat Layout */}
            <Route
              element={
                <ProtectedRoute>
                  <AppLayout showSidebar={true} />
                </ProtectedRoute>
              }
            >
              <Route path="/chat" element={<ChatPage />} />
            </Route>

            {/* Admin Management Layout */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AppLayout showSidebar={true} />
                </AdminRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="faqs" element={<AdminFaqsPage />} />
              <Route path="intents" element={<AdminIntentsPage />} />
              <Route path="knowledge" element={<AdminKnowledgePage />} />
              <Route path="escalations" element={<AdminEscalationsPage />} />
            </Route>

            {/* 404 Route */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  </ThemeProvider>
  );
};

export default App;
