// VEYRA - Firebase Connection

import { initializeApp } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";

import { getFirestore } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import { getAuth } from
"https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyD-gap3OMMs6a-q-2hqDtTKXZ_ikyfkfeQ",
  authDomain: "veyra-d1498.firebaseapp.com",
  projectId: "veyra-d1498",
  storageBucket: "veyra-d1498.firebasestorage.app",
  messagingSenderId: "734153656814",
  appId: "1:734153656814:web:b73be4985c1c7f7387e6ff",
  measurementId: "G-QJMEPL4BSE"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Database
export const db = getFirestore(app);

// Authentication
export const auth = getAuth(app);

// App
export default app;
