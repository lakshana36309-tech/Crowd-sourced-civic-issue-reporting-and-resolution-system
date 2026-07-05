/* ============================================================
   CivicConnect — Shared JavaScript
   Crowd Sourced Civic Issue Reporting and Resolution System
   Complaint data lives in Supabase (Postgres), reached through the
   /api/complaints serverless endpoints. Login is still a demo-only
   role selection stored in the browser (see project brief).
   ============================================================ */

/* ---------- Storage Keys ---------- */
const STORAGE_KEYS = {
  USER: 'cr_currentUser'
};

/* ---------- Small DOM helper ---------- */
function $(selector, scope) { return (scope || document).querySelector(selector); }
function $all(selector, scope) { return Array.from((scope || document).querySelectorAll(selector)); }

/* ============================================================
   1. COMPLAINT DATA FUNCTIONS — talk to the backend API
   ============================================================ */

const API_BASE = '/api';

async function apiGetComplaints() {
  const res = await fetch(API_BASE + '/complaints');
  if (!res.ok) throw new Error('Failed to load complaints');
  return res.json();
}

async function apiCreateComplaint(complaintData) {
  const res = await fetch(API_BASE + '/complaints', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(complaintData)
  });
  if (!res.ok) throw new Error('Failed to submit complaint');
  return res.json();
}

async function apiUpdateComplaintStatus(id, status) {
  const res = await fetch(API_BASE + '/complaints/' + encodeURIComponent(id), {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update status');
  return res.json();
}

async function apiDeleteComplaint(id) {
  const res = await fetch(API_BASE + '/complaints/' + encodeURIComponent(id), { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete complaint');
}

/* ============================================================
   2. SESSION / AUTH HELPERS (demo only — no real security)
   ============================================================ */

function setCurrentUser(name, role) {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ name, role }));
}

function getCurrentUser() {
  const raw = localStorage.getItem(STORAGE_KEYS.USER);
  return raw ? JSON.parse(raw) : null;
}

function logout() {
  localStorage.removeItem(STORAGE_KEYS.USER);
  window.location.href = 'login.html';
}

// Redirect to login if no user, or if the wrong role opened this page
function requireRole(role) {
  const user = getCurrentUser();
  if (!user || user.role !== role) {
    window.location.href = 'login.html';
    return null;
  }
  return user;
}

/* ============================================================
   3. UI HELPERS — Toast, Badges, Formatting
   ============================================================ */

function showNotification(message, type) {
  type = type || 'success';
  let container = $('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  const icons = { success: '✓', error: '✕', info: 'ℹ' };
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  toast.innerHTML = '<span>' + (icons[type] || '✓') + '</span><span>' + message + '</span>';
  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.add('fade-out');
    setTimeout(() => toast.remove(), 300);
  }, 3200);
}

function statusBadgeClass(status) {
  if (status === 'Pending') return 'badge-pending';
  if (status === 'In Progress') return 'badge-progress';
  if (status === 'Resolved') return 'badge-resolved';
  return '';
}

function categoryIcon(category) {
  const icons = {
    'Road Damage': '🛣️', 'Garbage': '🗑️', 'Water Leakage': '💧',
    'Street Light': '💡', 'Drainage Issue': '🕳️', 'Traffic Signal': '🚦',
    'Public Toilet': '🚻', 'Others': '📋'
  };
  return icons[category] || '📋';
}

function formatDate(isoDate) {
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str == null ? '' : str;
  return div.innerHTML;
}

/* ============================================================
   4. NAVIGATION TOGGLES (hamburger / sidebar)
   ============================================================ */

function setupNavToggle() {
  const hamburger = $('.hamburger');
  const navLinks = $('.nav-links');
  if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => navLinks.classList.toggle('mobile-open'));
  }
  const sidebarToggle = $('.sidebar-toggle');
  const sidebar = $('.sidebar');
  if (sidebarToggle && sidebar) {
    sidebarToggle.addEventListener('click', () => sidebar.classList.toggle('mobile-open'));
  }
}

