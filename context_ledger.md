# Context Ledger: Elementary Music Audiation & Singing Practice Web App

**Last Updated**: 2026-11-27 03:35 UTC  
**Current Phase**: Phase 1 (Complete) → Phase 2 (Listening Quiz) - In Progress  
**Source of Truth**: [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md)

---

## Purpose

A lightweight browser-based web application enabling elementary music students to practice:
- **Echo Singing**: Call-and-response pitch matching via microphone
- **Listening Skills Quizzes**: Interval, rhythm, and timbre identification

**Key Architecture**:
- Web App collects activity logs → Firebase Firestore (staging)
- Electron Desktop App pulls results for local analytics & gradebook (Phase 5)

---

## Project Status

| Phase | Title | Status | Key Deliverable |
|-------|-------|--------|-----------------|
| 1 | Scaffold & Authentication | ✅ **TESTED & COMPLETE** | Google Sign-In + Dashboard + Teacher Code Onboarding |
| 2 | Audio Engine & Listening Quiz | ⏸️ **PAUSED - PLANNING** | Listening Quiz Module with Tone.js Sound Synthesis |
| 3 | Echo Singing & Pitch Detection | ⏳ Pending | Real-time Pitch Detection + Accuracy Scoring |
| 4 | Polish, Testing & Optimization | ⏳ Pending | Performance, Documentation, Comprehensive Testing |
| 5 | Electron Integration | ⏳ Post-Web-App | Desktop App Sync Integration |

---

## Dependencies

### Production Dependencies
```json
{
  "firebase": "^10.7.1",        // Auth, Firestore
  "tone": "^14.8.49",           // Sound synthesis & playback
  "pitchy": "^4.1.0",           // Pitch detection (autocorrelation)
  "lucide-react": "^0.368.0",   // Icons
  "react": "^18.2.0",           // UI framework
  "react-dom": "^18.2.0"        // React DOM rendering
}
```

### Dev Dependencies
```json
{
  "vite": "^5.4.21",            // Build tooling
  "tailwindcss": "^3.4.1",      // CSS utility framework
  "postcss": "^8.4.33",         // CSS processing
  "autoprefixer": "^10.4.17"    // CSS vendor prefixes
}
```

### Known Issues
- Bundle size warning: 585.94 kB (gzipped: 150.58 kB) due to Tone.js and Firebase
  - Mitigation: Code-splitting planned for Phase 4

---

## Database Structures

### Firestore Collections

#### `students/{uid}`
**Purpose**: Student profile and onboarding data

```javascript
{
  uid: string,                      // Firebase Auth UID (document ID)
  email: string,                    // Student email
  displayName: string,              // Student name from Google account
  teacherCode: string,              // Classroom teacher code
  updatedAt: timestamp              // Last profile update
}
```

**Security**: Users can only read/write their own document

---

#### `practice_results/{auto-id}`
**Purpose**: Store all activity results for analytics and gradebook sync

```javascript
{
  studentUid: string,               // Firebase Auth UID (for filtering)
  studentEmail: string,             // Student email
  studentName: string,              // Student display name
  teacherCode: string,              // Teacher's classroom code (for Electron sync)
  activityType: string,             // "echo_singing" or "listening_quiz"
  moduleId: string,                 // Pattern/quiz identifier
  score: number,                    // Normalized 0-100 score
  rawMetrics: object,               // Activity-specific data:
                                    // - For listening_quiz: { questionId, selectedOption, isCorrect }
                                    // - For echo_singing: { targetNotes, detectedNotes, avgCentsOff }
  createdAt: timestamp,             // Document creation time
  synced: boolean (optional)        // For Electron: marks synced records
}
```

**Indexing**: 
- Composite index on `(teacherCode ASC, createdAt ASC)` for Electron sync queries

**Security**: 
- Authenticated users can write their own results
- Read access available to authenticated users (for future gradebook view)

---

## Implementation Progress

### Phase 1: Scaffold & Authentication ✅

**Status**: ✅ **FULLY TESTED AND WORKING**

