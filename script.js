// script.js - handles auth UI + activity CRUD interactions for the logging page
import {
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
} from "./firebase.js";

/* ---------- AUTH UI on login.html ---------- */
const googleBtn = document.getElementById("googleSignIn");
const emailSignInBtn = document.getElementById("emailSignIn");
const emailSignUpBtn = document.getElementById("emailSignUp");
const emailForm = document.getElementById("emailForm");
const signupForm = document.getElementById("signupForm");
const signinLink = document.getElementById("signinLink");
const signupLink = document.getElementById("signupLink");
const authMsg = document.getElementById("authMsg");

if (googleBtn) {
  googleBtn.addEventListener("click", async () => {
    try {
      await signInWithGoogle();
      window.location.href = "dashboard.html";
    } catch (e) {
      authMsg.textContent = "Google sign-in failed: " + e.message;
    }
  });
}

if (signupLink) {
  signupLink.addEventListener("click", (e) => {
    e.preventDefault();
    emailForm.classList.add("hidden");
    signupForm.classList.remove("hidden");
    authMsg.textContent = "";
  });
}
if (signinLink) {
  signinLink.addEventListener("click", (e) => {
    e.preventDefault();
    emailForm.classList.remove("hidden");
    signupForm.classList.add("hidden");
    authMsg.textContent = "";
  });
}

if (emailSignInBtn) {
  emailSignInBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value.trim();
    const pass = document.getElementById("password").value;
    try {
      await signInEmail(email, pass);
      window.location.href = "dashboard.html";
    } catch (err) {
      authMsg.textContent = "Sign-in failed: " + err.message;
    }
  });
}
if (emailSignUpBtn) {
  emailSignUpBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    const email = document.getElementById("su_email").value.trim();
    const pass = document.getElementById("su_password").value;
    try {
      await signUpEmail(email, pass);
      window.location.href = "dashboard.html";
    } catch (err) {
      authMsg.textContent = "Sign-up failed: " + err.message;
    }
  });
}

/* ---------- Auth state guard for dashboard & UI ---------- */
const logoutBtn = document.getElementById("logoutBtn");
const userEmail = document.getElementById("userEmail");
onAuthState((user) => {
  // if on login page, do nothing
  if (!document.body) return;
  // If on dashboard/any page - show user email or redirect
  const currentPath = window.location.pathname.split("/").pop();
  if (user) {
    if (userEmail) userEmail.textContent = user.email;
  } else {
    // not logged in — redirect away from dashboard/log pages
    if (currentPath === "dashboard.html" || currentPath === "index.html") {
      // redirect to login only if trying to access dashboard
      if (currentPath === "dashboard.html") window.location.href = "login.html";
    }
  }
});

if (logoutBtn) {
  logoutBtn.addEventListener("click", async () => {
    await signOutUser();
    window.location.href = "login.html";
  });
}

/* ---------- Activity logging UI logic on dashboard.html ---------- */

const selectedDateInput = document.getElementById("selectedDate");
const activityForm = document.getElementById("activityForm");
const activityName = document.getElementById("activityName");
const activityCategory = document.getElementById("activityCategory");
const activityDuration = document.getElementById("activityDuration");
const activitiesList = document.getElementById("activitiesList");
const remainingBox = document.getElementById("remainingBox");
const analyseBtn = document.getElementById("analyseBtn");
const dashDate = document.getElementById("dashDate");
const goLog = document.getElementById("goLog");

let currentUser = null;
let currentDate = null;
let currentActivities = {}; // id -> activity

