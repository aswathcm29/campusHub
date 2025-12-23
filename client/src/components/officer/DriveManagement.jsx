import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import StatusBadge from '../StatusBadge'

export default function DriveManagement() {
  const [companies, setCompanies] = useState([])
  const [drives, setDrives] = useState([])
  const [loading, setLoading] = useState(false)
  const [showCompanyForm, setShowCompanyForm] = useState(false)
  const [showDriveForm, setShowDriveForm] = useState(false)
  const [selectedDrive, setSelectedDrive] = useState(null)
  const [registrations, setRegistrations] = useState([])
  const [eligibilityFilter, setEligibilityFilter] = useState('all')
  const [companyData, setCompanyData] = useState({ name: '', role: '', packageAmount: '' })
  const [driveData, setDriveData] = useState({
    companyId: '',
    minCgpa: '',
    maxBacklogs: '',
    allowedDepartments: [],
    rounds: [{ name: '', order: 1 }],
  })

  useEffect(() => {
    fetchCompanies()
    fetchDrives()
  }, [])

  const fetchCompanies = async () => {
    try {
      const response = await api.get('/drives/admin/companies')
      setCompanies(response.data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch companies')
    }
  }

  const fetchDrives = async () => {
    setLoading(true)
    try {
      const response = await api.get('/drives/admin/drives')
      setDrives(response.data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch drives')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateCompany = async (e) => {
    e.preventDefault()
    try {
      await api.post('/drives/admin/companies', {
        ...companyData,
        package: parseFloat(companyData.packageAmount),
      })
      setShowCompanyForm(false)
      setCompanyData({ name: '', role: '', packageAmount: '' })
      toast.success('Company created successfully')
      fetchCompanies()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create company')
    }
  }

  const handleCreateDrive = async (e) => {
    e.preventDefault()
    try {
      const data = {
        companyId: driveData.companyId,
        eligibilityCriteria: {
          minCgpa: parseFloat(driveData.minCgpa),
          maxBacklogs: parseInt(driveData.maxBacklogs),
          allowedDepartments: driveData.allowedDepartments,
        },
        rounds: driveData.rounds.map((r, i) => ({ name: r.name, order: i + 1 })),
      }
      await api.post('/drives/admin/drives', data)
      setShowDriveForm(false)
      setDriveData({
        companyId: '',
        minCgpa: '',
        maxBacklogs: '',
        allowedDepartments: [],
        rounds: [{ name: '', order: 1 }],
      })
      toast.success('Drive created successfully')
      fetchDrives()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create drive')
    }
  }

  const handlePublishDrive = async (driveId) => {
    if (!confirm('Publish this drive and evaluate eligibility for all students?')) return
    try {
      await api.post(`/drives/admin/drives/${driveId}/publish`)
      toast.success('Drive published and eligibility evaluated successfully')
      fetchDrives()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to publish drive')
    }
  }


  const handleViewRegistrations = async (drive) => {
    setSelectedDrive(drive)
    try {
      const response = await api.get(`/drives/admin/drives/${drive._id}/registrations`)
      const registeredStudents = response.data.filter(reg => reg.registered)
      setRegistrations(registeredStudents)
    } catch (error) {
      toast.error('Failed to fetch registrations')
    }
  }

  const handleRemoveStudent = async (driveId, studentId) => {
    if (!confirm('Remove this student from the drive?')) return
    try {
      await api.post('/drives/admin/remove-student', { driveId, studentId })
      toast.success('Student removed from drive')
      // Refresh registrations
      if (selectedDrive) {
        handleViewRegistrations(selectedDrive)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove student')
    }
  }

  const handleApproveStudent = async (driveId, studentId) => {
    if (!confirm('Approve this student for the drive?')) return
    try {
      await api.post(`/drives/admin/drives/${driveId}/students/${studentId}/approve`)
      toast.success('Student approved for drive')
      // Refresh registrations
      if (selectedDrive) {
        handleViewRegistrations(selectedDrive)
      }
      // Refresh drives to update counts
      fetchDrives()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to approve student')
    }
  }

  const handleRejectStudent = async (driveId, studentId) => {
    if (!confirm('Reject this student for the drive?')) return
    try {
      await api.post(`/drives/admin/drives/${driveId}/students/${studentId}/reject`)
      toast.success('Student rejected for drive')
      // Refresh registrations
      if (selectedDrive) {
        handleViewRegistrations(selectedDrive)
      }
      // Refresh drives to update counts
      fetchDrives()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reject student')
    }
  }

  const toggleDepartment = (dept) => {
    setDriveData({
      ...driveData,
      allowedDepartments: driveData.allowedDepartments.includes(dept)
        ? driveData.allowedDepartments.filter(d => d !== dept)
        : [...driveData.allowedDepartments, dept],
    })
  }

  const addRound = () => {
    setDriveData({
      ...driveData,
      rounds: [...driveData.rounds, { name: '', order: driveData.rounds.length + 1 }],
    })
  }

  const updateRound = (index, name) => {
    const newRounds = [...driveData.rounds]
    newRounds[index].name = name
    setDriveData({ ...driveData, rounds: newRounds })
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Drive Management</h2>
            <p className="text-sm text-gray-600">Manage companies and placement drives</p>
          </div>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowCompanyForm(true)}
            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
            Add Company
          </button>
          <button
            onClick={() => setShowDriveForm(true)}
            className="inline-flex items-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Create Drive
          </button>
        </div>
      </div>

      {showCompanyForm && (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold mb-4">Add Company</h3>
          <form onSubmit={handleCreateCompany} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Company Name</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={companyData.name}
                  onChange={(e) => setCompanyData({ ...companyData, name: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Role</label>
                <input
                  type="text"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={companyData.role}
                  onChange={(e) => setCompanyData({ ...companyData, role: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Package (LPA)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={companyData.packageAmount}
                  onChange={(e) => setCompanyData({ ...companyData, packageAmount: e.target.value })}
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowCompanyForm(false)
                  setCompanyData({ name: '', role: '', packageAmount: '' })
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Create
              </button>
            </div>
          </form>
        </div>
      )}

      {showDriveForm && (
        <div className="bg-white p-6 rounded-lg shadow mb-6">
          <h3 className="text-lg font-semibold mb-4">Create Drive</h3>
          <form onSubmit={handleCreateDrive} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Company</label>
              <select
                required
                className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                value={driveData.companyId}
                onChange={(e) => setDriveData({ ...driveData, companyId: e.target.value })}
              >
                <option value="">Select Company</option>
                {companies.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name} - {c.role}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Min CGPA</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={driveData.minCgpa}
                  onChange={(e) => setDriveData({ ...driveData, minCgpa: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Max Backlogs</label>
                <input
                  type="number"
                  required
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={driveData.maxBacklogs}
                  onChange={(e) => setDriveData({ ...driveData, maxBacklogs: e.target.value })}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Allowed Departments</label>
              <div className="flex flex-wrap gap-2">
                {['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL'].map((dept) => (
                  <label key={dept} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={driveData.allowedDepartments.includes(dept)}
                      onChange={() => toggleDepartment(dept)}
                      className="mr-2"
                    />
                    {dept}
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Interview Rounds</label>
              {driveData.rounds.map((round, index) => (
                <div key={index} className="flex gap-2 mb-2">
                  <input
                    type="text"
                    required
                    placeholder={`Round ${index + 1} name`}
                    className="flex-1 border border-gray-300 rounded-md px-3 py-2"
                    value={round.name}
                    onChange={(e) => updateRound(index, e.target.value)}
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={addRound}
                className="mt-2 text-sm text-indigo-600 hover:text-indigo-800"
              >
                + Add Round
              </button>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => {
                  setShowDriveForm(false)
                  setDriveData({
                    companyId: '',
                    minCgpa: '',
                    maxBacklogs: '',
                    allowedDepartments: [],
                    rounds: [{ name: '', order: 1 }],
                  })
                }}
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700"
              >
                Create Drive
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="p-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-600"></div>
            <span className="ml-3 text-gray-600 font-medium">Loading drives...</span>
          </div>
        ) : drives.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-1 lg:grid-cols-2 xl:grid-cols-3">
            {drives.map((drive) => (
              <div key={drive._id} className="bg-white border border-gray-200 rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden flex flex-col h-[420px]">
                {/* Header with gradient background */}
                <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-6 py-4 border-b border-gray-100 flex-shrink-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-lg font-bold text-gray-900 break-words">{drive.companyId?.name}</h4>
                        <p className="text-sm text-gray-600 font-medium break-words">{drive.companyId?.role}</p>
                      </div>
                    </div>
                    <StatusBadge status={drive.status} />
                  </div>
                </div>

                {/* Content - Flexible area that fills remaining space */}
                <div className="flex-1 p-6 flex flex-col">
                  <div className="flex-1 space-y-4">
                    {/* Package */}
                    <div className="flex items-center justify-between py-2 px-3 bg-green-50 rounded-lg border border-green-100">
                      <div className="flex items-center space-x-2">
                        <svg className="w-5 h-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                        </svg>
                        <span className="text-sm font-medium text-gray-700">Package</span>
                      </div>
                      <span className="text-lg font-bold text-green-600">
                        ₹{drive.companyId?.package} LPA
                      </span>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 gap-3">
                      <div className="text-center py-3 px-4 bg-blue-50 rounded-lg border border-blue-100">
                        <div className="text-2xl font-bold text-blue-600">
                          {drive.registrations || 0}
                        </div>
                        <div className="text-xs text-blue-700 font-medium">Registered</div>
                      </div>
                      <div className="text-center py-3 px-4 bg-purple-50 rounded-lg border border-purple-100">
                        <div className="text-2xl font-bold text-purple-600">
                          {drive.rounds?.length || 0}
                        </div>
                        <div className="text-xs text-purple-700 font-medium">Rounds</div>
                      </div>
                    </div>
                  </div>

                  {/* Actions - Pushed to bottom */}
                  <div className="mt-auto pt-4">
                    {drive.status === 'DRAFT' && (
                        <button
                          onClick={() => handlePublishDrive(drive._id)}
                          className="w-full inline-flex items-center justify-center px-3 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold rounded-xl hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-lg text-sm"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                          </svg>
                          Publish Drive
                        </button>
                    )}
                    {drive.status === 'PUBLISHED' && (
                        <button
                          onClick={() => handleViewRegistrations(drive)}
                          className="w-full inline-flex items-center justify-center px-3 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold rounded-xl hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-all duration-200 shadow-lg text-sm"
                        >
                          <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                          </svg>
                          View Students ({drive.registrations || 0})
                        </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No drives found</h3>
            <p className="text-gray-600 mb-6">Get started by creating your first placement drive</p>
            <button
              onClick={() => setShowDriveForm(true)}
              className="inline-flex items-center px-6 py-3 bg-indigo-600 text-white font-semibold rounded-xl hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-200 shadow-lg"
            >
              <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Create Drive
            </button>
          </div>
        )}

        {selectedDrive && (
          <div className="mt-8 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 px-8 py-6 border-b border-gray-100">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900">
                    Student Applications
                  </h3>
                  <p className="text-indigo-600 font-semibold mt-1">
                    {selectedDrive.companyId?.name} - {selectedDrive.companyId?.role}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    ₹{selectedDrive.companyId?.package} LPA • {selectedDrive.rounds?.length || 0} Interview Rounds
                  </p>
                </div>
                <div className="flex items-center space-x-4">
                  <select
                    value={eligibilityFilter}
                    onChange={(e) => setEligibilityFilter(e.target.value)}
                    className="bg-white border border-gray-300 rounded-xl px-4 py-2 text-sm font-medium shadow-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="all">All Applications</option>
                    <option value="eligible">Eligible Only</option>
                    <option value="ineligible">Ineligible Only</option>
                    <option value="approved">Approved Only</option>
                    <option value="rejected">Rejected Only</option>
                    <option value="not_evaluated">Not Evaluated</option>
                  </select>
                  <button
                    onClick={() => setSelectedDrive(null)}
                    className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-8">
              {/* Stats Overview */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-blue-600">{registrations.length}</div>
                      <div className="text-sm text-blue-700 font-medium">Total Applications</div>
                    </div>
                  </div>
                </div>
                <div className="bg-green-50 rounded-xl p-4 border border-green-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-green-600">{registrations.filter(reg => reg.eligibilityStatus === 'APPROVED').length}</div>
                      <div className="text-sm text-green-700 font-medium">Approved</div>
                    </div>
                  </div>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4 border border-yellow-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-yellow-600">{registrations.filter(reg => reg.eligibilityStatus === 'ELIGIBLE').length}</div>
                      <div className="text-sm text-yellow-700 font-medium">Eligible</div>
                    </div>
                  </div>
                </div>
                <div className="bg-red-50 rounded-xl p-4 border border-red-100">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center">
                      <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </div>
                    <div>
                      <div className="text-2xl font-bold text-red-600">{registrations.filter(reg => reg.eligibilityStatus === 'REJECTED' || reg.eligibilityStatus === 'INELIGIBLE').length}</div>
                      <div className="text-sm text-red-700 font-medium">Rejected/Ineligible</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Applications List */}
              {registrations.length > 0 ? (
                <div className="grid gap-4">
                  {registrations
                    .filter(reg => {
                      if (eligibilityFilter === 'all') return true
                      if (eligibilityFilter === 'eligible') return reg.eligibilityStatus === 'ELIGIBLE'
                      if (eligibilityFilter === 'ineligible') return reg.eligibilityStatus === 'INELIGIBLE'
                      if (eligibilityFilter === 'approved') return reg.eligibilityStatus === 'APPROVED'
                      if (eligibilityFilter === 'rejected') return reg.eligibilityStatus === 'REJECTED'
                      if (eligibilityFilter === 'not_evaluated') return reg.eligibilityStatus === 'NOT_EVALUATED'
                      return true
                    })
                    .map((reg) => (
                      <div key={reg._id} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h5 className="font-medium text-gray-900">
                              {reg.studentId?.name}
                            </h5>
                            <p className="text-sm text-gray-600">
                              Roll Number: {reg.studentId?.rollNumber} | Department: {reg.studentId?.department}
                            </p>
                            <p className="text-sm text-gray-600">
                              Email: {reg.studentId?.email}
                            </p>
                          </div>
                          <div className="text-right">
                            <StatusBadge status={reg.eligibilityStatus || 'UNKNOWN'} />
                            <p className="text-sm text-gray-600 mt-1">
                              CGPA: {reg.studentId?.cgpa}
                            </p>
                          </div>
                        </div>

                        {reg.eligibilityStatus === 'INELIGIBLE' && reg.ineligibilityReason && (
                          <div className="mb-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-800">
                            <strong>Ineligible:</strong> {reg.ineligibilityReason}
                          </div>
                        )}

                        <div className="flex justify-between items-center">
                          <div>
                            <h6 className="text-sm font-medium text-gray-700 mb-1">Interview Progress</h6>
                            {reg.interviewProgress && reg.interviewProgress.length > 0 ? (
                              <div className="flex flex-wrap gap-2">
                                {reg.interviewProgress.map((progress, idx) => (
                                  <span key={idx} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                    {progress.roundName}: {progress.status}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <span className="text-sm text-gray-500">No interviews scheduled yet</span>
                            )}
                          </div>

                          <div className="flex space-x-2">
                            {(reg.eligibilityStatus === 'ELIGIBLE' || reg.eligibilityStatus === 'NOT_EVALUATED') && (
                              <button
                                onClick={() => handleApproveStudent(selectedDrive._id, reg.studentId._id)}
                                className="px-3 py-1 bg-green-600 text-white text-sm rounded hover:bg-green-700"
                              >
                                Approve
                              </button>
                            )}
                            {reg.eligibilityStatus === 'APPROVED' && (
                              <button
                                onClick={() => handleRejectStudent(selectedDrive._id, reg.studentId._id)}
                                className="px-3 py-1 bg-orange-600 text-white text-sm rounded hover:bg-orange-700"
                              >
                                Reject
                              </button>
                            )}
                            <button
                              onClick={() => handleRemoveStudent(selectedDrive._id, reg.studentId._id)}
                              className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <svg className="mx-auto h-16 w-16 text-gray-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No Student Applications</h3>
                  <p className="text-gray-600 mb-6">Students haven't applied for this drive yet. Eligible students will appear here once they register.</p>
                  <div className="inline-flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg">
                    <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    Waiting for applications...
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