function hidePageLoader() {
  const loader = $('.page-loader');
  if (loader) setTimeout(() => loader.classList.add('hide'), 250);
}

/* ============================================================
   5. PAGE: LOGIN
   ============================================================ */

function initLoginPage() {
  const tabs = $all('.role-tab');
  const citizenForm = $('#citizenLoginForm');
  const adminForm = $('#adminLoginForm');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const role = tab.dataset.role;
      citizenForm.style.display = role === 'citizen' ? 'block' : 'none';
      adminForm.style.display = role === 'admin' ? 'block' : 'none';
    });
  });

  citizenForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#citizenName', citizenForm).value.trim() || 'Citizen';
    setCurrentUser(name, 'citizen');
    showNotification('Welcome, ' + name + '!', 'success');
    setTimeout(() => window.location.href = 'citizen-dashboard.html', 500);
  });

  adminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#adminName', adminForm).value.trim() || 'Admin';
    setCurrentUser(name, 'admin');
    showNotification('Welcome back, ' + name + '!', 'success');
    setTimeout(() => window.location.href = 'admin-dashboard.html', 500);
  });
}

/* ============================================================
   6. PAGE: CITIZEN DASHBOARD
   ============================================================ */

async function initCitizenDashboard() {
  const user = requireRole('citizen');
  if (!user) return;

  $('#userGreeting') && ($('#userGreeting').textContent = user.name);
  $('#welcomeName') && ($('#welcomeName').textContent = user.name);

  let complaints;
  try {
    complaints = await apiGetComplaints();
  } catch (err) {
    showNotification('Could not load complaints.', 'error');
    return;
  }

  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const progress = complaints.filter(c => c.status === 'In Progress').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;

  setText('#statTotal', total);
  setText('#statPending', pending);
  setText('#statProgress', progress);
  setText('#statResolved', resolved);

  renderRecentComplaints(complaints.slice(0, 3));
}

function setText(selector, value) {
  const el = $(selector);
  if (el) el.textContent = value;
}

function renderRecentComplaints(complaints) {
  const wrap = $('#recentComplaints');
  if (!wrap) return;

  if (complaints.length === 0) {
    wrap.innerHTML = emptyStateHTML('No complaints yet', 'Report your first civic issue to see it here.');
    return;
  }

  wrap.innerHTML = complaints.map(buildComplaintCard).join('');
}

/* ============================================================
   7. PAGE: REPORT ISSUE
   ============================================================ */

function initReportIssue() {
  const user = requireRole('citizen');
  if (!user) return;
  setText('#userGreeting', user.name);

  const nameInput = $('#citizenNameInput');
  if (nameInput) nameInput.value = user.name;

  const uploadBox = $('#uploadBox');
  const fileInput = $('#imageInput');
  const preview = $('#imagePreview');
  const uploadText = $('#uploadText');
  let imageDataUrl = '';

  if (uploadBox && fileInput) {
    uploadBox.addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;

      if (!file.type.startsWith('image/')) {
        showNotification('Please select a valid image file.', 'error');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        imageDataUrl = e.target.result;
        preview.src = imageDataUrl;
        preview.style.display = 'block';
        uploadText.style.display = 'none';
        uploadBox.classList.add('has-image');
      };
      reader.readAsDataURL(file);
    });
  }

  const form = $('#reportForm');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const citizenName = $('#citizenNameInput').value.trim();
    const category = $('#categorySelect').value;
    const location = $('#locationInput').value.trim();
    const description = $('#descriptionInput').value.trim();

    if (!citizenName || !category || !location || !description) {
      showNotification('Please fill in all required fields.', 'error');
      return;
    }

    const submitBtn = $('#submitBtn');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span class="spinner" style="width:16px;height:16px;border-width:2px;margin:0;"></span> Submitting...';

    try {
      const newComplaint = await apiCreateComplaint({ citizenName, category, location, description, image: imageDataUrl });
      showSuccessModal(newComplaint.id);
      form.reset();
      if (preview) { preview.style.display = 'none'; }
      if (uploadText) { uploadText.style.display = 'block'; }
      if (uploadBox) uploadBox.classList.remove('has-image');
      imageDataUrl = '';
    } catch (err) {
      showNotification('Could not submit complaint. Please try again.', 'error');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Submit Complaint';
    }
  });
}

