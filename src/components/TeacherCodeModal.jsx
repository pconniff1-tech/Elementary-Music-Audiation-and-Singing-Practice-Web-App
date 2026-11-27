import { useState } from 'react'
import { createOrUpdateStudent } from '../data/firebaseService'
import { Check, AlertCircle } from 'lucide-react'

/**
 * TeacherCodeModal Component
 * First-time user enters their classroom teacher code
 */
export default function TeacherCodeModal({ user, onCodeSubmitted, onError }) {
  const [teacherCode, setTeacherCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    // Validate teacher code
    const trimmedCode = teacherCode.trim()
    if (!trimmedCode) {
      setError('Please enter your teacher code.')
      return
    }

    setLoading(true)

    try {
      // Create student profile with teacher code
      await createOrUpdateStudent(
        user.uid,
        user.email,
        user.displayName || 'Student',
        trimmedCode
      )

      // Notify parent component
      onCodeSubmitted({
        uid: user.uid,
        email: user.email,
        displayName: user.displayName || 'Student',
        teacherCode: trimmedCode,
      })
    } catch (err) {
      console.error('Error saving teacher code:', err)
      setError(
        'Failed to save your teacher code. Please check your internet and try again.'
      )
      onError?.(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full shadow-lg mb-4">
            <span className="text-3xl">👨‍🏫</span>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.displayName || 'Student'}!</h1>
        </div>

        {/* Form Card */}
        <div className="card">
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label htmlFor="teacherCode" className="block text-lg font-semibold text-gray-900 mb-3">
                What's your teacher code?
              </label>
              <p className="text-sm text-gray-600 mb-4">
                Your teacher gave you a code to join the class. Enter it here.
              </p>
              <input
                id="teacherCode"
                type="text"
                value={teacherCode}
                onChange={(e) => setTeacherCode(e.target.value.toUpperCase())}
                placeholder="e.g., MUSIC-402"
                className="input-field text-lg"
                disabled={loading}
                autoFocus
              />
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-100 border-2 border-red-400 rounded-lg flex gap-3">
                <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !teacherCode.trim()}
              className="btn-success w-full flex items-center justify-center gap-3 text-lg"
            >
              <Check size={24} />
              {loading ? 'Saving...' : 'Join Class'}
            </button>
          </form>

          <p className="text-center text-gray-600 text-xs mt-6">
            Your teacher code helps us keep your practice scores organized.
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-8">
          Signed in as: <strong>{user.email}</strong>
        </p>
      </div>
    </div>
  )
}
