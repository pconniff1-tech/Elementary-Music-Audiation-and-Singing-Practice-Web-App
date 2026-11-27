# Implementation Plan: Elementary Music Audiation & Singing Practice Web App

## Project Overview
A lightweight browser-based web application enabling elementary music students to practice **Echo Singing** (call-and-response pitch matching) and **Listening Skills Quizzes** via their school Google accounts.

**Key Architecture**: 
- Web App collects raw activity logs → Firebase Firestore (staging)
- Electron Desktop App pulls results for local analytics & gradebook

---

## Phase 1: Scaffold & Authentication (Weeks 1-2)

### Goals
- Set up Vite + React project in Codespaces
- Configure Firebase authentication
- Implement Google Sign-In flow
- Build teacher code onboarding screen
- Establish base student profile data model

### Tasks

#### 1.1 Project Setup
- [ ] Initialize Vite React project: `npm create vite@latest -- --template react`
- [ ] Install core dependencies:
  ```bash
  npm install firebase tone pitchy lucide-react
  npm install -D tailwindcss postcss autoprefixer
  npx tailwindcss init -p
  ```
- [ ] Configure `.devcontainer/devcontainer.json` for Node.js 20 and port 5173 forwarding
- [ ] Set up `.gitignore` to exclude `.env.local` and node_modules

#### 1.2 Firebase Configuration
- [ ] Create Firebase project in Firebase Console
- [ ] Enable Google Authentication (add `*.app.github.dev` to authorized domains)
- [ ] Create `.env.local` with Firebase config keys (template provided in PROJECT_PLAN.md)
- [ ] Build `src/config/firebase.js`:
  - Initialize Firebase App
  - Export Auth and Firestore instances
  - Configure persistence settings

#### 1.3 Authentication UI Components
- [ ] Build `src/components/LoginGate.jsx`:
  - Google Sign-In button
  - Redirect to Dashboard after successful auth
  - Display loading state during authentication
- [ ] Build `src/components/TeacherCodeModal.jsx`:
  - First-time user prompt for teacher code
  - Validation (required, non-empty string)
  - Save to Firestore `students/{uid}` document
- [ ] Build `src/components/Dashboard.jsx` (skeleton):
  - Display student name
  - Show teacher code (read-only)
  - Activity selector buttons (Echo Singing, Listening Quiz)
  - Logout button

#### 1.4 Firestore Integration
- [ ] Create Firestore Security Rules (copy from PROJECT_PLAN.md)
- [ ] Build data service module `src/data/firebaseService.js`:
  - `createOrUpdateStudent(uid, email, displayName, teacherCode)`
  - `getStudentProfile(uid)`
  - `savePracticeResult(result)` (stub for Phase 3)
- [ ] Set up Firestore collections:
  - `students/{uid}` schema
  - `practice_results/{auto-id}` schema

#### 1.5 Styling Foundation
- [ ] Configure Tailwind CSS for kid-friendly design:
  - Large buttons (min 48px height for touch targets)
  - Readable fonts (16px+ for body text)
  - Bright, engaging color palette
  - Responsive layout for Chromebooks (1366x768+)
- [ ] Build reusable layout components (`Container`, `Button`, `Modal`)

### Deliverables
- Functional authentication flow with Google Sign-In
- First-time user teacher code onboarding
- Student profile stored in Firestore
- Dashboard skeleton ready for activities

---

## Phase 2: Audio Engine & Listening Quiz (Weeks 3-4)

### Goals
- Build Tone.js sound synthesis for melodic patterns
- Implement listening quiz UI and logic
- Create quiz question bank
- Save quiz results to Firestore

### Tasks

#### 2.1 Sound Engine
- [ ] Build `src/audio/soundEngine.js`:
  - **MelodyPlayer class**:
    - `playMelody(notes[], duration, instrument)` using Tone.js Piano/Marimba
    - `playInterval(note1, note2, duration)` for interval training
    - `playRhythm(pattern, tempo)` for rhythmic patterns
  - **Audio context initialization** with proper error handling
  - Support instruments: Piano, Xylophone, Marimba
  - Silence/stop mechanism
  
#### 2.2 Listening Quiz Module
- [ ] Build `src/data/listeningQuizzes.js`:
  - Quiz bank structure:
    ```javascript
    {
      id: "interval_major_third_01",
      title: "Interval Identification - Major Third",
      type: "interval", // "interval", "rhythm", "timbre"
      question: "What interval do you hear?",
      audioPrompt: { notes: ["C4", "E4"], duration: 1 },
      options: [
        { id: "major_third", label: "Major Third", isCorrect: true },
        { id: "major_second", label: "Major Second", isCorrect: false },
        // ...
      ]
    }
    ```
  - At least 3 quiz sets (intervals, rhythms, timbres)
  - Each quiz set: 5-10 questions

