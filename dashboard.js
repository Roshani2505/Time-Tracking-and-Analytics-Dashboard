// dashboard.js - builds analytics UI from Realtime DB
import { onAuthState, fetchDay } from "./firebase.js";

/* Utilities */
function fmtDate(d) {
  const dt = new Date(d);
  if (isNaN(dt)) return null;
  const yyyy = dt.getFullYear();
  const mm = String(dt.getMonth() + 1).padStart(2, "0");
  const dd = String(dt.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/* DOM */
const dashDate = document.getElementById("dashDate");
const noDataEl = document.getElementById("noData");
const analyticsEl = document.getElementById("analytics");
const summaryTotal = document.getElementById("summaryTotal");
const summaryCount = document.getElementById("summaryCount");
const summaryTop = document.getElementById("summaryTop");
const pieCanvas = document.getElementById("pieChart");
const barCanvas = document.getElementById("barChart");

let pieChart = null;
let barChart = null;
let currentUser = null;

onAuthState((user) => {
  currentUser = user;
  const q = new URLSearchParams(window.location.search);
  const urlDate = q.get("date");
  if (urlDate) {
    if (dashDate) dashDate.value = urlDate;
    loadAnalytics(urlDate);
  } else {
    const today = fmtDate(new Date());
    if (dashDate) dashDate.value = today;
    if (currentUser) loadAnalytics(today);
  }
});

/* respond to dashboardDateChange events fired from script.js */
window.addEventListener("dashboardDateChange", (e) => {
  const date = e.detail.date;
  if (date && currentUser) loadAnalytics(date);
});

/* Main: load data for date and render charts */
async function loadAnalytics(date) {
  if (!currentUser) {
    // unauthenticated -> show no data
    showNoData();
    return;
  }
  const data = await fetchDay(currentUser.uid, date);
  // data may be object containing activities
  const activitiesObj = data && data.activities ? data.activities : (data ? data.activities : null) || null;
  if (!data || !data.activities) {
    showNoData();
    return;
  }
  // transform activitiesObj -> array
  const activities = Object.keys(data.activities).map((id) => ({ id, ...data.activities[id] }));
  if (!activities.length) {
    showNoData();
    return;
  }
  renderAnalytics(activities);
}

/* show no-data UI */
function showNoData() {
  noDataEl.classList.remove("hidden");
  analyticsEl.classList.add("hidden");
}

/* render analytics */
function renderAnalytics(activities) {
  noDataEl.classList.add("hidden");
  analyticsEl.classList.remove("hidden");
  const totalMinutes = activities.reduce((s, a) => s + Number(a.duration || 0), 0);
  summaryTotal.innerText = `${Math.floor(totalMinutes / 60)}h ${totalMinutes % 60}m`;
  summaryCount.innerText = activities.length;

  // group by category
  const group = {};
  activities.forEach((a) => {
    group[a.category] = (group[a.category] || 0) + Number(a.duration || 0);
  });
  const categories = Object.keys(group);
  const values = categories.map((c) => group[c]);

  // top category
  const top = categories.length ? categories.reduce((p, c) => (group[c] > (group[p] || 0) ? c : p), categories[0]) : "-";
  summaryTop.innerText = top || "-";

  // Pie chart
  if (pieChart) pieChart.destroy();
  pieChart = new Chart(pieCanvas.getContext("2d"), {
    type: "pie",
    data: {
      labels: categories,
      datasets: [{
        data: values,
        backgroundColor: [
          "#6c5ce7","#00b894","#0984e3","#fd79a8","#fdcb6e","#e84393"
        ]
      }]
    },
    options: { responsive: true }
  });

  // Bar chart (activity durations)
  if (barChart) barChart.destroy();
  const labels = activities.map(a => a.name);
  const durations = activities.map(a => Number(a.duration || 0));
  barChart = new Chart(barCanvas.getContext("2d"), {
    type: "bar",
    data: {
      labels,
      datasets: [{ label: "Duration (min)", data: durations }]
    },
    options: { responsive: true }
  });
}