// small helper: format date YYYY-MM-DD
function fmtDate(d) {
  const dt = new Date(d);
  if (isNaN(dt)) return null;
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

onAuthState((user) => {
  currentUser = user;
  // preset date to today
  const today = new Date();
  const s = fmtDate(today);
  if (selectedDateInput && !selectedDateInput.value) selectedDateInput.value = s;
  if (dashDate && !dashDate.value) dashDate.value = s;
  // if user and on dashboard, start listening
  if (user && selectedDateInput) {
    currentDate = fmtDate(selectedDateInput.value);
    startListeningForDate(user.uid, currentDate);
  }
});

/* Start listening to changes for chosen date */
let listenerUnsubscribe = null;
function startListeningForDate(uid, date) {
  if (!uid || !date) return;
  // remove previous listener by reloading the page is simpler - here we'll call listenDay
  if (listenerUnsubscribe && typeof listenerUnsubscribe === "function") {
    // not available with current onValue wrapper, we rely on single listener per page load
  }
  // use fetchDay to get snapshot once (we'll show list)
  fetchDay(uid, date).then((snapshot) => {
    renderActivities(snapshot);
    // also set live listener
    listenerUnsubscribe = listenDay(uid, date, (data) => {
      // data is the day's object (may include activities)
      renderActivities(data);
    });
  });
}

/* Render activities object from Realtime DB snapshot */
function renderActivities(dayData) {
  currentActivities = {};
  activitiesList.innerHTML = "";
  let totalMinutes = 0;
  if (dayData && dayData.activities) {
    // activities stored as object
    const acts = dayData.activities;
    Object.keys(acts).forEach((id) => {
      const a = acts[id];
      currentActivities[id] = a;
      totalMinutes += Number(a.duration || 0);
      const row = renderActivityRow(id, a);
      activitiesList.appendChild(row);
    });
  } else if (dayData && !dayData.activities) {
    // maybe older structure - fallback
    // nothing
  }
  updateRemaining(totalMinutes);
}

/* UI for one activity row */
function renderActivityRow(id, a) {
  const wrapper = document.createElement("div");
  wrapper.className = "activity-row";
  const info = document.createElement("div");
  info.className = "activity-info";
  const title = document.createElement("div");
  title.innerHTML = `<strong>${escapeHtml(a.name)}</strong><div class="muted">${escapeHtml(a.category)}</div>`;
  const time = document.createElement("div");
  time.innerText = `${a.duration} min`;
  const actions = document.createElement("div");
  const editBtn = document.createElement("button");
  editBtn.className = "button small";
  editBtn.innerText = "Edit";
  editBtn.addEventListener("click", () => startEditActivity(id, a));
  const delBtn = document.createElement("button");
  delBtn.className = "button small";
  delBtn.style.background = "transparent";
  delBtn.style.border = "1px solid #f1f5f9";
  delBtn.style.color = "var(--danger)";
  delBtn.innerText = "Delete";
  delBtn.addEventListener("click", () => {
    if (!currentUser) return alert("Not signed in");
    if (!confirm("Delete this activity?")) return;
    deleteActivity(currentUser.uid, currentDate, id).then(() => {
      // no-op, listener will update UI
    }).catch(err => alert(err.message));
  });

  actions.appendChild(editBtn);
  actions.appendChild(delBtn);

  info.appendChild(title);
  wrapper.appendChild(info);
  wrapper.appendChild(time);
  wrapper.appendChild(actions);
  return wrapper;
}

/* escape simple */
function escapeHtml(s){ return String(s || "").replace(/[&<>"']/g, (m) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }

/* update remaining minutes UI */
function updateRemaining(totalMinutes) {
  const remaining = 1440 - totalMinutes;
  remainingBox.textContent = `You have ${remaining} minutes left for this day`;
  // enable analyse button if total >0 and <=1440
  if (totalMinutes > 0 && totalMinutes <= 1440) {
    analyseBtn.disabled = false;
  } else {
    analyseBtn.disabled = true;
  }
}

/* start editing an activity */
function startEditActivity(id, activity) {
  activityName.value = activity.name;
  activityCategory.value = activity.category;
  activityDuration.value = activity.duration;
  activityForm.dataset.editing = id;
  window.scrollTo({ top: 0, behavior: "smooth" });
}

/* add / update activity form submit */
if (activityForm) {
  activityForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!currentUser) return alert("Please login first.");
    const uid = currentUser.uid;
    const date = fmtDate(selectedDateInput.value);
    if (!date) return alert("Select a valid date.");
    currentDate = date;

    const name = activityName.value.trim();
    const category = activityCategory.value;
    const duration = Number(activityDuration.value);

    if (!name || !duration || duration <= 0) return alert("Provide valid activity and duration.");
    // current totals
    const existing = Object.values(currentActivities || {}).reduce((s, it) => s + Number(it.duration || 0), 0);
    const editingId = activityForm.dataset.editing || null;
    let newTotal = existing + duration;
    if (editingId) {
      // if editing, subtract old value
      const old = Number(currentActivities[editingId]?.duration || 0);
      newTotal = existing - old + duration;
    }
    if (newTotal > 1440) return alert("Total exceeds 1440 minutes. Reduce duration.");
    // prepare activity object
    const activityObj = {
      name,
      category,
      duration
    };
    try {
      if (editingId) {
        await updateActivity(uid, date, editingId, activityObj);
        delete activityForm.dataset.editing;
      } else {
        await addActivity(uid, date, activityObj);
      }
      activityForm.reset();
      activityDuration.value = "";
      activityName.value = "";
    } catch (err) {
      alert("Error saving activity: " + err.message);
    }
  });
}

/* date change -> start new listener */
if (selectedDateInput) {
  selectedDateInput.addEventListener("change", () => {
    const d = fmtDate(selectedDateInput.value);
    currentDate = d;
    if (!currentUser) return;
    startListeningForDate(currentUser.uid, d);
  });
}

/* analyse button -> open dashboard with date param */
if (analyseBtn) {
  analyseBtn.addEventListener("click", () => {
    const date = fmtDate(selectedDateInput.value);
    if (!date) return alert("Select a date");
    window.location.href = `dashboard.html?date=${date}`;
  });
}

/* Dashboard date controls and goLog button */
if (dashDate) {
  dashDate.addEventListener("change", () => {
    // dashboard.js handles analytics when that page loads
    const date = fmtDate(dashDate.value);
    // reload charts by dispatching event
    window.dispatchEvent(new CustomEvent("dashboardDateChange", { detail: { date } }));
  });
}
if (goLog) {
  goLog.addEventListener("click", () => {
    window.location.href = "dashboard.html";
    // move left column into view; user can use top form
  });
}
