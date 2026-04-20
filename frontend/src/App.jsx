import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './context/AuthContext'

import Navbar          from './components/Navbar'
import Home            from './pages/Home'
import ListingDetail   from './pages/ListingDetail'
import Login           from './pages/Login'
import Register        from './pages/Register'
import OwnerDashboard  from './pages/OwnerDashboard'
import Inbox           from './pages/Inbox'
import AddListing      from './pages/AddListing'

function ProtectedRoute({ children, role }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full"/></div>
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/"              element={<Home />} />
        <Route path="/listing/:id"   element={<ListingDetail />} />
        <Route path="/login"         element={<Login />} />
        <Route path="/register"      element={<Register />} />
        <Route path="/inbox"         element={<ProtectedRoute><Inbox /></ProtectedRoute>} />
        <Route path="/dashboard"     element={<ProtectedRoute role="owner"><OwnerDashboard /></ProtectedRoute>} />
        <Route path="/add-listing"   element={<ProtectedRoute role="owner"><AddListing /></ProtectedRoute>} />
        <Route path="*"              element={<Navigate to="/" />} />
      </Routes>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}