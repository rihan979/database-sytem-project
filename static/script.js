const STORAGE_KEY = "fixora_reports_v1";
const NOTIF_KEY = "fixora_notifications_v1";
const AUTH_KEY = "fixora_active_user_v1";

const departments = [
  {
    name: "Facilities & Electrical",
    icon: "⚡",
    categories: ["Electrical", "Plumbing", "AC / Cooling", "Building Maintenance"],
    contact: "facilities@bubt.edu.bd",
    description: "Repairs, utilities, electrical fixtures, and building maintenance."
  },
  {
    name: "IT & Network Services",
    icon: "🌐",
    categories: ["Wi-Fi / Network"],
    contact: "it@bubt.edu.bd",
    description: "Campus Wi-Fi, network switches, and connectivity services."
  },
  {
    name: "Cleaning & Environment",
    icon: "🧹",
    categories: ["Cleaning"],
    contact: "cleaning@bubt.edu.bd",
    description: "Cleanliness, waste collection, washrooms, and campus environment."
  },
  {
    name: "Campus Security",
    icon: "🛡",
    categories: ["Security"],
    contact: "security@bubt.edu.bd",
    description: "Safety concerns, access control, and security-related incidents."
  },
  {
    name: "Laboratory Support",
    icon: "🔬",
    categories: ["Laboratory Equipment"],
    contact: "lab@bubt.edu.bd",
    description: "Lab instruments, room readiness, and technical lab support."
  },
  {
    name: "Library Services",
    icon: "📚",
    categories: ["Library Services"],
    contact: "library@bubt.edu.bd",
    description: "Library spaces, reading halls, and study resources."
  },
  {
    name: "Campus Operations",
    icon: "🏢",
    categories: ["Furniture", "Classroom Equipment"],
    contact: "operations@bubt.edu.bd",
    description: "Classroom hardware, seating, and general campus operations."
  }
];

const categoryIcons = {
  "Electrical": "⚡",
  "Plumbing": "🚰",
  "Wi-Fi / Network": "📶",
  "Cleaning": "🧹",
  "Furniture": "🪑",
  "AC / Cooling": "❄️",
  "Classroom Equipment": "📽",
  "Security": "🛡",
  "Laboratory Equipment": "🔬",
  "Library Services": "📚",
  "Building Maintenance": "🏗"
};

const defaultUser = {
  role: "Student",
  name: "Rihan Al Zahin",
  idOrTitle: "CSE Intake 55",
  deptOrIntake: "BUBT"
};

const defaultReports = [
  {
    id: "FX-1042",
    title: "Wi-Fi disconnecting in the library",
    category: "Wi-Fi / Network",
    location: "Central Library 3rd Floor",
    priority: "High",
    status: "In Progress",
    department: "IT & Network Services",
    description: "The campus Wi-Fi disconnects repeatedly around the third-floor study area during busy hours.",
    anonymous: false,
    reporter: "Rihan Al Zahin",
    createdAt: Date.now() - 2280000,
    updatedAt: Date.now() - 900000
  },
  {
    id: "FX-1041",
    title: "Projector not working",
    category: "Classroom Equipment",
    location: "Building 2, Room 402",
    priority: "Critical",
    status: "Assigned",
    department: "Campus Operations",
    description: "The projector does not turn on before a scheduled presentation.",
    anonymous: true,
    reporter: "",
    createdAt: Date.now() - 5700000,
    updatedAt: Date.now() - 4800000
  },
  {
    id: "FX-1040",
    title: "Water leak near washroom",
    category: "Plumbing",
    location: "Building 1, Level 3",
    priority: "High",
    status: "Pending",
    department: "Facilities & Electrical",
    description: "Water is leaking from the pipe near the washroom entrance.",
    anonymous: false,
    reporter: "Student Reporter",
    createdAt: Date.now() - 14400000,
    updatedAt: Date.now() - 14400000
  },
  {
    id: "FX-1039",
    title: "Broken chair in lecture room",
    category: "Furniture",
    location: "Building 3, Room 205",
    priority: "Low",
    status: "Resolved",
    department: "Campus Operations",
    description: "One chair has a loose leg and needs repair.",
    anonymous: false,
    reporter: "Student Reporter",
    createdAt: Date.now() - 90000000,
    updatedAt: Date.now() - 28800000
  }
];

