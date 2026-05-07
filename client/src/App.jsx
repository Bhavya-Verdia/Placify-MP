import { lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import Navbar from './components/Navbar'
import ProtectedRoute from './components/ProtectedRoute'
import PublicOnlyRoute from './components/PublicOnlyRoute'
import ErrorBoundary from './components/ErrorBoundary'
import { useAuth } from './context/useAuth'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider } from './context/ToastContext'

// Lazy-load all pages for code splitting — dramatically reduces initial bundle size
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Register = lazy(() => import('./pages/Register'))
const OAuthCallback = lazy(() => import('./pages/OAuthCallback'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Analyze = lazy(() => import('./pages/Analyze'))
const Results = lazy(() => import('./pages/Results'))
const ResumeEnhance = lazy(() => import('./pages/ResumeEnhance'))
const MockInterview = lazy(() => import('./pages/MockInterview'))
const CareerCoach = lazy(() => import('./pages/CareerCoach'))

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-surface dark:bg-[#141210]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full border-4 animate-spin" style={{ borderColor: 'rgba(201,168,76,0.25)', borderTopColor: '#C9A84C' }} />
        <p className="font-headline font-bold text-on-surface-variant dark:text-stone-400 animate-pulse text-sm">Loading...</p>
      </div>
    </div>
  )
}

function ProtectedLayout() {
  return (
    <ProtectedRoute>
      <Navbar />
      <Outlet />
    </ProtectedRoute>
  )
}

function AppContent() {
  const { user, loading } = useAuth()
  const location = useLocation()

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={
          <PageTransition><Landing /></PageTransition>
        } />
        <Route path="/login" element={<PublicOnlyRoute><PageTransition><Login /></PageTransition></PublicOnlyRoute>} />
        <Route path="/register" element={<PublicOnlyRoute><PageTransition><Register /></PageTransition></PublicOnlyRoute>} />
        <Route path="/auth/callback" element={<PageTransition><OAuthCallback /></PageTransition>} />
        
        <Route element={<ProtectedLayout />}>
          <Route path="/dashboard" element={<PageTransition><Dashboard /></PageTransition>} />
          <Route path="/analyze" element={<PageTransition><Analyze /></PageTransition>} />
          <Route path="/results/:id" element={<PageTransition><Results /></PageTransition>} />
          <Route path="/resume/enhance" element={<PageTransition><ResumeEnhance /></PageTransition>} />
          <Route path="/interview" element={<PageTransition><MockInterview /></PageTransition>} />
          <Route path="/coach" element={<PageTransition><CareerCoach /></PageTransition>} />
        </Route>

        <Route path="*" element={<Navigate to={!loading && user ? '/dashboard' : '/'} replace />} />
      </Routes>
    </AnimatePresence>
  )
}

function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.99 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -10, scale: 0.99 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="w-full min-h-screen"
    >
      {children}
    </motion.div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <ErrorBoundary>
          <Suspense fallback={<PageLoader />}>
            <AppContent />
          </Suspense>
        </ErrorBoundary>
      </ToastProvider>
    </ThemeProvider>
  )
}
