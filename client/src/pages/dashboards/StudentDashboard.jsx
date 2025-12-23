import { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import StatusBadge from '../../components/StatusBadge'

export default function StudentDashboard() {
  const { user } = useSelector((state) => state.auth)
  const [activeTab, setActiveTab] = useState('drives')
  const [drives, setDrives] = useState([])
  const [studentProfile, setStudentProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [showProfileForm, setShowProfileForm] = useState(false)
  const [profileFormData, setProfileFormData] = useState({
    name: '',
    rollNumber: '',
    email: '',
    department: '',
    cgpa: '',
    backlogs: '',
    skills: '',
  })

  // Fetch profile and drives on mount
  useEffect(() => {
    if (user) {
      fetchMyProfile()
      fetchMyDrives()
    }
  }, [user])

  const fetchMyProfile = async () => {
    setProfileLoading(true)
    try {
      const response = await api.get('/students/my-profile')
      const profile = response.data
      setStudentProfile(profile)
      setProfileFormData({
        name: profile.name || '',
        rollNumber: profile.rollNumber || '',
        email: profile.email || '',
        department: profile.department || '',
        cgpa: profile.cgpa?.toString() || '',
        backlogs: profile.backlogs?.toString() || '',
        skills: profile.skills?.join(', ') || '',
      })
    } catch (error) {
      if (error.response?.status === 404) {
        setStudentProfile(null)
        setProfileFormData({
          name: user?.name || '',
          rollNumber: '',
          email: user?.email || '',
          department: '',
          cgpa: '',
          backlogs: '',
          skills: '',
        })
        setShowProfileForm(true)
      } else {
        toast.error('Failed to load profile data')
      }
    } finally {
      setProfileLoading(false)
    }
  }

  const fetchMyDrives = async () => {
    setLoading(true)
    try {
      const response = await api.get('/drives/student/my-drives')
      setDrives(response.data)
    } catch (error) {
      toast.error('Failed to fetch drives')
    } finally {
      setLoading(false)
    }
  }

  const saveProfile = async () => {
    try {
      const data = {
        ...profileFormData,
        cgpa: parseFloat(profileFormData.cgpa),
        backlogs: parseInt(profileFormData.backlogs),
        skills: profileFormData.skills.split(',').map(s => s.trim()).filter(Boolean),
      }

      const response = await api.post('/students/my-profile', data)
      setStudentProfile(response.data)
      setShowProfileForm(false)
      toast.success(studentProfile ? 'Profile updated successfully' : 'Profile created successfully')
      fetchMyDrives() // Refresh drives to show updated eligibility
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update profile')
    }
  }

  const handleRegister = async (driveId, isRegistered) => {
    try {
      if (isRegistered) {
        await api.post('/drives/student/unregister', { driveId })
        toast.success('Successfully unregistered from drive')
      } else {
        await api.post('/drives/student/register', { driveId })
        toast.success('Successfully registered for drive')
      }
      fetchMyDrives()
    } catch (error) {
      toast.error(error.response?.data?.message || (isRegistered ? 'Failed to unregister from drive' : 'Failed to register for drive'))
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-gradient-to-br from-indigo-600 via-purple-600 to-indigo-800 shadow-xl border-b border-indigo-500/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/15 backdrop-blur-md rounded-xl flex items-center justify-center shadow-lg border border-white/20">
                <svg className="w-7 h-7 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Student Portal</h1>
                <p className="text-sm text-indigo-200/80 font-medium">Campus Placement Management System</p>
              </div>
            </div>
            <div className="flex items-center space-x-6">
              <div className="hidden lg:flex items-center space-x-4 bg-white/10 backdrop-blur-md rounded-xl px-5 py-3 border border-white/20 shadow-lg">
                <div className="w-10 h-10 bg-gradient-to-br from-white/20 to-white/10 rounded-full flex items-center justify-center border border-white/30">
                  <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{user?.name}</p>
                  <p className="text-xs text-indigo-200/90 font-medium flex items-center">
                    <span className="inline-block w-2 h-2 bg-green-400 rounded-full mr-2"></span>
                    Student Account
                  </p>
                </div>
              </div>
              <button
                onClick={() => {
                  localStorage.removeItem('token')
                  window.location.href = '/login'
                }}
                className="inline-flex items-center px-4 py-2.5 bg-white/15 backdrop-blur-md border border-white/30 shadow-lg text-sm font-semibold rounded-xl text-white hover:bg-white/25 hover:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/50 focus:ring-offset-2 focus:ring-offset-indigo-600 transition-all duration-200"
              >
                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 px-4 sm:px-6 lg:px-8">
        {/* Navigation Tabs */}
        <div className="mb-10">
          <nav className="flex space-x-1 bg-white rounded-xl p-1.5 shadow-sm border border-gray-200" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('drives')}
              className={`flex-1 whitespace-nowrap py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center justify-center space-x-3 ${
                activeTab === 'drives'
                  ? 'bg-indigo-600 text-white shadow-md transform scale-[0.98]'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <svg className={`w-5 h-5 ${activeTab === 'drives' ? 'text-white' : 'text-indigo-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
              <span className="hidden sm:inline">Available Drives</span>
              <span className="sm:hidden">Drives</span>
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 whitespace-nowrap py-3 px-4 rounded-lg font-semibold text-sm transition-all duration-200 flex items-center justify-center space-x-3 ${
                activeTab === 'profile'
                  ? 'bg-indigo-600 text-white shadow-md transform scale-[0.98]'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <svg className={`w-5 h-5 ${activeTab === 'profile' ? 'text-white' : 'text-indigo-600'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="hidden sm:inline">My Profile</span>
              <span className="sm:hidden">Profile</span>
            </button>
          </nav>
        </div>

        {/* Drives Tab */}
        {activeTab === 'drives' && (
          <div className="space-y-6">
            <div className="bg-white shadow-sm rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                  Placement Drives
                </h3>

                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <span className="ml-2 text-gray-600">Loading drives...</span>
                  </div>
                ) : drives.length > 0 ? (
                  <div className="space-y-6">
                    {drives.map((reg) => (
                      <div key={reg.driveId._id} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden">
                        {/* Header with gradient background */}
                        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-100">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                                  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                  </svg>
                                </div>
                                <div>
                                  <h4 className="text-xl font-bold text-gray-900">
                                    {reg.driveId?.companyId?.name}
                                  </h4>
                                  <p className="text-sm text-gray-600 font-medium">
                                    {reg.driveId?.companyId?.role}
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                  <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                                  </svg>
                                  <span className="text-2xl font-bold text-green-600">
                                    ₹{reg.driveId?.companyId?.package} LPA
                                  </span>
                                </div>
                                <div className="flex items-center space-x-2 text-sm text-gray-500">
                                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  <span>Posted {new Date(reg.driveId?.createdAt || Date.now()).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                            <div className="ml-6">
                              <StatusBadge status={
                                reg.eligibilityStatus === 'APPROVED' ? 'APPROVED' :
                                reg.eligibilityStatus === 'REJECTED' ? 'REJECTED' :
                                reg.registered ? 'REGISTERED' :
                                reg.eligibilityStatus === 'ELIGIBLE' ? 'ELIGIBLE' :
                                reg.eligibilityStatus === 'INELIGIBLE' ? 'INELIGIBLE' :
                                'NOT_EVALUATED'
                              } />
                            </div>
                          </div>
                        </div>

                        <div className="p-6">

                          {/* Eligibility Criteria & Interview Rounds */}
                          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100">
                              <h5 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                  <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                </div>
                                Eligibility Criteria
                              </h5>
                              <div className="space-y-3">
                                <div className="flex items-center justify-between py-2 px-3 bg-white/50 rounded-lg">
                                  <div className="flex items-center space-x-2">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                    </svg>
                                    <span className="text-sm font-medium text-gray-700">Min CGPA</span>
                                  </div>
                                  <span className="text-sm font-bold text-gray-900 bg-white px-2 py-1 rounded-md">
                                    {reg.driveId?.eligibilityCriteria?.minCgpa || 'N/A'}
                                  </span>
                                </div>
                                <div className="flex items-center justify-between py-2 px-3 bg-white/50 rounded-lg">
                                  <div className="flex items-center space-x-2">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                    <span className="text-sm font-medium text-gray-700">Max Backlogs</span>
                                  </div>
                                  <span className="text-sm font-bold text-gray-900 bg-white px-2 py-1 rounded-md">
                                    {reg.driveId?.eligibilityCriteria?.maxBacklogs || 'N/A'}
                                  </span>
                                </div>
                                <div className="py-2 px-3 bg-white/50 rounded-lg">
                                  <div className="flex items-center space-x-2 mb-2">
                                    <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                    </svg>
                                    <span className="text-sm font-medium text-gray-700">Allowed Departments</span>
                                  </div>
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {reg.driveId?.eligibilityCriteria?.allowedDepartments?.length > 0 ? (
                                      reg.driveId.eligibilityCriteria.allowedDepartments.map((dept, index) => (
                                        <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                          {dept}
                                        </span>
                                      ))
                                    ) : (
                                      <span className="text-xs text-gray-600 bg-gray-100 px-2 py-1 rounded-full">All Departments</span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-xl p-5 border border-purple-100">
                              <h5 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                                <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center mr-3">
                                  <svg className="w-5 h-5 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                                  </svg>
                                </div>
                                Interview Rounds
                              </h5>
                              <div className="space-y-3">
                                {reg.driveId?.rounds && reg.driveId.rounds.length > 0 ? (
                                  reg.driveId.rounds.map((round, index) => (
                                    <div key={index} className="flex items-center justify-between py-2 px-3 bg-white/50 rounded-lg">
                                      <div className="flex items-center space-x-2">
                                        <div className="w-6 h-6 bg-purple-200 rounded-full flex items-center justify-center">
                                          <span className="text-xs font-bold text-purple-800">{round.order}</span>
                                        </div>
                                        <span className="text-sm font-medium text-gray-700">{round.name}</span>
                                      </div>
                                      <svg className="w-4 h-4 text-purple-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                      </svg>
                                    </div>
                                  ))
                                ) : (
                                  <div className="text-center py-4">
                                    <svg className="w-8 h-8 text-gray-400 mx-auto mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <p className="text-sm text-gray-500">No interview rounds specified</p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Interview Progress */}
                          {reg.registered && reg.interviewProgress && reg.interviewProgress.length > 0 && (
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-5 mb-6 border border-blue-100">
                              <h5 className="text-base font-semibold text-gray-900 mb-4 flex items-center">
                                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                                  <svg className="w-5 h-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                  </svg>
                                </div>
                                Interview Progress
                              </h5>
                              <div className="space-y-3">
                                {reg.interviewProgress.map((progress, idx) => (
                                  <div key={idx} className="flex items-center justify-between py-3 px-4 bg-white/60 rounded-lg border border-blue-50">
                                    <div className="flex items-center space-x-3">
                                      <div className="w-8 h-8 bg-blue-200 rounded-full flex items-center justify-center">
                                        <span className="text-sm font-bold text-blue-800">{progress.roundOrder}</span>
                                      </div>
                                      <div>
                                        <span className="text-sm font-medium text-gray-900">{progress.roundName}</span>
                                        <p className="text-xs text-gray-600">Round {progress.roundOrder}</p>
                                      </div>
                                    </div>
                                    <StatusBadge status={progress.status} />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Action Section */}
                          <div className="flex items-center justify-between pt-6 border-t border-gray-200">
                            <div className="flex items-center space-x-4">
                              {reg.eligibilityStatus === 'INELIGIBLE' && reg.ineligibilityReason && (
                                <div className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-200 rounded-lg">
                                  <svg className="w-4 h-4 mr-2 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                  </svg>
                                  {reg.ineligibilityReason}
                                </div>
                              )}
                              {reg.eligibilityStatus === 'APPROVED' && (
                                <div className="inline-flex items-center px-3 py-2 text-sm font-medium text-green-700 bg-green-100 border border-green-200 rounded-lg">
                                  <svg className="w-4 h-4 mr-2 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Approved by Placement Officer
                                </div>
                              )}
                              {reg.eligibilityStatus === 'REJECTED' && (
                                <div className="inline-flex items-center px-3 py-2 text-sm font-medium text-red-700 bg-red-100 border border-red-200 rounded-lg">
                                  <svg className="w-4 h-4 mr-2 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                  Rejected by Placement Officer
                                </div>
                              )}
                            </div>

                            <div className="flex items-center space-x-4">
                              {reg.eligibilityStatus === 'INELIGIBLE' ? (
                                <div className="inline-flex items-center px-6 py-3 text-sm font-semibold text-red-700 bg-red-100 border-2 border-red-200 rounded-xl">
                                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                  Not Eligible
                                </div>
                              ) : reg.eligibilityStatus === 'APPROVED' ? (
                                <div className="inline-flex items-center px-6 py-3 text-sm font-semibold text-green-700 bg-green-100 border-2 border-green-200 rounded-xl">
                                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                  </svg>
                                  Ready for Interviews
                                </div>
                              ) : reg.eligibilityStatus === 'REJECTED' ? (
                                <div className="inline-flex items-center px-6 py-3 text-sm font-semibold text-red-700 bg-red-100 border-2 border-red-200 rounded-xl">
                                  <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                  Application Rejected
                                </div>
                              ) : (
                                <div className="flex items-center space-x-4">
                                  <span className="text-sm text-gray-600 font-medium">
                                    {reg.registered ? 'Registered for this drive' : 'Ready to apply?'}
                                  </span>
                                  <label className="relative inline-flex items-center cursor-pointer">
                                    <input
                                      type="checkbox"
                                      className="sr-only peer"
                                      checked={reg.registered}
                                      onChange={() => handleRegister(reg.driveId._id, reg.registered)}
                                      disabled={reg.eligibilityStatus === 'NOT_EVALUATED'}
                                    />
                                    <div className={`w-12 h-7 rounded-full peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-6 after:w-6 after:transition-all ${
                                      reg.registered
                                        ? 'bg-indigo-600'
                                        : reg.eligibilityStatus === 'NOT_EVALUATED'
                                          ? 'bg-gray-300 cursor-not-allowed'
                                          : 'bg-gray-200 hover:bg-gray-300'
                                    }`}></div>
                                  </label>
                                  <span className="text-sm font-semibold text-gray-900">
                                    {reg.registered ? 'Opt Out' : 'Opt In'}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No Drives Available</h3>
                    <p className="text-gray-600">There are currently no placement drives available. Check back later!</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="bg-white shadow-sm rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-lg leading-6 font-medium text-gray-900">
                    {studentProfile ? 'My Profile' : 'Complete Your Profile'}
                  </h3>
                  {studentProfile && !showProfileForm && (
                    <button
                      onClick={() => setShowProfileForm(true)}
                      className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                    >
                      <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Edit Profile
                    </button>
                  )}
                </div>

                {profileLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                    <span className="ml-2 text-gray-600">Loading profile...</span>
                  </div>
                ) : showProfileForm || !studentProfile ? (
                  /* Profile Form */
                  <form onSubmit={(e) => { e.preventDefault(); saveProfile(); }} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">Personal Information</h4>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                          <input
                            type="text"
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.name}
                            onChange={(e) => setProfileFormData({ ...profileFormData, name: e.target.value })}
                            placeholder="Enter your full name"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Roll Number *</label>
                          <input
                            type="text"
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.rollNumber}
                            onChange={(e) => setProfileFormData({ ...profileFormData, rollNumber: e.target.value })}
                            placeholder="e.g., CS2021001"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                          <input
                            type="email"
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.email}
                            onChange={(e) => setProfileFormData({ ...profileFormData, email: e.target.value })}
                            placeholder="your.email@college.edu"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                          <select
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.department}
                            onChange={(e) => setProfileFormData({ ...profileFormData, department: e.target.value })}
                          >
                            <option value="">Select your department</option>
                            <option value="CSE">Computer Science & Engineering</option>
                            <option value="IT">Information Technology</option>
                            <option value="ECE">Electronics & Communication</option>
                            <option value="EEE">Electrical & Electronics</option>
                            <option value="MECH">Mechanical Engineering</option>
                            <option value="CIVIL">Civil Engineering</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-4">
                        <h4 className="text-md font-medium text-gray-900 border-b border-gray-200 pb-2">Academic Information</h4>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">CGPA *</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="10"
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.cgpa}
                            onChange={(e) => setProfileFormData({ ...profileFormData, cgpa: e.target.value })}
                            placeholder="e.g., 8.5"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Backlogs *</label>
                          <input
                            type="number"
                            min="0"
                            required
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.backlogs}
                            onChange={(e) => setProfileFormData({ ...profileFormData, backlogs: e.target.value })}
                            placeholder="Number of backlogs"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Skills & Technologies</label>
                          <textarea
                            rows={3}
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors"
                            value={profileFormData.skills}
                            onChange={(e) => setProfileFormData({ ...profileFormData, skills: e.target.value })}
                            placeholder="e.g., JavaScript, Python, React, Node.js, Java, C++, SQL (comma-separated)"
                          />
                          <p className="text-xs text-gray-500 mt-1">Separate multiple skills with commas</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                      {studentProfile && (
                        <button
                          type="button"
                          onClick={() => {
                            setShowProfileForm(false)
                            if (studentProfile) {
                              setProfileFormData({
                                name: studentProfile.name || '',
                                rollNumber: studentProfile.rollNumber || '',
                                email: studentProfile.email || '',
                                department: studentProfile.department || '',
                                cgpa: studentProfile.cgpa?.toString() || '',
                                backlogs: studentProfile.backlogs?.toString() || '',
                                skills: studentProfile.skills?.join(', ') || '',
                              })
                            }
                          }}
                          className="px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                        >
                          Cancel
                        </button>
                      )}
                      <button
                        type="submit"
                        className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                      >
                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                        {studentProfile ? 'Update Profile' : 'Create Profile'}
                      </button>
                    </div>
                  </form>
                ) : (
                  /* Profile Display */
                  <div className="space-y-6">
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <svg className="h-6 w-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <h3 className="text-lg font-medium text-green-900">Profile Complete</h3>
                          <p className="text-sm text-green-700 mt-1">
                            Your academic profile is up to date. You can edit it anytime using the button above.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                          <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                          </svg>
                          Personal Information
                        </h4>
                        <dl className="space-y-3">
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">Full Name</dt>
                            <dd className="text-sm text-gray-900">{studentProfile.name}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">Roll Number</dt>
                            <dd className="text-sm text-gray-900">{studentProfile.rollNumber}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">Email</dt>
                            <dd className="text-sm text-gray-900">{studentProfile.email}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">Department</dt>
                            <dd className="text-sm text-gray-900">{studentProfile.department}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="bg-gray-50 rounded-lg p-6">
                        <h4 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
                          <svg className="w-5 h-5 text-gray-600 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                          </svg>
                          Academic Information
                        </h4>
                        <dl className="space-y-3">
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">CGPA</dt>
                            <dd className="text-sm text-gray-900 font-semibold">{studentProfile.cgpa}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-sm font-medium text-gray-500">Backlogs</dt>
                            <dd className="text-sm text-gray-900">{studentProfile.backlogs}</dd>
                          </div>
                          <div className="flex justify-between items-start">
                            <dt className="text-sm font-medium text-gray-500">Skills</dt>
                            <dd className="text-sm text-gray-900 text-right">
                              {studentProfile.skills && studentProfile.skills.length > 0 ? (
                                <div className="flex flex-wrap gap-1 justify-end">
                                  {studentProfile.skills.map((skill, index) => (
                                    <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                                      {skill.trim()}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-gray-400 italic">No skills listed</span>
                              )}
                            </dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                  </div>
                )}

                {/* Application Status Tracking */}
                <div className="bg-white shadow-sm rounded-lg mt-6">
                  <div className="px-4 py-5 sm:p-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4 flex items-center">
                      <svg className="w-6 h-6 text-indigo-600 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                      </svg>
                      Application Status Tracking
                    </h3>

                    {drives.length > 0 ? (
                      <div className="space-y-4">
                        {drives
                          .filter(reg => reg.registered) // Only show registered applications
                          .map((reg) => (
                            <div key={reg.driveId._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                              <div className="flex items-start justify-between mb-3">
                                <div className="flex-1">
                                  <h4 className="text-lg font-semibold text-gray-900">
                                    {reg.driveId?.companyId?.name}
                                  </h4>
                                  <p className="text-sm text-indigo-600 font-medium">
                                    {reg.driveId?.companyId?.role} - ₹{reg.driveId?.companyId?.package} LPA
                                  </p>
                                  <p className="text-sm text-gray-600 mt-1">
                                    Applied on: {new Date(reg.createdAt || Date.now()).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="ml-4">
                                  <StatusBadge status={
                                    reg.eligibilityStatus === 'APPROVED' ? 'APPROVED' :
                                    reg.eligibilityStatus === 'REJECTED' ? 'REJECTED' :
                                    reg.eligibilityStatus === 'ELIGIBLE' ? 'ELIGIBLE' :
                                    reg.eligibilityStatus === 'INELIGIBLE' ? 'INELIGIBLE' :
                                    'NOT_EVALUATED'
                                  } />
                                </div>
                              </div>

                              {/* Status Details */}
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                                <div className="bg-gray-50 rounded-lg p-3">
                                  <h5 className="text-sm font-medium text-gray-900 mb-2">Application Status</h5>
                                  <div className="space-y-1 text-sm">
                                    {reg.eligibilityStatus === 'APPROVED' && (
                                      <div className="flex items-center text-green-700">
                                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Approved by Placement Officer
                                      </div>
                                    )}
                                    {reg.eligibilityStatus === 'REJECTED' && (
                                      <div className="flex items-center text-red-700">
                                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                        Rejected by Placement Officer
                                      </div>
                                    )}
                                    {reg.eligibilityStatus === 'ELIGIBLE' && (
                                      <div className="flex items-center text-blue-700">
                                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                        </svg>
                                        Eligible - Awaiting Officer Review
                                      </div>
                                    )}
                                    {reg.eligibilityStatus === 'INELIGIBLE' && (
                                      <div className="flex items-center text-orange-700">
                                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                        </svg>
                                        Not Eligible
                                      </div>
                                    )}
                                    {reg.eligibilityStatus === 'NOT_EVALUATED' && (
                                      <div className="flex items-center text-gray-700">
                                        <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                        Awaiting Eligibility Evaluation
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="bg-gray-50 rounded-lg p-3">
                                  <h5 className="text-sm font-medium text-gray-900 mb-2">Interview Progress</h5>
                                  {reg.interviewProgress && reg.interviewProgress.length > 0 ? (
                                    <div className="space-y-2">
                                      {reg.interviewProgress.map((progress, idx) => (
                                        <div key={idx} className="flex items-center justify-between text-sm">
                                          <span className="text-gray-700">Round {progress.roundOrder}: {progress.roundName}</span>
                                          <StatusBadge status={progress.status} />
                                        </div>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="text-sm text-gray-500 italic">
                                      {reg.eligibilityStatus === 'APPROVED' ? 'Interview rounds will be scheduled soon' : 'Interviews not yet scheduled'}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {/* Next Steps */}
                              {reg.eligibilityStatus === 'APPROVED' && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                  <h6 className="text-sm font-medium text-green-900 mb-1">Next Steps</h6>
                                  <p className="text-sm text-green-700">
                                    Congratulations! You have been approved for this drive. Interview rounds will be scheduled by the placement team.
                                    Keep an eye on your email and this dashboard for interview details.
                                  </p>
                                </div>
                              )}

                              {reg.eligibilityStatus === 'REJECTED' && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                  <h6 className="text-sm font-medium text-red-900 mb-1">Application Status</h6>
                                  <p className="text-sm text-red-700">
                                    Unfortunately, your application for this drive has been rejected. Don't be discouraged!
                                    Consider applying for other suitable drives that match your profile.
                                  </p>
                                </div>
                              )}
                            </div>
                          ))}

                        {drives.filter(reg => reg.registered).length === 0 && (
                          <div className="text-center py-8">
                            <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                            </svg>
                            <h3 className="text-lg font-medium text-gray-900 mb-2">No Applications Yet</h3>
                            <p className="text-gray-600">
                              You haven't applied for any placement drives yet. Check the "Available Drives" tab to explore opportunities.
                            </p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <svg className="mx-auto h-12 w-12 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Drives Available</h3>
                        <p className="text-gray-600">
                          There are no published placement drives at the moment. Check back later for new opportunities.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}