function getById(id) {
  return document.getElementById(id);
}

function loadData(key, fallback) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (Array.isArray(saved)) {
      return saved;
    }
  } catch (e) {
    // Ignore storage parse errors and use default data
  }
  return JSON.parse(JSON.stringify(fallback));
}

function loadUser() {
  try {
    const saved = JSON.parse(localStorage.getItem(AUTH_KEY));
    if (saved && saved.name && (saved.role === "Student" || saved.role === "BUBT Authority")) {
      return saved;
    }
  } catch (e) {
    // Ignore storage errors and fall back to default user
  }
  return { ...defaultUser };
}

let currentUser = loadUser();
let reports = loadData(STORAGE_KEY, defaultReports);
let notifications = loadData(NOTIF_KEY, []);
let hasUnread = notifications.length > 0;
let selectedReportId = null;

function saveUser() {
  localStorage.setItem(AUTH_KEY, JSON.stringify(currentUser));
}

function saveReports() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
}

function saveNotifications() {
  localStorage.setItem(NOTIF_KEY, JSON.stringify(notifications));
}

function escapeText(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&#39;")
    .replaceAll("'", "&#39;");
}

function getInitials(fullName) {
  const parts = String(fullName || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "FX";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function renderAuthProfile() {
  const profileBtn = getById("authBtn");
  const avatarEl = getById("userAvatar");
  const nameEl = getById("userName");
  const roleEl = getById("userRole");
  const actionEl = getById("authActionLabel");

  if (!profileBtn || !avatarEl || !nameEl || !roleEl) return;

  const isAuthority = currentUser.role === "BUBT Authority";
  avatarEl.textContent = getInitials(currentUser.name);
  nameEl.textContent = currentUser.name;
  roleEl.textContent = isAuthority
    ? `BUBT Authority${currentUser.idOrTitle ? ` • ${currentUser.idOrTitle}` : ""}`
    : `Student account${currentUser.idOrTitle ? ` • ${currentUser.idOrTitle}` : ""}`;

  profileBtn.classList.toggle("authority", isAuthority);
  if (actionEl) {
    actionEl.textContent = "Switch";
    actionEl.className = "auth-tag";
  }
}

function updateLoginPlaceholders() {
  const role = getById("loginRole").value;
  const nameInput = getById("loginName");
  const idInput = getById("loginId");
  const deptInput = getById("loginDeptOrIntake");

  if (role === "BUBT Authority") {
    nameInput.placeholder = "e.g. Prof. Md. Hasan or Campus Proctor";
    idInput.placeholder = "e.g. Proctor / Registrar / Dept. Head";
    deptInput.placeholder = "e.g. Campus Administration / CSE";
  } else {
    nameInput.placeholder = "e.g. Rihan Al Zahin";
    idInput.placeholder = "e.g. CSE Intake 55";
    deptInput.placeholder = "e.g. BUBT CSE Intake 55";
  }
}

function openLoginModal() {
  getById("loginRole").value = currentUser.role;
  getById("loginName").value = currentUser.name;
  getById("loginId").value = currentUser.idOrTitle || "";
  getById("loginDeptOrIntake").value = currentUser.deptOrIntake || "";
  updateLoginPlaceholders();
  getById("loginBackdrop").classList.remove("hidden");
  getById("loginName").focus();
}

function closeLoginModal() {
  getById("loginBackdrop").classList.add("hidden");
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const role = getById("loginRole").value;
  const name = getById("loginName").value.trim();
  const idOrTitle = getById("loginId").value.trim();
  const deptOrIntake = getById("loginDeptOrIntake").value.trim();

  if (!name) {
    showToast("Please enter a name to log in.", true);
    return;
  }

  currentUser = { role, name, idOrTitle, deptOrIntake };
  saveUser();
  renderAuthProfile();
  closeLoginModal();
  addNotification("Account switched", `Logged in as ${name} (${role}).`);
  showToast(`Signed in as ${name} (${role})`);
}

function handleLogout() {
  currentUser = {
    role: "Student",
    name: "Guest User",
    idOrTitle: "Not signed in",
    deptOrIntake: ""
  };
  saveUser();
  renderAuthProfile();
  closeLoginModal();
  showToast("Signed out to Guest User");
}

function findDepartmentByCategory(categoryName) {
  for (let i = 0; i < departments.length; i++) {
    if (departments[i].categories.includes(categoryName)) {
      return departments[i];
    }
  }
  return departments[departments.length - 1];
}

function makeStatusBadge(status) {
  const cssClass = status.replaceAll(" ", "-");
  return `<span class="status-tag ${cssClass}">${escapeText(status)}</span>`;
}

function makePriorityBadge(priority) {
  return `<span class="priority-tag ${escapeText(priority)}">${escapeText(priority)}</span>`;
}

function formatShortDate(timestamp) {
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric"
  });
}

