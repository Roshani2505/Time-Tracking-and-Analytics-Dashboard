// firebase.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.2/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-auth.js";

import {
  getDatabase,
  ref,
  push,
  set,
  remove,
  update,
  onValue,
  get
} from "https://www.gstatic.com/firebasejs/9.22.2/firebase-database.js";

   //Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDeFyrhQmiKX3CPLgKO-pkJxaQNjKBq5vg",
  authDomain: "ai-time-tracking-dashboa-45174.firebaseapp.com",
  databaseURL: "https://ai-time-tracking-dashboa-45174-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "ai-time-tracking-dashboa-45174",
  storageBucket: "ai-time-tracking-dashboa-45174.firebasestorage.app",
  messagingSenderId: "609731937704",
  appId: "1:609731937704:web:9263a3943d5552014d899d"
};

   //Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();
const db = getDatabase(app);

  // Auth Helpers
const signInWithGoogle = async () => signInWithPopup(auth, provider);
const signOutUser = async () => signOut(auth);
const signInEmail = async (email, password) => signInWithEmailAndPassword(auth, email, password);
const signUpEmail = async (email, password) => createUserWithEmailAndPassword(auth, email, password);
const onAuthState = (callback) => onAuthStateChanged(auth, callback);

/* ---------------------------
   Realtime Database Helpers
----------------------------*/
const activitiesRef = (uid, date) => ref(db, `users/${uid}/days/${date}/activities`);
const dayRef = (uid, date) => ref(db, `users/${uid}/days/${date}`);

const addActivity = async (uid, date, activity) => {
  const newRef = push(activitiesRef(uid, date));
  await set(newRef, activity);
  return newRef.key;
};

const updateActivity = async (uid, date, activityId, updateObj) =>
  update(ref(db, `users/${uid}/days/${date}/activities/${activityId}`), updateObj);

const deleteActivity = async (uid, date, activityId) =>
  remove(ref(db, `users/${uid}/days/${date}/activities/${activityId}`));

const listenDay = (uid, date, callback) =>
  onValue(dayRef(uid, date), (snapshot) => callback(snapshot.exists() ? snapshot.val() : null));

const fetchDay = async (uid, date) => {
  const snapshot = await get(dayRef(uid, date));
  return snapshot.exists() ? snapshot.val() : null;
};

/* ---------------------------
   Export Helpers
----------------------------*/
export {
  auth,
  signInWithGoogle,
  signOutUser,
  signInEmail,
  signUpEmail,
  onAuthState,
  addActivity,
  updateActivity,
  deleteActivity,
  listenDay,
  fetchDay
};
