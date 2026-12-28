const rows = document.getElementById('studentRows');
const modal = document.getElementById('studentModal');
const form = document.getElementById('studentForm');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const formError = document.getElementById('formError');
let editingId = null;
let students = [];
let searchTimer;

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}
function initials(name) { return name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase(); }
function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message; toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}
async function loadDashboard() {
  const data = await api('/api/dashboard');
  document.getElementById('totalCount').textContent = data.total;
  document.getElementById('activeCount').textContent = data.active;
  document.getElementById('inactiveCount').textContent = data.inactive;
  document.getElementById('departmentCount').textContent = data.departments.length;
}
async function loadStudents() {
  const params = new URLSearchParams();
  if (searchInput.value.trim()) params.set('search', searchInput.value.trim());
  if (statusFilter.value) params.set('status', statusFilter.value);
  rows.innerHTML = '<tr><td colspan="6" class="loading">Loading student records...</td></tr>';
  try {
    students = await api(`/api/students?${params}`);
    renderStudents();
  } catch (error) {
    rows.innerHTML = `<tr><td colspan="6" class="empty">${escapeHtml(error.message)}</td></tr>`;
  }
}
function renderStudents() {
  document.getElementById('resultCount').textContent = `${students.length} student${students.length === 1 ? '' : 's'} found`;
  if (!students.length) {
    rows.innerHTML = '<tr><td colspan="6" class="empty">No students found. Add a student to get started.</td></tr>';
    return;
  }
  rows.innerHTML = students.map(student => `
    <tr>
      <td><div class="student-cell"><div class="student-avatar">${escapeHtml(initials(student.name))}</div><div><div class="student-name">${escapeHtml(student.name)}</div><div class="student-email">${escapeHtml(student.email)}</div></div></div></td>
      <td><span class="id-pill">${escapeHtml(student.student_id)}</span></td>
      <td>${escapeHtml(student.department)}</td><td>${escapeHtml(student.semester)}</td>
      <td><span class="status-pill ${escapeHtml(student.status)}">${escapeHtml(student.status)}</span></td>
      <td><button class="action-btn" title="Edit student" data-edit="${student.id}">✎</button><button class="action-btn" title="Delete student" data-delete="${student.id}">⌫</button></td>
    </tr>`).join('');
}
function openModal(student = null) {
  editingId = student ? student.id : null;
  form.reset(); formError.textContent = '';
  document.getElementById('modalTitle').textContent = student ? 'Edit student' : 'Add a student';
  document.getElementById('saveButton').textContent = student ? 'Update student' : 'Save student';
  if (student) Object.entries(student).forEach(([key, value]) => { if (form.elements[key]) form.elements[key].value = value; });
  modal.hidden = false;
  form.elements.student_id.focus();
}
function closeModal() { modal.hidden = true; editingId = null; }
document.getElementById('addStudent').addEventListener('click', () => openModal());
document.getElementById('addStudentTop').addEventListener('click', () => openModal());
document.getElementById('closeModal').addEventListener('click', closeModal);
document.getElementById('cancelModal').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && !modal.hidden) closeModal(); });
searchInput.addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadStudents, 250); });
statusFilter.addEventListener('change', loadStudents);

rows.addEventListener('click', async event => {
  const editButton = event.target.closest('[data-edit]');
  const deleteButton = event.target.closest('[data-delete]');
  if (editButton) {
    const student = students.find(item => item.id === Number(editButton.dataset.edit));
    if (student) openModal(student);
  }
  if (deleteButton) {
    const id = Number(deleteButton.dataset.delete);
    const student = students.find(item => item.id === id);
    if (!student || !confirm(`Delete ${student.name}? This cannot be undone.`)) return;
    try {
      await api(`/api/students/${id}`, { method: 'DELETE' });
      showToast('Student deleted successfully.');
      await refresh();
    } catch (error) { showToast(error.message); }
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault(); formError.textContent = '';
  const payload = Object.fromEntries(new FormData(form).entries());
  payload.semester = Number(payload.semester);
  const button = document.getElementById('saveButton');
  button.disabled = true; button.textContent = 'Saving...';
  try {
    await api(editingId ? `/api/students/${editingId}` : '/api/students', {
      method: editingId ? 'PUT' : 'POST', body: JSON.stringify(payload)
    });
    closeModal(); showToast(editingId ? 'Student updated.' : 'Student added.');
    await refresh();
  } catch (error) { formError.textContent = error.message; }
  finally { button.disabled = false; button.textContent = editingId ? 'Update student' : 'Save student'; }
});
async function refresh() {
  try { await Promise.all([loadDashboard(), loadStudents()]); }
  catch (error) { showToast(error.message); }
}
refresh();
