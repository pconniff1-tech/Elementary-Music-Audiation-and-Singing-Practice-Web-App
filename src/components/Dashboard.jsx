import { useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from '../config/firebase'
import { Music, Ear, LogOut } from 'lucide-react'

/**
 * Dashboard Component
 * Main activity selector for students after login
 */
export default function Dashboard({ user, studentProfile, onLogout }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleLogout = async () => {
    setLoading(true)
    setError(null)
    try {
      await signOut(auth)
      onLogout()
    } catch (err) {
      console.error('Logout error:', err)
      setError('Failed to sign out. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100">
      {/* Header */}
      <div className="bg-white shadow-md border-b-4 border-blue-600">
        <div className="max-w-4xl mx-auto px-4 py-6 flex items-center justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="text-3xl">🎵</span>
              <h1 className="text-3xl font-bold text-gray-900">Music Practice</h1>
            </div>
            <p className="text-lg text-gray-600">Welcome, {user.displayName}!</p>
          </div>
          <button
            onClick={handleLogout}
            disabled={loading}
            className="btn-secondary flex items-center gap-2"
          >
            <LogOut size={20} />
            {loading ? 'Signing out...' : 'Sign Out'}
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Student Info Card */}
        <div className="card mb-10">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-gray-600 text-sm font-semibold uppercase mb-1">
                Student Name
              </p>
              <p className="text-2xl font-bold text-gray-900">{user.displayName}</p>
            </div>
            <div>
              <p className="text-gray-600 text-sm font-semibold uppercase mb-1">
                Class Code
              </p>
              <p className="text-2xl font-bold text-blue-600">
                {studentProfile?.teacherCode || 'Not set'}
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="text-gray-600 text-sm font-semibold uppercase mb-1">
                Email
              </p>
              <p className="text-lg text-gray-700">{user.email}</p>
            </div>
          </div>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="mb-6 p-4 bg-red-100 border-2 border-red-400 rounded-lg">
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {/* Activity Selection */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">What would you like to do?</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Echo Singing */}
            <button className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer text-left">
              <div className="flex items-start gap-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full text-white group-hover:scale-110 transition-transform">
                  <Music size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    Echo Singing
                  </h3>
                  <p className="text-gray-600 text-base">
                    Listen to a melody and sing it back. Practice matching pitch and rhythm!
                  </p>
                  <div className="mt-4 inline-block px-4 py-2 bg-blue-100 text-blue-700 font-semibold rounded-lg group-hover:bg-blue-200 transition-colors">
                    Start Singing →
                  </div>
                </div>
              </div>
            </button>

            {/* Listening Quiz */}
            <button className="p-8 bg-white rounded-xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all group cursor-pointer text-left">
              <div className="flex items-start gap-4">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-purple-400 to-purple-600 rounded-full text-white group-hover:scale-110 transition-transform">
                  <Ear size={32} />
                </div>
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-purple-600 transition-colors">
                    Listening Quiz
                  </h3>
                  <p className="text-gray-600 text-base">
                    Test your ears! Identify intervals, rhythms, and instrument sounds.
                  </p>
                  <div className="mt-4 inline-block px-4 py-2 bg-purple-100 text-purple-700 font-semibold rounded-lg group-hover:bg-purple-200 transition-colors">
                    Start Quiz →
                  </div>
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Coming Soon Section */}
        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-6">
          <p className="text-gray-700 text-sm">
            💡 <strong>Tip:</strong> Activities will be available soon! Check back regularly to practice your musical skills.
          </p>
        </div>
      </div>
    </div>
  )
}