function formatTimeAgo(timestamp) {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 60) {
    return `${minutes}m ago`;
  }
  const hours = Math.floor(minutes / 60);
  if (hours < 24) {
    return `${hours}h ago`;
  }
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getResolvedCount() {
  let count = 0;
  for (let i = 0; i < reports.length; i++) {
    if (reports[i].status === "Resolved" || reports[i].status === "Closed") {
      count++;
    }
  }
  return count;
}

function getResolutionRate() {
  if (reports.length === 0) {
    return 0;
  }
  return Math.round((getResolvedCount() / reports.length) * 100);
}

function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = isError ? "toast error" : "toast";
  toast.textContent = (isError ? "⚠ " : "✓ ") + message;
  getById("toastRegion").append(toast);

  setTimeout(() => {
    toast.remove();
  }, 3200);
}

function addNotification(title, message) {
  notifications.unshift({
    id: "N" + Date.now(),
    title: title,
    message: message,
    time: Date.now()
  });
  notifications = notifications.slice(0, 20);
  hasUnread = true;
  saveNotifications();
  renderNotifications();
}

function switchView(viewName) {
  const views = document.querySelectorAll(".view");
  for (let i = 0; i < views.length; i++) {
    views[i].classList.toggle("active", views[i].id === "view-" + viewName);
  }

  const navButtons = document.querySelectorAll(".nav");
  for (let i = 0; i < navButtons.length; i++) {
    navButtons[i].classList.toggle("active", navButtons[i].dataset.view === viewName);
  }

  const pageTitles = {
    dashboard: "Campus overview",
    complaints: "All complaints",
    report: "Report an issue",
    analytics: "Campus analytics",
    departments: "Departments & routing"
  };

  getById("pageTitle").textContent = pageTitles[viewName] || "Campus overview";
  getById("crumb").textContent = (viewName === "dashboard" ? "OVERVIEW" : viewName).toUpperCase();
  getById("sidebar").classList.remove("open");

  if (viewName === "complaints") renderComplaints();
  if (viewName === "analytics") renderAnalytics();
  if (viewName === "departments") renderDepartments();

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function formatIssueCell(report) {
  const icon = categoryIcons[report.category] || "📌";
  const anonText = report.anonymous ? " • Anonymous" : "";
  return `
    <div class="issue">
      <span class="issue-icon">${icon}</span>
      <div>
        <b>${escapeText(report.title)}</b>
        <small>${escapeText(report.id)}${anonText}</small>
      </div>
    </div>
  `;
}

function renderDashboard() {
  const total = reports.length;
  let awaiting = 0;
  let inProgress = 0;

  for (let i = 0; i < reports.length; i++) {
    const status = reports[i].status;
    if (status === "Pending" || status === "Assigned") {
      awaiting++;
    } else if (status === "In Progress") {
      inProgress++;
    }
  }

  const resolvedCount = getResolvedCount();
  const rate = getResolutionRate();

  getById("total").textContent = total;
  getById("pending").textContent = awaiting;
  getById("progress").textContent = inProgress;
  getById("resolved").textContent = resolvedCount;
  getById("rateFoot").textContent = `${rate}% resolution rate`;
  getById("navCount").textContent = total;
  getById("rate").textContent = `${rate}%`;

  const statusOrder = ["Resolved", "In Progress", "Pending", "Assigned", "Closed"];
  const statusColors = {
    "Resolved": "#16a374",
    "In Progress": "#2f80ed",
    "Pending": "#e39626",
    "Assigned": "#6c5ce7",
    "Closed": "#9aa4b8"
  };

  let currentPercent = 0;
  const gradientParts = [];
  let legendHtml = "";

  for (let i = 0; i < statusOrder.length; i++) {
    const status = statusOrder[i];
    let count = 0;
    for (let j = 0; j < reports.length; j++) {
      if (reports[j].status === status) count++;
    }

    if (count > 0) {
      const start = currentPercent;
      currentPercent += (count / Math.max(total, 1)) * 100;
      gradientParts.push(`${statusColors[status]} ${start}% ${currentPercent}%`);
      legendHtml += `
        <div class="legend-row">
          <i class="dot" style="background:${statusColors[status]}"></i>
          <span>${status}</span>
          <strong>${count}</strong>
        </div>
      `;
    }
  }

  getById("donut").style.background = gradientParts.length
    ? `conic-gradient(${gradientParts.join(", ")})`
    : "#e9edf5 0 100%";
  getById("legend").innerHTML = legendHtml || "No reports yet";
  getById("chartFoot").textContent = `${resolvedCount} of ${total} reports resolved or closed.`;

  const urgentList = reports
    .filter(r => (r.priority === "Critical" || r.priority === "High") && r.status !== "Resolved" && r.status !== "Closed")
    .sort((a, b) => a.createdAt - b.createdAt)
    .slice(0, 4);

  if (urgentList.length === 0) {
    getById("priorityList").innerHTML = `<p class="muted">No urgent reports. Nice work!</p>`;
  } else {
    getById("priorityList").innerHTML = urgentList.map(r => `
      <div class="priority-item">
        <span class="priority-symbol">${r.priority === "Critical" ? "!" : "▲"}</span>
        <div class="priority-info">
          <b>${escapeText(r.title)}</b>
          <small>${escapeText(r.id)} • ${escapeText(r.location)}</small>
        </div>
        <div class="priority-side">
          ${makePriorityBadge(r.priority)}
          <small>${formatTimeAgo(r.createdAt)}</small>
        </div>
      </div>
    `).join("");
  }

  const recent = [...reports].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);
  getById("recentRows").innerHTML = recent.map(r => `
    <tr>
      <td>${formatIssueCell(r)}</td>
      <td>${escapeText(r.location)}</td>
      <td>${escapeText(r.department)}</td>
      <td>${makePriorityBadge(r.priority)}</td>
      <td>${makeStatusBadge(r.status)}</td>
      <td><button class="table-action" data-detail="${escapeText(r.id)}">View</button></td>
    </tr>
  `).join("");
}