**Completed**:
- ✅ Vite + React project initialized
- ✅ Firebase Auth configured (`src/config/firebase.js`)
- ✅ Google Sign-In flow with error handling
- ✅ Teacher code onboarding modal
- ✅ Student dashboard with activity selector
- ✅ Firestore data service (`src/data/firebaseService.js`)
- ✅ Tailwind CSS kid-friendly styling
- ✅ Responsive layout for Chromebooks (1366x768+)
- ✅ Project builds successfully (npm run build)
- ✅ Firebase credentials configured in `.env.local`
- ✅ End-to-end authentication flow tested and verified ✅

**Files Created**:
- `src/App.jsx` - Main auth flow controller
- `src/config/firebase.js` - Firebase initialization
- `src/components/LoginGate.jsx` - Google Sign-In UI
- `src/components/TeacherCodeModal.jsx` - Teacher code entry
- `src/components/Dashboard.jsx` - Main dashboard (skeleton)
- `src/data/firebaseService.js` - Firestore CRUD operations
- `tailwind.config.js` - Design tokens
- `src/index.css` - Tailwind component layer
- `.env.local` - Environment variables (populated with Firebase credentials)

**What Works**:
- Google Sign-In authentication ✅
- First-time user teacher code entry ✅
- Student profile storage in Firestore ✅
- Dashboard display with student info ✅
- Teacher code visible on dashboard for teacher lookup ✅

---

### Phase 2: Audio Engine & Listening Quiz ⏸️

**Status**: ⏸️ **PAUSED - PLANNING QUIZ CONTENT**

**Decision Point**: 
Need to define what listening tests should consist of:
- What quiz types? (intervals, rhythms, timbres, etc.)
- How many questions per quiz?
- What difficulty levels?
- What instruments/sounds to use?
- What note ranges?

**Next Steps** (once quiz content is defined):
1. Build `src/audio/soundEngine.js`
   - MelodyPlayer class using Tone.js
   - Support for Piano, Xylophone, Marimba instruments
   - Playback controls (play, stop, replay)

2. Build `src/data/listeningQuizzes.js`
   - Quiz bank with defined quiz types
   - Structured quiz schema with audio prompts

3. Build `src/components/QuizActivity.jsx`
   - Quiz selector screen (choose quiz type)
   - Question display with play/replay controls
   - Multiple-choice answer buttons
   - Feedback screen (correct/incorrect + explanation)
   - Results summary with retry option

4. Extend `src/data/firebaseService.js`
   - `savePracticeResult()` integration with Firestore
   - Error handling and local caching for offline support

5. Manual testing
   - Sound playback on Codespaces
   - Quiz flow end-to-end
   - Firestore writes verification

---

## Running Session Logs

### Session 1: 2026-11-27 03:13 UTC
**Objective**: Assess Phase 1 completion and plan Phase 2

**Actions Taken**:
1. Reviewed IMPLEMENTATION_PLAN.md
2. Verified project structure
3. Checked package.json and dependencies
4. Fixed pitchy version (3.2.0 → 4.1.0)
5. Ran `npm install` successfully
6. Verified build with `npm run build` (5.31s)
7. Created `.env.local` placeholder
8. Created `context_ledger.md`
9. Set up Firebase project with credentials
10. Fixed `.env.local` formatting (removed extra quotes)
11. Tested end-to-end authentication flow ✅

**Current Status**:
- Phase 1 is **FULLY TESTED AND WORKING** ✅
- Google Sign-In flow: ✅
- Teacher code entry: ✅
- Dashboard display: ✅
- Dependencies installed and building successfully
- **Now pausing to plan Phase 2 quiz content**

**Next: Define Listening Quiz Specifications**
- Quiz types and content
- Question difficulty progression
- Audio/instrument choices
- Scoring methodology

---

## Development Workflow

### Starting Development
```bash
cd /workspaces/Elementary-Music-Audiation-and-Singing-Practice-Web-App

# Fill in Firebase credentials in .env.local first

# Start dev server (auto-reload)
npm run dev

# In browser: https://<codespace-url>-5173.app.github.dev
```

### Building for Production
```bash
npm run build      # Creates dist/ folder
npm run preview    # Test production build locally
```