function showSuccessModal(complaintId) {
  const modal = $('#successModal');
  if (!modal) { showNotification('Complaint submitted: ' + complaintId, 'success'); return; }
  $('#successComplaintId').textContent = complaintId;
  modal.classList.add('show');
}

/* ============================================================
   8. PAGE: MY COMPLAINTS (Citizen)
   ============================================================ */

let currentComplaintsCache = [];

async function initMyComplaints() {
  const user = requireRole('citizen');
  if (!user) return;
  setText('#userGreeting', user.name);

  await renderCitizenComplaints();

  const searchInput = $('#searchInput');
  const statusFilter = $('#statusFilter');
  const categoryFilter = $('#categoryFilter');

  [searchInput, statusFilter, categoryFilter].forEach(el => {
    if (el) el.addEventListener('input', applyCitizenFilters);
    if (el) el.addEventListener('change', applyCitizenFilters);
  });

  setupViewModal();
}

async function renderCitizenComplaints() {
  try {
    currentComplaintsCache = await apiGetComplaints();
  } catch (err) {
    currentComplaintsCache = [];
    showNotification('Could not load complaints.', 'error');
  }
  paintComplaintsGrid(currentComplaintsCache, '#complaintsGrid');
}

function applyCitizenFilters() {
  const query = ($('#searchInput').value || '').trim().toLowerCase();
  const status = $('#statusFilter').value;
  const category = $('#categoryFilter').value;

  const filtered = currentComplaintsCache.filter(c => {
    const matchesQuery = !query || c.id.toLowerCase().includes(query) || c.category.toLowerCase().includes(query);
    const matchesStatus = !status || c.status === status;
    const matchesCategory = !category || c.category === category;
    return matchesQuery && matchesStatus && matchesCategory;
  });

  paintComplaintsGrid(filtered, '#complaintsGrid');
}

function paintComplaintsGrid(complaints, gridSelector) {
  const wrap = $(gridSelector);
  if (!wrap) return;

  if (complaints.length === 0) {
    wrap.innerHTML = emptyStateHTML('No complaints found', 'Try adjusting your search or filters.');
    return;
  }
  wrap.innerHTML = complaints.map(buildComplaintCard).join('');
}

function buildComplaintCard(c) {
  const imgHtml = c.image
    ? '<img src="' + c.image + '" alt="' + escapeHtml(c.category) + '">'
    : categoryIcon(c.category);

  return (
    '<div class="complaint-card">' +
      '<div class="complaint-card-img">' + imgHtml + '</div>' +
      '<div class="complaint-card-body">' +
        '<div class="complaint-card-top">' +
          '<div><div class="complaint-id">' + c.id + '</div>' +
          '<h4>' + escapeHtml(c.category) + '</h4></div>' +
          '<span class="badge ' + statusBadgeClass(c.status) + '">' + c.status + '</span>' +
        '</div>' +
        '<div class="complaint-meta">' +
          '<span>📍 ' + escapeHtml(c.location) + '</span>' +
          '<span>📅 ' + formatDate(c.date) + '</span>' +
        '</div>' +
        '<p class="complaint-desc">' + escapeHtml(truncate(c.description, 90)) + '</p>' +
      '</div>' +
      '<div class="complaint-card-footer">' +
        '<span class="text-muted" style="font-size:12px;">' + escapeHtml(c.citizenName) + '</span>' +
        '<button class="btn btn-outline btn-sm view-complaint-btn" data-id="' + c.id + '">View Details</button>' +
      '</div>' +
    '</div>'
  );
}

