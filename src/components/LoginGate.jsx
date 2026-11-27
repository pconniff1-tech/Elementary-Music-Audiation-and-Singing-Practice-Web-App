import { useState } from 'react'
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth'
import { auth } from '../config/firebase'
import { getStudentProfile, createOrUpdateStudent } from '../data/firebaseService'
import { LogIn } from 'lucide-react'

/**
 * LoginGate Component
 * Handles Google Sign-In and redirects to teacher code modal if first-time user
 */
export default function LoginGate({ onLoginSuccess }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleGoogleSignIn = async () => {
    setLoading(true)
    setError(null)

    try {
      const provider = new GoogleAuthProvider()
      const result = await signInWithPopup(auth, provider)
      const user = result.user

      // Check if student profile already exists
      const existingProfile = await getStudentProfile(user.uid)

      if (existingProfile) {
        // User already has a profile, proceed to dashboard
        onLoginSuccess(user, existingProfile)
      } else {
        // First-time user, show teacher code modal
        onLoginSuccess(user, null)
      }
    } catch (error) {
      console.error('Sign-in error:', error)
      if (error.code === 'auth/popup-blocked') {
        setError('Sign-in popup was blocked. Please allow popups and try again.')
      } else if (error.code === 'auth/popup-closed-by-user') {
        setError('Sign-in cancelled.')
      } else {
        setError(error.message || 'Failed to sign in. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4">
            <span className="text-4xl">🎵</span>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Music Practice</h1>
          <p className="text-lg text-gray-600">Learn to listen and sing!</p>
        </div>

        {/* Sign-In Card */}
        <div className="card">
          <h2 className="text-2xl font-bold text-center mb-6 text-gray-900">
            Welcome!
          </h2>

          {error && (
            <div className="mb-4 p-4 bg-red-100 border-2 border-red-400 rounded-lg">
              <p className="text-red-700 text-sm font-medium">{error}</p>
            </div>
          )}

          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="btn-primary w-full flex items-center justify-center gap-3 text-lg"
          >
            <LogIn size={24} />
            {loading ? 'Signing in...' : 'Sign In with Google'}
          </button>

          <p className="text-center text-gray-600 text-sm mt-6">
            Use your school Google account to sign in
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-8">
          🎼 Develop your musical ear through listening and singing practice
        </p>
      </div>
    </div>
  )
}
