\# Project Specification: Elementary Music Audiation and Singing Practice Web App

\#\# 1\. Purpose & Architecture Overview  
A lightweight, browser-based web application where elementary music students sign in using their school Google accounts, enter a classroom \`teacherCode\` once, and practice \*\*Echo Singing\*\* (call-and-response pitch matching via microphone) and \*\*Listening Skills Quizzes\*\* (melodic, rhythmic, and timbre identification).

\#\#\# Core Data Philosophy ("Staging Queue" Architecture)  
\* \*\*Web App (Client):\*\* Acts as an interactive practice tool and data collector. It writes flat, raw attempt logs to Firebase Firestore.  
\* \*\*Firebase (Cloud Staging):\*\* Serves as Google OAuth authentication and a temporary cloud drop-box for raw activity results.  
\* \*\*Desktop Electron App (Local Gradebook):\*\* Periodically pulls new raw results filtered by \`teacherCode\` and \`timestamp\`, stores them in a local \`better-sqlite3\` database, and performs all longitudinal analytics, roster matching, and gradebook reporting offline.

\---

\#\# 2\. Tech Stack & Dependencies

\#\#\# Frontend & Build Environment  
\* \*\*Development Environment:\*\* GitHub Codespaces (Node.js 20+, port \`5173\` forwarded via HTTPS for browser microphone access).  
\* \*\*Framework:\*\* Vite \+ React (JavaScript) for fast builds and simple component structure.  
\* \*\*Styling:\*\* Tailwind CSS (or clean CSS modules) for large, kid-friendly touch/click targets suitable for school Chromebooks.

\#\#\# Core NPM Packages  
\`\`\`bash  
npm install firebase tone pitchy lucide-react  
\`\`\`  
\* \*\*\`firebase\`:\*\* Google Sign-In (\`firebase/auth\`) and cloud data writes (\`firebase/firestore\`).  
\* \*\*\`tone\`:\*\* Web Audio synthesizer to generate clean piano/marimba melodic patterns and quiz prompts without needing large audio file downloads.  
\* \*\*\`pitchy\`:\*\* Lightweight, real-time autocorrelation pitch detector using the browser's \`AudioContext\` and \`navigator.mediaDevices.getUserMedia\` to evaluate student singing accuracy.  
\* \*\*\`lucide-react\`:\*\* Simple visual icons (play, microphone, checkmark, volume) for young readers.

\---

\#\# 3\. Repository & Codespaces Structure

\`\`\`text  
music-practice-web/  
├── .devcontainer/  
│   └── devcontainer.json          \# Configures Node 20 and auto-forwards port 5173  
├── public/  
│   └── favicon.ico  
├── src/  
│   ├── config/  
│   │   └── firebase.js            \# Initializes Firebase App, Auth, and Firestore  
│   ├── audio/  
│   │   ├── soundEngine.js         \# Tone.js melody playback & quiz audio prompts  
│   │   └── pitchTracker.js        \# Microphone stream \+ Pitchy note/cents evaluation  
│   ├── data/  
│   │   ├── echoPatterns.js        \# Progressive solfege/pitch patterns (e.g., So-Mi, Do-Re-Mi)  
│   │   └── listeningQuizzes.js    \# Listening skill question banks & audio definitions  
│   ├── components/  
│   │   ├── LoginGate.jsx          \# Google Sign-In \+ first-time Teacher Code onboarding  
│   │   ├── Dashboard.jsx          \# Kid-friendly activity selector  
│   │   ├── EchoActivity.jsx       \# Listen \-\> Countdown \-\> Sing \-\> Visual Feedback loop  
│   │   └── QuizActivity.jsx       \# Audio prompt \+ multiple-choice listening quiz  
│   ├── App.jsx  
│   └── main.jsx  
├── .env.local                     \# Firebase config keys (excluded from Git)  
├── .gitignore  
├── PROJECT\_PLAN.md                \# This specification document  
└── package.json  
\`\`\`

\---

\#\# 4\. Firebase Setup & Security Rules

\#\#\# 4.1 Codespaces Authentication Setup  
1\. In the \*\*Firebase Console\*\*, enable \*\*Authentication \-\> Sign-in method \-\> Google\*\*.  
2\. Under \*\*Authentication \-\> Settings \-\> Authorized domains\*\*, add your GitHub Codespaces preview domain (\`\*.app.github.dev\`) so Google OAuth popups/redirects succeed during cloud development.  
3\. Store web app credentials in \`.env.local\` (never commit this file):  
   \`\`\`env  
   VITE\_FIREBASE\_API\_KEY=your\_api\_key  
   VITE\_FIREBASE\_AUTH\_DOMAIN=your\_://firebaseapp.com  
   VITE\_FIREBASE\_PROJECT\_ID=your\_project\_id  
   VITE\_FIREBASE\_STORAGE\_BUCKET=your\_://appspot.com  
   VITE\_FIREBASE\_MESSAGING\_SENDER\_ID=your\_sender\_id  
   VITE\_FIREBASE\_APP\_ID=your\_app\_id  
   \`\`\`

\#\#\# 4.2 Firestore Collections Schema

\#\#\#\# Collection: \`students\` (Document ID: \`user.uid\`)  
Stores the student's profile and links them to a teacher's classroom code after their first login.  
\`\`\`json  
{  
  "uid": "google\_auth\_uid\_123",  
  "email": "student@school.org",  
  "displayName": "Alex M.",  
  "teacherCode": "MUSIC-402",  
  "updatedAt": "2026-11-26T20:00:00Z"  
}  
\`\`\`

\#\#\#\# Collection: \`practice\_results\` (Auto-generated Document ID)  
Flat, append-only log of completed activities ready for Electron sync.  
\`\`\`json  
{  
  "studentUid": "google\_auth\_uid\_123",  
  "studentEmail": "student@school.org",  
  "studentName": "Alex M.",  
  "teacherCode": "MUSIC-402",  
  "activityType": "echo\_singing",      // "echo\_singing" \| "listening\_quiz"  
  "moduleId": "solfege\_so\_mi\_01",      // Identifier for pattern or quiz unit  
  "score": 85,                         // Normalized 0-100 score  
  "rawMetrics": {  
    "targetNotes": \["G4", "E4", "G4"\],  
    "detectedNotes": \["G4", "E4", "F\#4"\],  
    "avgCentsOff": 14.2,  
    "questionsCorrect": null,  
    "questionsTotal": null  
  },  
  "createdAt": "SERVER\_TIMESTAMP"  
}  
\`\`\`

\#\#\# 4.3 Firestore Security Rules  
Ensures students can only read/write their own profile and submit new practice results without reading other students' scores.  
\`\`\`javascript  
rules\_version \= '2';  
service cloud.firestore {  
  match /databases/{database}/documents {  
    match /students/{userId} {  
      allow read, write: if request.auth \!= null && request.auth.uid \== userId;  
    }  
    match /practice\_results/{resultId} {  
      allow create: if request.auth \!= null  
                    && request.resource.data.studentUid \== request.auth.uid  
                    && request.resource.data.teacherCode is string;  
      allow read: if request.auth \!= null  
                  && resource.data.studentUid \== request.auth.uid;  
    }  
  }  
}  
\`\`\`

\---

\#\# 5\. Strategy for Connecting to the Electron Student Management App

To keep the web app lightweight and avoid complex Firestore queries, the Electron desktop app handles all syncing and analytics locally using \`better-sqlite3\`.

\#\#\# 5.1 Incremental Sync Flow (Electron Main Process)  
1\. \*\*Authentication:\*\* Use the existing Firebase Admin SDK (service account JSON) or teacher Google auth token inside the Electron main process.  
2\. \*\*Track Last Sync:\*\* Store \`last\_practice\_sync\_timestamp\` in a local SQLite \`app\_settings\` table.  
3\. \*\*Query Firestore:\*\* Fetch only new documents matching the teacher's code:  
   \`\`\`javascript  
   // Pseudo-code for Electron main process sync handler  
   const snapshot \= await firestore  
     .collection('practice\_results')  
     .where('teacherCode', '==', currentTeacherCode)  
     .where('createdAt', '\>', lastSyncTimestamp)  
     .orderBy('createdAt', 'asc')  
     .get();  
   \`\`\`  
   \*(Note: Create a composite index in Firebase Console on \`teacherCode\` ASC \+ \`createdAt\` ASC).\*  
4\. \*\*Upsert into SQLite:\*\* Wrap incoming documents in a \`better-sqlite3\` transaction, mapping \`studentEmail\` to existing local student roster records.  
5\. \*\*Optional Cleanup:\*\* Delete synced documents from Firestore (or mark \`synced: true\`) after confirming the SQLite transaction succeeds to minimize cloud storage and keep student PII transient.

\#\#\# 5.2 Target Local \`better-sqlite3\` Table Schema  
\`\`\`sql  
CREATE TABLE IF NOT EXISTS web\_practice\_results (  
    id INTEGER PRIMARY KEY AUTOINCREMENT,  
    firebase\_doc\_id TEXT UNIQUE NOT NULL,  
    student\_email TEXT NOT NULL,  
    student\_name TEXT,  
    teacher\_code TEXT NOT NULL,  
    activity\_type TEXT NOT NULL,  
    module\_id TEXT NOT NULL,  
    score REAL NOT NULL,  
    raw\_metrics\_json TEXT,  
    completed\_at TEXT NOT NULL,  
    synced\_at TEXT DEFAULT CURRENT\_TIMESTAMP  
);

CREATE INDEX IF NOT EXISTS idx\_practice\_student\_email ON web\_practice\_results(student\_email);  
CREATE INDEX IF NOT EXISTS idx\_practice\_module ON web\_practice\_results(module\_id);  
\`\`\`

\---

\#\# 6\. Phased Build Checklist (For Codespaces)

\- \[ \] \*\*Phase 1: Scaffold & Auth\*\*  
  \- Initialize Vite React project in Codespaces.  
  \- Configure \`firebase.js\` and build \`LoginGate.jsx\` (Google Sign-In \+ \`teacherCode\` prompt saved to Firestore \`students/{uid}\`).  
\- \[ \] \*\*Phase 2: Audio Engine & Listening Quiz\*\*  
  \- Build \`soundEngine.js\` using \`tone\` to play melodic intervals, rhythms, and instrument timbres.  
  \- Build \`QuizActivity.jsx\` and write completed quiz results to \`practice\_results\`.  
\- \[ \] \*\*Phase 3: Echo Singing & Pitch Detection\*\*  
  \- Build \`pitchTracker.js\` using \`pitchy\` \+ Web Audio API microphone stream.  
  \- Implement call-and-response loop in \`EchoActivity.jsx\` (Play pattern \-\> Visual beat countdown \-\> Record/evaluate pitch \-\> Save accuracy score to Firestore).  
\- \[ \] \*\*Phase 4: Electron Sync Integration\*\*  
  \- Add \`web\_practice\_results\` table migration to the desktop Electron app.  
  \- Add IPC handler in Electron to fetch new Firestore records by \`teacherCode\` and link them to local class rosters via \`studentEmail\`.  
