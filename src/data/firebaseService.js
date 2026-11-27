import {
  collection,
  doc,
  setDoc,
  getDoc,
  addDoc,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../config/firebase'

/**
 * Create or update a student's profile in Firestore
 * @param {string} uid - Firebase auth UID
 * @param {string} email - Student email
 * @param {string} displayName - Student display name
 * @param {string} teacherCode - Classroom teacher code
 * @returns {Promise<void>}
 */
export async function createOrUpdateStudent(uid, email, displayName, teacherCode) {
  try {
    const studentRef = doc(db, 'students', uid)
    await setDoc(studentRef, {
      uid,
      email,
      displayName,
      teacherCode,
      updatedAt: serverTimestamp(),
    })
  } catch (error) {
    console.error('Error creating/updating student:', error)
    throw error
  }
}

/**
 * Get a student's profile from Firestore
 * @param {string} uid - Firebase auth UID
 * @returns {Promise<Object|null>}
 */
export async function getStudentProfile(uid) {
  try {
    const studentRef = doc(db, 'students', uid)
    const snapshot = await getDoc(studentRef)
    return snapshot.exists() ? snapshot.data() : null
  } catch (error) {
    console.error('Error getting student profile:', error)
    throw error
  }
}

/**
 * Save a practice result to Firestore
 * @param {Object} result - Practice result object
 * @param {string} result.studentUid - Firebase auth UID
 * @param {string} result.studentEmail - Student email
 * @param {string} result.studentName - Student display name
 * @param {string} result.teacherCode - Teacher's classroom code
 * @param {string} result.activityType - Type of activity ('echo_singing' or 'listening_quiz')
 * @param {string} result.moduleId - Identifier for pattern/quiz unit
 * @param {number} result.score - Normalized 0-100 score
 * @param {Object} result.rawMetrics - Raw metrics object (varies by activity type)
 * @returns {Promise<string>} - Firestore document ID
 */
export async function savePracticeResult(result) {
  try {
    const resultsRef = collection(db, 'practice_results')
    const docRef = await addDoc(resultsRef, {
      studentUid: result.studentUid,
      studentEmail: result.studentEmail,
      studentName: result.studentName,
      teacherCode: result.teacherCode,
      activityType: result.activityType,
      moduleId: result.moduleId,
      score: result.score,
      rawMetrics: result.rawMetrics,
      createdAt: serverTimestamp(),
    })
    return docRef.id
  } catch (error) {
    console.error('Error saving practice result:', error)
    throw error
  }
}
