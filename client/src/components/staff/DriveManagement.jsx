import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import api from '../../utils/api'
import StatusBadge from '../StatusBadge'

export default function DriveManagement() {
  const [drives, setDrives] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchDrives()
  }, [])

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

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-900 mb-4">Drive Management</h2>
      <div className="bg-white shadow rounded-lg overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-gray-500">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Company</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Package</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {drives.map((drive) => (
                  <tr key={drive._id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {drive.companyId?.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {drive.companyId?.role}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {drive.companyId?.package} LPA
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={drive.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      {drive.status === 'DRAFT' && (
                        <button
                          onClick={() => handlePublishDrive(drive._id)}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Publish
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {drives.length === 0 && (
              <div className="p-8 text-center text-gray-500">No drives found</div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