### Code Organization
```
src/
├── App.jsx                      # Main auth flow
├── main.jsx                     # Entry point
├── index.css                    # Tailwind styles
├── config/
│   └── firebase.js              # Firebase initialization
├── components/
│   ├── LoginGate.jsx            # Sign-in UI
│   ├── TeacherCodeModal.jsx     # Teacher code entry
│   ├── Dashboard.jsx            # Activity selector
│   ├── QuizActivity.jsx         # (Phase 2) Quiz module
│   └── EchoActivity.jsx         # (Phase 3) Echo singing
├── audio/
│   ├── soundEngine.js           # (Phase 2) Tone.js synthesis
│   └── pitchTracker.js          # (Phase 3) Pitch detection
└── data/
    ├── firebaseService.js       # Firestore CRUD
    ├── listeningQuizzes.js      # (Phase 2) Quiz data bank
    └── echoPatterns.js          # (Phase 3) Echo patterns
```

---

## Key Configuration Files

### `.env.local` (Template: `.env.example`)
```
VITE_FIREBASE_API_KEY=your_api_key_here
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### `tailwind.config.js`
- Custom theme: music color palette
- Touch targets: minimum 48px
- Font sizing: 16px+ for body text
- Component layer: `.btn-primary`, `.card`, `.input-field`

### `vite.config.js`
- React plugin enabled
- Port 5173 (Codespaces auto-forwarding)

---

## Design Decisions & Notes

### Teacher Code Validation Strategy
**Decision**: No server-side validation of teacher codes in Phase 1-3.

**Rationale**:
- Students enter any code → it's saved and displayed on dashboard
- Teachers can see what code each student entered
- Teachers use that code to query results in Electron app (Phase 5)
- If student enters code incorrectly, teacher doesn't have to fetch individual records
- Scales easily for 100+ students without manual intervention

**Phase 4 Enhancement**:
- Add "Edit Teacher Code" button on Dashboard
- Students can self-correct typos without teacher intervention
- Prevents "orphaned" records with wrong codes

This approach prioritizes **teacher scalability** over strict code validation.

---

### Firebase Not Initializing
- Verify `.env.local` has correct credentials
- Check Firebase Console → Authentication → Authorized Domains (add `*.app.github.dev`)
- Look for CORS errors in browser console

### Sound Not Playing
- Ensure microphone/speaker permissions are granted
- Check browser console for Tone.js errors
- Verify Tone.js is loaded (should see in Network tab)

### Firestore Writes Failing
- Check Firebase Console → Firestore → Security Rules
- Verify user is authenticated (`onAuthStateChanged` should fire)
- Check Network tab for 403/404 errors

### Bundle Size Large
- Expected due to Tone.js (230+ KB) and Firebase (120+ KB)
- Phase 4 will implement code-splitting and lazy loading

---

## References

**Primary Source of Truth**:
- [IMPLEMENTATION_PLAN.md](./IMPLEMENTATION_PLAN.md) - Complete roadmap and task breakdown

**Secondary References**:
- [PROJECT_PLAN.md](./PROJECT_PLAN.md) - High-level requirements and architecture
- [README.md](./README.md) - Quick start and overview
- Firebase Console - Live project configuration
- GitHub Issues/Project Board - Task tracking

---

## Success Criteria Checklist

### Phase 1 ✅ **TESTED & COMPLETE**
- [x] Students can sign in with Google
- [x] First-time users prompted for teacher code
- [x] Student profile saved to Firestore
- [x] Dashboard displays correctly
- [x] Project builds successfully
- [x] End-to-end authentication flow tested

### Phase 2 ⏸️ **PAUSED - PLANNING**
- [ ] Define quiz content (types, questions, difficulty levels)
- [ ] Listening quiz questions play audio correctly
- [ ] Multiple-choice answers recorded
- [ ] Quiz results saved to Firestore (90%+ success rate)
- [ ] Feedback displayed immediately after each question
- [ ] Quiz activity UI tested on Chromebook resolution

### Phase 3
- [ ] Microphone stream initialized and recorded
- [ ] Pitch detection working (±100 cents accuracy)
- [ ] Visual feedback shown during recording
- [ ] Accuracy score calculated and displayed
- [ ] Echo results saved to Firestore

### Phase 4 (In Progress)
- [ ] Add teacher code edit option
  - Allow students to update their teacher code if entered incorrectly
  - Prevents "orphaned" records with wrong codes
  - Teacher can then query by correct code to fetch results
- [ ] All UI tested on Chromebook (1366x768)
- [ ] All tap targets ≥48px
- [ ] Bundle size optimized
- [ ] No console errors in production build
- [ ] Documentation complete

---

**End of Context Ledger**