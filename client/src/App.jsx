import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { getCurrentUser } from './store/slices/authSlice'
import Login from './pages/Login'
import Signup from './pages/Signup'
import OfficerDashboard from './pages/dashboards/OfficerDashboard'
import StaffDashboard from './pages/dashboards/StaffDashboard'
import StudentDashboard from './pages/dashboards/StudentDashboard'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  const dispatch = useDispatch()
  const { user, token } = useSelector((state) => state.auth)
  const [authChecked, setAuthChecked] = useState(false)

  useEffect(() => {
    const checkAuth = async () => {
      if (token && !user) {
        try {
          await dispatch(getCurrentUser()).unwrap()
        } catch (error) {
          // Token is invalid, will be handled by the rejected case
          console.log('Authentication failed:', error)
        }
      }
      setAuthChecked(true)
    }

    checkAuth()
  }, [token, user, dispatch])

  // Show loading while checking authentication
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <Login />} />
      <Route path="/signup" element={user ? <Navigate to="/dashboard" replace /> : <Signup />} />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            {user?.role === 'PLACEMENT_OFFICER' && <OfficerDashboard />}
            {user?.role === 'PLACEMENT_STAFF' && <StaffDashboard />}
            {user?.role === 'STUDENT' && <StudentDashboard />}
            {!user && <Navigate to="/login" replace />}
          </ProtectedRoute>
        }
      />
      <Route path="/" element={<Navigate to={user ? "/dashboard" : "/login"} replace />} />
    </Routes>
  )
}

export default App