#### 2.3 Listening Quiz UI
- [ ] Build `src/components/QuizActivity.jsx`:
  - **Quiz selector screen**: Choose quiz type (Interval, Rhythm, Timbre)
  - **Question display**:
    - Large question text
    - Play audio button with visual feedback
    - Multiple-choice answer buttons
    - Replay audio button (allow up to 3 replays)
  - **Feedback screen**:
    - ✓ Correct / ✗ Incorrect
    - Brief explanation (e.g., "That's a Major Third - two whole steps!")
    - Next button or return to quiz selector
  - **Results summary**:
    - Score (X/10 correct)
    - Option to retake or return to dashboard

#### 2.4 Firestore Integration for Quiz Results
- [ ] Extend `src/data/firebaseService.js`:
  - `savePracticeResult(studentUid, studentEmail, studentName, teacherCode, activityType, moduleId, score, rawMetrics)`
  - Map quiz data to `practice_results` schema (see PROJECT_PLAN.md)
  - Handle Firestore write errors gracefully (retry logic, local caching if offline)
- [ ] Add loading/saving UI feedback in `QuizActivity.jsx`

#### 2.5 Testing
- [ ] Manual test on Codespaces with microphone:
  - Sound playback (Piano, Marimba, Xylophone)
  - Quiz flow end-to-end
  - Firestore write success/error handling

### Deliverables
- Functional sound synthesis with multiple instruments
- Complete listening quiz with 3+ quiz sets
- Quiz results saved to Firestore with proper schema
- Kid-friendly UI with visual feedback

---

## Phase 3: Echo Singing & Pitch Detection (Weeks 5-6)

### Goals
- Implement real-time microphone pitch detection using Pitchy
- Build call-and-response interaction loop
- Provide visual feedback during singing
- Calculate and save accuracy scores
- Handle microphone permissions gracefully

### Tasks

#### 3.1 Pitch Tracking Engine
- [ ] Build `src/audio/pitchTracker.js`:
  - **PitchTracker class**:
    - `initialize()`: Request microphone permission via `navigator.mediaDevices.getUserMedia`
    - `startRecording()`: Begin audio stream and pitch detection
    - `stopRecording()`: End recording and return detected notes/frequencies
    - `getNoteAccuracy(targetNote, detectedNotes)`: Calculate cents off and accuracy percentage
  - **Pitch detection logic**:
    - Use Pitchy autocorrelation on audio buffer
    - Return note name, frequency, and confidence
    - Smooth pitch detection to reduce jitter
  - **Error handling**: Microphone not available, permission denied, audio context issues
  - **Sample interval**: Collect pitch samples every 100-200ms during recording

#### 3.2 Echo Pattern Data
- [ ] Build `src/data/echoPatterns.js`:
  - Progressive solfege pattern collection:
    ```javascript
    {
      id: "solfege_so_mi_01",
      title: "So-Mi",
      level: 1,
      description: "Echo the two-note pattern",
      pattern: ["G4", "E4"],
      tempo: 60,
      beatCount: 4, // Countdown before recording starts
      instrument: "piano",
      hints: "Listen for the lower note second"
    }
    ```
  - At least 3 levels, 5-8 patterns per level
  - Level 1: 2-3 notes (So-Mi, Do-Mi, Do-Re-Mi)
  - Level 2: 4-5 notes
  - Level 3: Longer patterns with intervals

#### 3.3 Echo Activity UI
- [ ] Build `src/components/EchoActivity.jsx`:
  - **Pattern selector screen**: Choose level, then pattern
  - **Main activity flow**:
    1. Display instructions ("Listen to the pattern, then sing it back")
    2. Play melody with animated visual (bars, dots, or waveform)
    3. Visual countdown (4-3-2-1) before recording starts
    4. Recording phase:
       - Animated microphone icon
       - Real-time pitch visualization (waveform or note display)
       - "Recording..." text with elapsed time
    5. Playback comparison:
       - Target notes displayed (Do, Re, Mi, etc.)
       - Student's detected notes displayed
       - Visual accuracy indicator (green for in-tune, yellow/red for off)
    6. Feedback screen:
       - Score (0-100%)
       - Note-by-note accuracy breakdown
       - Cents off for each note
       - Option to retry or move to next pattern
  - **Microphone permission prompt**: First-time setup screen