function getFilteredReports() {
  const searchText = getById("search").value.trim().toLowerCase();
  const statusFilter = getById("filterStatus").value;
  const categoryFilter = getById("filterCategory").value;
  const priorityFilter = getById("filterPriority").value;

  return [...reports]
    .filter(r => {
      const matchesSearch =
        !searchText ||
        r.id.toLowerCase().includes(searchText) ||
        r.title.toLowerCase().includes(searchText) ||
        r.location.toLowerCase().includes(searchText) ||
        r.department.toLowerCase().includes(searchText);

      const matchesStatus = !statusFilter || r.status === statusFilter;
      const matchesCategory = !categoryFilter || r.category === categoryFilter;
      const matchesPriority = !priorityFilter || r.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

function renderComplaints() {
  const list = getFilteredReports();
  getById("resultCount").textContent = `${list.length} report${list.length === 1 ? "" : "s"}`;

  getById("complaintRows").innerHTML = list.map(r => `
    <tr>
      <td>${formatIssueCell(r)}</td>
      <td><b>${escapeText(r.category)}</b><br><small>${escapeText(r.location)}</small></td>
      <td>${escapeText(r.department)}</td>
      <td>${makePriorityBadge(r.priority)}</td>
      <td>${makeStatusBadge(r.status)}</td>
      <td>${formatShortDate(r.createdAt)}</td>
      <td><button class="table-action" data-detail="${escapeText(r.id)}">Manage</button></td>
    </tr>
  `).join("");

  getById("empty").classList.toggle("hidden", list.length !== 0);
}

function renderBarChart(containerId, countsObj) {
  const entries = Object.entries(countsObj).sort((a, b) => b[1] - a[1]);
  if (entries.length === 0) {
    getById(containerId).innerHTML = "<p>No data to display yet.</p>";
    return;
  }

  let maxVal = 1;
  for (let i = 0; i < entries.length; i++) {
    if (entries[i][1] > maxVal) maxVal = entries[i][1];
  }

  getById(containerId).innerHTML = entries.map(([label, count]) => {
    const shortLabel = label.length > 18 ? label.slice(0, 17) + "…" : label;
    const widthPercent = (count / maxVal) * 100;
    return `
      <div class="bar-row">
        <span title="${escapeText(label)}">${escapeText(shortLabel)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${widthPercent}%"></div></div>
        <span class="bar-value">${count}</span>
      </div>
    `;
  }).join("");
}

function renderAnalytics() {
  let openCount = 0;
  let urgentOpenCount = 0;
  const uniqueDepts = new Set();
  const categoryCounts = {};
  const departmentCounts = {};

  for (let i = 0; i < reports.length; i++) {
    const r = reports[i];
    const isClosed = r.status === "Resolved" || r.status === "Closed";
    if (!isClosed) {
      openCount++;
      if (r.priority === "Critical" || r.priority === "High") {
        urgentOpenCount++;
      }
    }
    uniqueDepts.add(r.department);
    categoryCounts[r.category] = (categoryCounts[r.category] || 0) + 1;
    departmentCounts[r.department] = (departmentCounts[r.department] || 0) + 1;
  }

  getById("aRate").textContent = getResolutionRate() + "%";
  getById("aOpen").textContent = openCount;
  getById("aUrgent").textContent = urgentOpenCount;
  getById("aDepartments").textContent = uniqueDepts.size;

  renderBarChart("categoryBars", categoryCounts);
  renderBarChart("departmentBars", departmentCounts);
}

function renderDepartments() {
  getById("departmentCards").innerHTML = departments.map(dept => {
    let deptReportCount = 0;
    for (let i = 0; i < reports.length; i++) {
      if (reports[i].department === dept.name) deptReportCount++;
    }

    return `
      <article class="dept-card">
        <div class="dept-icon">${dept.icon}</div>
        <h3>${escapeText(dept.name)}</h3>
        <p>${escapeText(dept.description)}</p>
        <div class="dept-meta"><span>Mapped categories</span><b>${dept.categories.length}</b></div>
        <div class="dept-meta"><span>Current reports</span><b>${deptReportCount}</b></div>
        <div class="dept-meta"><span>Contact</span><b>${escapeText(dept.contact)}</b></div>
      </article>
    `;
  }).join("");
}

function renderNotifications() {
  getById("notifDot").classList.toggle("hidden", !hasUnread || notifications.length === 0);

  if (notifications.length === 0) {
    getById("notifList").innerHTML = `<div class="notif-empty">You're all caught up. New updates will appear here.</div>`;
    return;
  }

  getById("notifList").innerHTML = notifications.slice(0, 8).map(n => `
    <div class="notif-item">
      <span>•</span>
      <div>
        <strong>${escapeText(n.title)}</strong>
        <p>${escapeText(n.message)} • ${formatTimeAgo(n.time)}</p>
      </div>
    </div>
  `).join("");
}

function renderAll() {
  renderAuthProfile();
  renderDashboard();
  renderComplaints();
  renderAnalytics();
  renderDepartments();
  renderNotifications();
}

function openDetailsModal(reportId) {
  const report = reports.find(r => r.id === reportId);
  if (!report) return;

  selectedReportId = reportId;
  getById("modalTitle").textContent = report.title;

  const statuses = ["Pending", "Assigned", "In Progress", "Resolved", "Closed"];
  const statusOptions = statuses.map(s =>
    `<option value="${s}" ${s === report.status ? "selected" : ""}>${s}</option>`
  ).join("");

  getById("modalContent").innerHTML = `
    <div class="detail-grid">
      <div class="detail-field"><small>REPORT ID</small><b>${escapeText(report.id)}</b></div>
      <div class="detail-field"><small>CURRENT STATUS</small>${makeStatusBadge(report.status)}</div>
      <div class="detail-field"><small>CATEGORY</small><b>${escapeText(report.category)}</b></div>
      <div class="detail-field"><small>PRIORITY</small>${makePriorityBadge(report.priority)}</div>
      <div class="detail-field"><small>LOCATION</small><b>${escapeText(report.location)}</b></div>
      <div class="detail-field"><small>ASSIGNED DEPARTMENT</small><b>${escapeText(report.department)}</b></div>
      <div class="detail-field"><small>REPORTED BY</small><b>${report.anonymous ? "Anonymous reporter" : escapeText(report.reporter || currentUser.name || "Student")}</b></div>
      <div class="detail-field"><small>LAST UPDATED</small><b>${formatTimeAgo(report.updatedAt)}</b></div>
    </div>
    <small>DESCRIPTION</small>
    <p class="detail-desc">${escapeText(report.description)}</p>
    <div class="modal-bottom">
      <label>Update status
        <select id="newStatus">${statusOptions}</select>
      </label>
      <button class="primary" id="saveStatus">Save status</button>
    </div>
  `;

  getById("modalBackdrop").classList.remove("hidden");
  getById("saveStatus").addEventListener("click", handleSaveStatus);
}

function handleSaveStatus() {
  const report = reports.find(r => r.id === selectedReportId);
  if (!report) return;

  const nextStatus = getById("newStatus").value;
  const oldStatus = report.status;

  if (nextStatus !== oldStatus) {
    report.status = nextStatus;
    report.updatedAt = Date.now();
    saveReports();
    addNotification("Complaint status updated", `${report.id} changed from ${oldStatus} to ${nextStatus}.`);
    renderAll();
    showToast(`${report.id} status updated to ${nextStatus}`);
  }

  getById("modalBackdrop").classList.add("hidden");
}

function updateRoutingPreview() {
  const chosenCategory = getById("category").value;
  if (!chosenCategory) {
    getById("routeDept").textContent = "Select category";
    getById("routeContact").textContent = "Department contact appears here";
    return;
  }

  const dept = findDepartmentByCategory(chosenCategory);
  getById("routeDept").textContent = dept.name;
  getById("routeContact").textContent = dept.contact;
}

async function handleReportSubmit(event) {
  event.preventDefault();

  const title = getById("title").value.trim();
  const categoryName = getById("category").value;
  const priority = getById("priority").value;
  const location = getById("location").value.trim();
  const description = getById("description").value.trim();
  const anonymous = getById("anonymous").checked;

  if (description.length < 10) {
    showToast("Please add at least 10 characters to the description.", true);
    return;
  }

  const catRes = await fetch("/api/categories");
  const catList = await catRes.json();
  const matchedCat = catList.find(c => c.category_name === categoryName);

  if (!matchedCat) {
    showToast("Category not found in database.", true);
    return;
  }

  const response = await fetch("/api/complaints", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      title: title,
      category_id: matchedCat.category_id,
      location: location,
      description: description,
      priority: priority,
      is_anonymous: anonymous
    })
  });

  const result = await response.json();
  if (!response.ok) {
    showToast(result.error || "Failed to save to database.", true);
    return;
  }

  const dept = findDepartmentByCategory(categoryName);
  reports.unshift({
    id: result.report_code,
    title: title,
    category: categoryName,
    priority: priority,
    location: location,
    description: description,
    anonymous: anonymous,
    reporter: anonymous ? "" : currentUser.name,
    department: dept.name,
    status: result.status || "Assigned",
    createdAt: Date.now(),
    updatedAt: Date.now()
  });

  saveReports();
  addNotification("Report submitted successfully", `${result.report_code} was saved to MySQL.`);
  getById("reportForm").reset();
  getById("charCount").textContent = "0 / 1200";
  updateRoutingPreview();
  renderAll();
  switchView("complaints");
  showToast(`${result.report_code} saved to database`);
}