function truncate(str, len) {
  if (!str) return '';
  return str.length > len ? str.slice(0, len) + '...' : str;
}

function emptyStateHTML(title, subtitle) {
  return (
    '<div class="empty-state" style="grid-column:1/-1;">' +
      '<div class="icon">🗂️</div>' +
      '<h3>' + title + '</h3>' +
      '<p>' + subtitle + '</p>' +
    '</div>'
  );
}

function setupViewModal() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.view-complaint-btn');
    if (!btn) return;
    const complaint = currentComplaintsCache.find(c => c.id === btn.dataset.id);
    if (complaint) openViewModal(complaint);
  });

  const modal = $('#viewModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('.modal-close')) modal.classList.remove('show');
    });
  }
}

function openViewModal(c) {
  const modal = $('#viewModal');
  if (!modal) return;

  $('#viewModalTitle').textContent = c.id + ' — ' + c.category;
  $('#viewCitizenName').textContent = c.citizenName;
  $('#viewCategory').textContent = c.category;
  $('#viewLocation').textContent = c.location;
  $('#viewDate').textContent = formatDate(c.date);
  $('#viewDescription').textContent = c.description;

  const statusBadge = $('#viewStatus');
  statusBadge.textContent = c.status;
  statusBadge.className = 'badge ' + statusBadgeClass(c.status);

  const imgEl = $('#viewImage');
  if (c.image) {
    imgEl.src = c.image;
    imgEl.style.display = 'block';
  } else {
    imgEl.style.display = 'none';
  }

  modal.classList.add('show');
}

/* ============================================================
   9. PAGE: ADMIN DASHBOARD
   ============================================================ */

let adminComplaintsCache = [];
let activeModalComplaintId = null;

async function initAdminDashboard() {
  const user = requireRole('admin');
  if (!user) return;

  setText('#adminGreeting', user.name);
  await renderAdminTable();

  const searchInput = $('#adminSearch');
  const statusFilter = $('#adminStatusFilter');
  const categoryFilter = $('#adminCategoryFilter');

  [searchInput, statusFilter, categoryFilter].forEach(el => {
    if (!el) return;
    el.addEventListener('input', applyAdminFilters);
    el.addEventListener('change', applyAdminFilters);
  });

  setupAdminTableActions();
  setupAdminModal();
}

function renderAdminStats(complaints) {
  setText('#adminTotal', complaints.length);
  setText('#adminPending', complaints.filter(c => c.status === 'Pending').length);
  setText('#adminProgress', complaints.filter(c => c.status === 'In Progress').length);
  setText('#adminResolved', complaints.filter(c => c.status === 'Resolved').length);
}

async function renderAdminTable() {
  try {
    adminComplaintsCache = await apiGetComplaints();
  } catch (err) {
    adminComplaintsCache = [];
    showNotification('Could not load complaints.', 'error');
  }
  renderAdminStats(adminComplaintsCache);
  paintAdminTable(adminComplaintsCache);
}

function applyAdminFilters() {
  const query = ($('#adminSearch').value || '').trim().toLowerCase();
  const status = $('#adminStatusFilter').value;
  const category = $('#adminCategoryFilter').value;

  const filtered = adminComplaintsCache.filter(c => {
    const matchesQuery = !query ||
      c.id.toLowerCase().includes(query) ||
      c.citizenName.toLowerCase().includes(query) ||
      c.location.toLowerCase().includes(query);
    const matchesStatus = !status || c.status === status;
    const matchesCategory = !category || c.category === category;
    return matchesQuery && matchesStatus && matchesCategory;
  });

  paintAdminTable(filtered);
}