#### 3.4 Accuracy Calculation
- [ ] Extend `src/audio/pitchTracker.js`:
  - Calculate score based on:
    - Note accuracy (is detected note same as target?)
    - Pitch accuracy (cents off)
    - Timing accuracy (did student start/end at right time?)
  - Scoring formula:
    ```
    For each note:
      - Full points if within ±50 cents
      - Partial points if within ±100 cents
      - Zero if beyond ±100 cents
    Total score = (correct_points / total_possible_points) * 100
    ```

#### 3.5 Firestore Integration for Echo Results
- [ ] Extend `src/data/firebaseService.js`:
  - Save echo results with:
    - `targetNotes`: array of note names
    - `detectedNotes`: array of detected note names
    - `avgCentsOff`: average cents deviation
    - `score`: calculated accuracy percentage
- [ ] Add retry/offline handling (similar to Phase 2)

#### 3.6 Accessibility & Error Handling
- [ ] Handle edge cases:
  - No microphone available → Display friendly message, offer demo mode
  - User denies microphone permission → Explain why needed, provide retry button
  - Poor pitch detection (low confidence) → Visual warning, allow retry
  - Offline Firestore writes → Cache locally, retry when online
- [ ] Test on various devices (Chromebooks, tablets, laptops)

### Deliverables
- Real-time pitch detection from microphone
- Interactive echo singing practice with visual feedback
- Accurate score calculation based on pitch and timing
- Echo results saved to Firestore with raw metrics
- Kid-friendly UI with engaging animations
- Graceful error handling for audio issues

---

## Phase 4: Polish, Testing & Optimization (Weeks 7-8)

### Goals
- End-to-end testing
- Performance optimization
- UI/UX refinement
- Documentation
- Prepare for Electron sync integration

### Tasks

#### 4.1 UI/UX Refinement
- [ ] Kid-friendly design pass:
  - Increase button/tap target sizes to 48px+ minimum
  - Simplify language (no jargon)
  - Add encouraging feedback messages
  - Use icons + text (from lucide-react)
  - Test contrast ratios for accessibility (WCAG AA)
- [ ] Responsive layout testing:
  - Test on Chromebook resolution (1366x768)
  - Test on tablet (iPad, Android)
  - Test on mobile (fallback)
- [ ] Dark mode support (optional, reduces eye strain)

#### 4.2 Performance Optimization
- [ ] Lazy load audio samples (Tone.js preloading)
- [ ] Optimize React component re-renders:
  - Use `React.memo` for quiz/echo components
  - Memoize callbacks (`useCallback`)
  - Optimize state management (consider Context API for auth state)
- [ ] Minimize bundle size:
  - Check for unused dependencies
  - Tree-shake unused Tone.js modules
  - Lazy load QuizActivity and EchoActivity

#### 4.3 Comprehensive Testing
- [ ] Manual end-to-end flows:
  - Login → Teacher code → Dashboard → Echo Singing → Save result → Logout
  - Login → Teacher code → Dashboard → Listening Quiz → Save result → Logout
  - Retry/multiple attempts
- [ ] Cross-browser testing:
  - Chrome (Chromebooks)
  - Firefox
  - Safari (if on Mac)
  - Edge
- [ ] Mobile/touch testing:
  - Tap accuracy
  - Layout responsiveness
  - Audio permission flow on mobile
- [ ] Error scenario testing:
  - Microphone denied
  - Firestore offline (simulate with DevTools)
  - Network latency
  - Invalid teacher codes

#### 4.4 Documentation
- [ ] Update README.md:
  - Project overview
  - Setup instructions for local development
  - Codespaces setup guide
  - Firebase configuration steps
  - Running the dev server
  - Troubleshooting common issues
- [ ] Code comments:
  - Add JSDoc comments to key functions
  - Document Firebase schema assumptions
  - Comment complex audio processing logic
- [ ] Architecture diagram (ASCII or Markdown):
  - Data flow: Web App → Firestore
  - Audio processing pipeline
  - Component hierarchy

#### 4.5 Firestore Indexing & Optimization
- [ ] Create composite index in Firebase Console:
  - Collection: `practice_results`
  - Fields: `teacherCode` (ASC), `createdAt` (ASC)
  - This enables efficient querying for Electron sync
- [ ] Review Firestore costs:
  - Estimate reads/writes per student per day
  - Set up billing alerts in Firebase Console

#### 4.6 Prepare for Electron Integration
- [ ] Document Firestore schema clearly:
  - `students` collection structure
  - `practice_results` collection structure
  - Field types and validation rules
- [ ] Export `practice_results` query template for Electron:
  - Query by `teacherCode` and `createdAt` range
  - Include retry/error handling guidance
- [ ] Add optional cleanup task:
  - Soft delete flag (`synced: true`) for `practice_results` documents
  - Or complete deletion after Electron confirms sync