function resetFilters() {
  getById("search").value = "";
  getById("filterStatus").value = "";
  getById("filterCategory").value = "";
  getById("filterPriority").value = "";
  renderComplaints();
}

function exportReportsCsv() {
  const headers = ["ID", "Title", "Category", "Location", "Priority", "Status", "Department", "Anonymous", "Created At", "Description"];
  const rows = [headers];

  for (let i = 0; i < reports.length; i++) {
    const r = reports[i];
    rows.push([
      r.id,
      r.title,
      r.category,
      r.location,
      r.priority,
      r.status,
      r.department,
      r.anonymous ? "Yes" : "No",
      new Date(r.createdAt).toISOString(),
      r.description
    ]);
  }

  const csvContent = rows
    .map(row => row.map(cell => `"${String(cell ?? "").replaceAll('"', '""')}"`).join(","))
    .join("\r\n");

  const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "fixora-reports.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("CSV report exported");
}

document.querySelectorAll("[data-view]").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.view));
});

document.querySelectorAll("[data-go]").forEach(btn => {
  btn.addEventListener("click", () => switchView(btn.dataset.go));
});

getById("menuBtn").addEventListener("click", () => {
  getById("sidebar").classList.toggle("open");
});

getById("reportForm").addEventListener("submit", handleReportSubmit);
getById("category").addEventListener("change", updateRoutingPreview);

