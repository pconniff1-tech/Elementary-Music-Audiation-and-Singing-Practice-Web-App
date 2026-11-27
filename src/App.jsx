import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './config/firebase'
import { getStudentProfile } from './data/firebaseService'
import LoginGate from './components/LoginGate'
import TeacherCodeModal from './components/TeacherCodeModal'
import Dashboard from './components/Dashboard'
import './index.css'

/**
 * Main App Component
 * Handles authentication state and routing between login, teacher code setup, and dashboard
 */
function App() {
  const [user, setUser] = useState(null)
  const [studentProfile, setStudentProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [view, setView] = useState('login') // 'login', 'teacher-code', 'dashboard'

  // Monitor auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser)

        // Check if student has completed teacher code setup
        try {
          const profile = await getStudentProfile(currentUser.uid)
          if (profile) {
            setStudentProfile(profile)
            setView('dashboard')
          } else {
            setView('teacher-code')
          }
        } catch (error) {
          console.error('Error fetching student profile:', error)
          setView('teacher-code') // Show teacher code screen on error
        }
      } else {
        setUser(null)
        setStudentProfile(null)
        setView('login')
      }

      setLoading(false)
    })

    return () => unsubscribe()
  }, [])

  const handleLoginSuccess = (currentUser, profile) => {
    setUser(currentUser)
    if (profile) {
      setStudentProfile(profile)
      setView('dashboard')
    } else {
      setView('teacher-code')
    }
  }

  const handleTeacherCodeSubmitted = (profile) => {
    setStudentProfile(profile)
    setView('dashboard')
  }

  const handleLogout = () => {
    setUser(null)
    setStudentProfile(null)
    setView('login')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-100 via-purple-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full shadow-lg mb-4 animate-bounce">
            <span className="text-4xl">🎵</span>
          </div>
          <p className="text-xl font-semibold text-gray-900">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      {view === 'login' && (
        <LoginGate onLoginSuccess={handleLoginSuccess} />
      )}
      {view === 'teacher-code' && user && (
        <TeacherCodeModal
          user={user}
          onCodeSubmitted={handleTeacherCodeSubmitted}
          onError={() => {
            // Optionally handle error
          }}
        />
      )}
      {view === 'dashboard' && user && studentProfile && (
        <Dashboard
          user={user}
          studentProfile={studentProfile}
          onLogout={handleLogout}
        />
      )}
    </>
  )
}

export default App