### Deliverables
- Polished, kid-friendly UI
- Optimized bundle and performance
- Comprehensive testing results
- Clear setup and usage documentation
- Ready for Electron sync integration

---

## Phase 5: Electron Integration (Post-Web-App)

> **Note**: This is for the separate Electron Desktop App (not in this repo)

### Setup in Electron App
- [ ] Add `web_practice_results` table migration (see PROJECT_PLAN.md)
- [ ] Implement Firestore sync handler in main process:
  - Authenticate with Firebase Admin SDK
  - Query Firestore by `teacherCode` + `createdAt`
  - Upsert results into local SQLite
  - Handle sync state tracking
- [ ] Add student email → local roster matching
- [ ] Delete or archive synced documents from Firestore

---

## Development Workflow

### 1. Environment Setup
```bash
# In Codespaces
git clone <repo-url>
cd Elementary-Music-Audiation-and-Singing-Practice-Web-App
npm install
cp .env.example .env.local
# Edit .env.local with Firebase credentials
npm run dev
```

### 2. Testing During Development
```bash
# Run dev server (auto-reload)
npm run dev

# In browser: https://<codespace-url>-5173.app.github.dev
# Allow microphone when prompted
```

### 3. Code Organization
- `/src/config/`: Firebase configuration
- `/src/audio/`: Sound synthesis and pitch detection
- `/src/data/`: Quiz patterns, echo patterns, Firestore service
- `/src/components/`: React UI components
- `/src/`: App.jsx (root), main.jsx (entry)

---

## Success Criteria

### Phase 1 (Auth)
- ✅ Students can sign in with Google
- ✅ First-time users prompted for teacher code
- ✅ Student profile saved to Firestore
- ✅ Dashboard displays correctly

### Phase 2 (Listening Quiz)
- ✅ Listening quiz questions play audio correctly
- ✅ Multiple-choice answers recorded
- ✅ Quiz results saved to Firestore with 90%+ success rate
- ✅ Feedback displayed immediately after each question

### Phase 3 (Echo Singing)
- ✅ Microphone stream initialized and recorded
- ✅ Pitch detection working (note accuracy within ±100 cents)
- ✅ Visual feedback shown during recording
- ✅ Accuracy score calculated and displayed
- ✅ Echo results saved to Firestore

### Phase 4 (Polish)
- ✅ All UI tested on Chromebook resolution (1366x768)
- ✅ All tap targets ≥48px
- ✅ Bundle size < 500KB (gzipped)
- ✅ No console errors in production build
- ✅ Documentation complete and accurate

---

## Risk Mitigation

| Risk | Mitigation |
|------|-----------|
| Microphone not available on some devices | Offer demo mode without recording; graceful error messages |
| Pitch detection accuracy issues | Provide visual feedback during recording; allow retries; tune Pitchy settings |
| Firebase quota/cost overruns | Monitor Firestore usage; implement soft deletes; set billing alerts |
| Latency in Firestore writes | Implement local caching; show sync status to user; allow offline practice |
| iOS audio permissions complexity | Focus on Android/Chromebook; test iOS separately if needed |
| Teacher code validation | Implement auto-trim, case-insensitive matching; show error messages |

---

## Estimated Timeline

| Phase | Duration | FTE | Key Deliverable |
|-------|----------|-----|-----------------|
| Phase 1 | 1-2 weeks | 1 | Google Sign-In + Dashboard |
| Phase 2 | 1-2 weeks | 1 | Listening Quiz Module |
| Phase 3 | 1-2 weeks | 1 | Echo Singing + Pitch Detection |
| Phase 4 | 1-2 weeks | 1 | Testing, Documentation, Optimization |
| **Total** | **4-8 weeks** | **1 FTE** | **Production-Ready Web App** |

---

## Appendix: Dependencies Summary

```json
{
  "dependencies": {
    "firebase": "^10.x (Auth, Firestore)",
    "tone": "^14.x (Synthesis)",
    "pitchy": "^3.x (Pitch Detection)",
    "lucide-react": "^0.x (Icons)",
    "react": "^18.x",
    "react-dom": "^18.x"
  },
  "devDependencies": {
    "vite": "^5.x",
    "tailwindcss": "^3.x",
    "postcss": "^8.x",
    "autoprefixer": "^10.x"
  }
}
```

---

## Next Steps

1. **Review this plan** with stakeholders
2. **Set up Codespaces** with devcontainer.json
3. **Begin Phase 1**: Project scaffold and Firebase configuration
4. **Track progress** in GitHub Issues or project board
5. **Iterate based on user feedback** from early testing