getById("description").addEventListener("input", event => {
  getById("charCount").textContent = `${event.target.value.length} / 1200`;
});

getById("search").addEventListener("input", renderComplaints);
getById("filterStatus").addEventListener("change", renderComplaints);
getById("filterCategory").addEventListener("change", renderComplaints);
getById("filterPriority").addEventListener("change", renderComplaints);
getById("resetFilters").addEventListener("click", resetFilters);
getById("emptyReset").addEventListener("click", resetFilters);

getById("cancel").addEventListener("click", () => {
  getById("reportForm").reset();
  getById("charCount").textContent = "0 / 1200";
  updateRoutingPreview();
  switchView("dashboard");
});

document.body.addEventListener("click", event => {
  const detailBtn = event.target.closest("[data-detail]");
  if (detailBtn) {
    openDetailsModal(detailBtn.dataset.detail);
  }
});

getById("closeModal").addEventListener("click", () => {
  getById("modalBackdrop").classList.add("hidden");
});

getById("modalBackdrop").addEventListener("click", event => {
  if (event.target.id === "modalBackdrop") {
    event.currentTarget.classList.add("hidden");
  }
});

getById("authBtn").addEventListener("click", openLoginModal);
getById("closeLoginModal").addEventListener("click", closeLoginModal);
getById("loginRole").addEventListener("change", updateLoginPlaceholders);
getById("loginForm").addEventListener("submit", handleLoginSubmit);
getById("logoutBtn").addEventListener("click", handleLogout);

getById("loginBackdrop").addEventListener("click", event => {
  if (event.target.id === "loginBackdrop") {
    closeLoginModal();
  }
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    getById("modalBackdrop").classList.add("hidden");
    getById("loginBackdrop").classList.add("hidden");
    getById("notifications").classList.add("hidden");
  }
});

getById("notifBtn").addEventListener("click", event => {
  event.stopPropagation();
  getById("notifications").classList.toggle("hidden");
});

getById("notifications").addEventListener("click", event => {
  event.stopPropagation();
});

document.addEventListener("click", () => {
  getById("notifications").classList.add("hidden");
});

getById("markRead").addEventListener("click", () => {
  hasUnread = false;
  renderNotifications();
  showToast("Notifications marked as read");
});

getById("export").addEventListener("click", exportReportsCsv);

getById("today").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric"
}).toUpperCase();

renderAll();