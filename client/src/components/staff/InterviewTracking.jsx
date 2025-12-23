import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import StatusBadge from '../StatusBadge'

export default function InterviewTracking() {
  const [drives, setDrives] = useState([])
  const [selectedDrive, setSelectedDrive] = useState(null)
  const [registrations, setRegistrations] = useState([])
  const [loading, setLoading] = useState(false)
  const [students, setStudents] = useState([])

  useEffect(() => {
    fetchDrives()
    fetchStudents()
  }, [])

  useEffect(() => {
    if (selectedDrive) {
      fetchRegistrations(selectedDrive)
    }
  }, [selectedDrive])

  const fetchDrives = async () => {
    try {
      const response = await api.get('/drives/admin/drives')
      const published = response.data.filter(d => d.status === 'PUBLISHED')
      setDrives(published)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch drives')
    }
  }

  const fetchStudents = async () => {
    try {
      const response = await api.get('/students')
      setStudents(response.data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch students')
    }
  }

  const fetchRegistrations = async (driveId) => {
    setLoading(true)
    try {
      const response = await api.get(`/drives/admin/drives/${driveId}/registrations`)
      setRegistrations(response.data)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to fetch registrations')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateRound = async (driveId, studentId, roundOrder, status) => {
    try {
      await api.post('/interviews/round-result', {
        driveId,
        studentId,
        roundOrder,
        status,
      })
      toast.success('Round result updated successfully')
      if (selectedDrive) {
        fetchRegistrations(selectedDrive)
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update round result')
    }
  }

  const getStudentName = (studentId) => {
    const student = students.find(s => s._id === studentId)
    return student ? `${student.name} (${student.rollNumber})` : 'Unknown'
  }

  return (
    <div>
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
          <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Interview Tracking</h2>
          <p className="text-sm text-gray-600">Track and manage interview progress for placement drives</p>
        </div>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Select Drive</label>
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <select
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            value={selectedDrive || ''}
            onChange={(e) => setSelectedDrive(e.target.value)}
          >
            <option value="">Select a published drive</option>
            {drives.map((drive) => (
              <option key={drive._id} value={drive._id}>
                {drive.companyId?.name} - {drive.companyId?.role}
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedDrive && (
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-4">Registered Students</h3>
          {loading ? (
            <div className="text-center text-gray-500">Loading...</div>
          ) : registrations.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Student</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Roll Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rounds</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {registrations
                    .filter(reg => reg.registered)
                    .map((reg) => {
                      const drive = drives.find(d => d._id === selectedDrive)
                      return (
                        <tr key={reg._id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {reg.studentId?.name || 'Unknown'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {reg.studentId?.rollNumber || 'N/A'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <StatusBadge status={reg.eligibilityStatus} />
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {reg.interviewProgress?.length > 0 ? (
                              <div className="space-y-1">
                                {reg.interviewProgress.map((progress, idx) => (
                                  <div key={idx} className="flex items-center gap-2">
                                    <span className="text-xs">{progress.roundName}:</span>
                                    <StatusBadge status={progress.status} />
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <span className="text-gray-400">No rounds yet</span>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            {drive?.rounds && drive.rounds.length > 0 && (
                              <select
                                className="text-xs border border-gray-300 rounded px-2 py-1"
                                onChange={(e) => {
                                  const [roundOrder, status] = e.target.value.split('-')
                                  if (status) {
                                    handleUpdateRound(selectedDrive, reg.studentId._id, parseInt(roundOrder), status)
                                  }
                                }}
                                defaultValue=""
                              >
                                <option value="">Update Round</option>
                                {drive.rounds.map((round, idx) => (
                                  <optgroup key={idx} label={`Round ${round.order}: ${round.name}`}>
                                    <option value={`${round.order}-CLEARED`}>Mark as Cleared</option>
                                    <option value={`${round.order}-REJECTED`}>Mark as Rejected</option>
                                    <option value={`${round.order}-ABSENT`}>Mark as Absent</option>
                                  </optgroup>
                                ))}
                              </select>
                            )}
                          </td>
                        </tr>
                      )
                    })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center text-gray-500">No registered students for this drive</div>
          )}
        </div>
      )}
    </div>
  )
}

