import { useState } from 'react'
import Layout from '../../components/Layout'
import StudentManagement from '../../components/officer/StudentManagement'
import DriveManagement from '../../components/officer/DriveManagement'
import Analytics from '../../components/officer/Analytics'

export default function OfficerDashboard() {
  const [activeTab, setActiveTab] = useState('students')

  const tabs = [
    {
      id: 'students',
      label: 'Student Management',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z" />
        </svg>
      )
    },
    {
      id: 'drives',
      label: 'Drive Management',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      )
    },
    {
      id: 'analytics',
      label: 'Analytics',
      icon: (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      )
    },
  ]

  return (
    <Layout title="Placement Officer Dashboard">
      <div className="space-y-8">
        {/* Enhanced Tab Navigation */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-2">
          <nav className="flex space-x-1">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 whitespace-nowrap py-4 px-6 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center space-x-3 ${
                  activeTab === tab.id
                    ? 'bg-indigo-600 text-white shadow-lg transform scale-[0.98]'
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-xl'
                }`}
              >
                <div className={activeTab === tab.id ? 'text-white' : 'text-indigo-600'}>
                  {tab.icon}
                </div>
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="sm:hidden">
                  {tab.id === 'students' ? 'Students' :
                   tab.id === 'drives' ? 'Drives' : 'Analytics'}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content Area with Enhanced Styling */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          {activeTab === 'students' && <StudentManagement />}
          {activeTab === 'drives' && <DriveManagement />}
          {activeTab === 'analytics' && <Analytics />}
        </div>
      </div>
    </Layout>
  )
}