function paintAdminTable(complaints) {
  const tbody = $('#adminTableBody');
  if (!tbody) return;

  if (complaints.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state"><div class="icon">🔍</div><h3>No complaints found</h3><p>Try a different search or filter.</p></div></td></tr>';
    return;
  }

  tbody.innerHTML = complaints.map(c => (
    '<tr>' +
      '<td><strong>' + c.id + '</strong></td>' +
      '<td>' + escapeHtml(c.citizenName) + '</td>' +
      '<td>' + categoryIcon(c.category) + ' ' + escapeHtml(c.category) + '</td>' +
      '<td>' + escapeHtml(c.location) + '</td>' +
      '<td>' + formatDate(c.date) + '</td>' +
      '<td><span class="badge ' + statusBadgeClass(c.status) + '">' + c.status + '</span></td>' +
      '<td><div class="table-actions">' +
        '<button class="btn btn-outline btn-sm admin-view-btn" data-id="' + c.id + '">View</button>' +
        '<button class="btn btn-primary btn-sm admin-update-btn" data-id="' + c.id + '">Update</button>' +
        '<button class="btn btn-danger btn-sm admin-delete-btn" data-id="' + c.id + '">Delete</button>' +
      '</div></td>' +
    '</tr>'
  )).join('');
}

function setupAdminTableActions() {
  document.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('.admin-view-btn');
    const updateBtn = e.target.closest('.admin-update-btn');
    const deleteBtn = e.target.closest('.admin-delete-btn');

    if (viewBtn) openAdminModal(viewBtn.dataset.id, false);
    if (updateBtn) openAdminModal(updateBtn.dataset.id, true);
    if (deleteBtn) handleDeleteComplaint(deleteBtn.dataset.id);
  });
}

async function handleDeleteComplaint(id) {
  const confirmed = window.confirm('Delete complaint ' + id + '? This action cannot be undone.');
  if (!confirmed) return;
  try {
    await apiDeleteComplaint(id);
    showNotification(id + ' deleted successfully.', 'success');
    await renderAdminTable();
  } catch (err) {
    showNotification('Could not delete complaint.', 'error');
  }
}

function openAdminModal(id, focusStatus) {
  const complaint = adminComplaintsCache.find(c => c.id === id);
  if (!complaint) return;
  activeModalComplaintId = id;

  const modal = $('#adminModal');
  $('#adminModalTitle').textContent = complaint.id + ' — ' + complaint.category;
  $('#adminModalCitizen').textContent = complaint.citizenName;
  $('#adminModalCategory').textContent = complaint.category;
  $('#adminModalLocation').textContent = complaint.location;
  $('#adminModalDate').textContent = formatDate(complaint.date);
  $('#adminModalDescription').textContent = complaint.description;
  $('#adminStatusSelect').value = complaint.status;

  const imgEl = $('#adminModalImage');
  if (complaint.image) {
    imgEl.src = complaint.image;
    imgEl.style.display = 'block';
  } else {
    imgEl.style.display = 'none';
  }

  modal.classList.add('show');
  if (focusStatus) $('#adminStatusSelect').focus();
}

function setupAdminModal() {
  const modal = $('#adminModal');
  if (!modal) return;

  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('.modal-close') || e.target.closest('.modal-cancel-btn')) {
      modal.classList.remove('show');
    }
  });

  const saveBtn = $('#adminSaveStatusBtn');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const newStatus = $('#adminStatusSelect').value;
      try {
        await apiUpdateComplaintStatus(activeModalComplaintId, newStatus);
        showNotification('Status updated to "' + newStatus + '" for ' + activeModalComplaintId, 'success');
        modal.classList.remove('show');
        await renderAdminTable();
      } catch (err) {
        showNotification('Could not update status.', 'error');
      }
    });
  }
}

/* ============================================================
   10. APP ROUTER — runs the right init function per page
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {
  setupNavToggle();

  const page = document.body.dataset.page;
  const routes = {
    login: initLoginPage,
    'citizen-dashboard': initCitizenDashboard,
    'report-issue': initReportIssue,
    'my-complaints': initMyComplaints,
    'admin-dashboard': initAdminDashboard
  };

  if (routes[page]) routes[page]();
  hidePageLoader();
});
