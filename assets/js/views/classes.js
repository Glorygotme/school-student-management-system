// -------------------------------------------------------------------------
// 8. VIEW 2: CLASS MANAGEMENT PAGE (Add, Rename, Delete Empty Class)
// -------------------------------------------------------------------------
function renderClassesPage(container) {
  container.innerHTML = `
    <div class="animate-view" style="display: flex; flex-direction: column; gap: 1.4rem;">
      <!-- Add New Class Bar -->
      <div class="card card-pad" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
        <div>
          <h3 style="font-size: 1.02rem; font-weight: 700; color: var(--slate-900);">School Classes</h3>
          <p style="font-size: 0.75rem; color: var(--slate-500);">Create new classes, rename existing classes, or view students per class.</p>
        </div>
        <form onsubmit="handleAddClass(event)" class="flex items-center gap-2" style="min-width: 270px;">
          <input type="text" id="new-class-input" placeholder="e.g. Class 7 or KG 2" required class="input" style="padding: 0.52rem 0.85rem; font-size: 0.82rem;" />
          <button type="submit" class="btn btn-primary shrink-0">Add Class</button>
        </form>
      </div>

      <!-- Class Cards Grid -->
      <div class="classes-grid">
        ${appState.classes.map((cls, idx) => {
          const count = studentManager.getByClass(cls).length;
          return `
            <div class="card card-pad" style="display: flex; flex-direction: column; justify-content: space-between; gap: 1.1rem;">
              <div>
                <div style="display: flex; align-items: center; justify-content: space-between;">
                  <span class="badge badge-blue">Basic School Level</span>
                  <div class="flex items-center gap-2">
                    <button onclick="promptRenameClass(${idx})" style="font-size: 11px; font-weight: 600; color: var(--slate-500);">Rename</button>
                    <button onclick="attemptDeleteClass(${idx})" style="font-size: 11px; font-weight: 600; color: var(--rose-600);">Delete</button>
                  </div>
                </div>
                <h4 style="font-size: 1.25rem; font-weight: 700; color: var(--slate-900); margin-top: 0.7rem;">${escapeHtml(cls)}</h4>
                <p style="font-size: 0.84rem; color: var(--slate-500); margin-top: 2px;">
                  <strong style="color: var(--slate-800);">${count}</strong> ${count === 1 ? 'Student' : 'Students'} Enrolled
                </p>
              </div>

              <button onclick="openClassRoster('${escapeHtml(cls)}')" class="btn btn-primary w-full">
                View Students
              </button>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function handleAddClass(e) {
  e.preventDefault();
  const input = document.getElementById('new-class-input');
  const name = input.value.trim();
  if (!name) return;
  if (appState.classes.some(c => c.toLowerCase() === name.toLowerCase())) {
    showToast(`"${name}" already exists.`, 'error');
    return;
  }
  appState.classes.push(name);
  persistToStorage();
  updateSidebarUI();
  renderCurrentView();
  showToast(`Class "${name}" added.`, 'success');
}

function promptRenameClass(idx) {
  const oldName = appState.classes[idx];
  const container = document.getElementById('main-content');
  const existingBanner = document.getElementById('inline-rename-bar');
  if (existingBanner) existingBanner.remove();

  const bar = document.createElement('div');
  bar.id = 'inline-rename-bar';
  bar.className = 'card card-pad animate-view';
  bar.style.cssText = 'margin-bottom: 1rem; border: 1px solid var(--brand-200); background: var(--brand-50); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem;';
  bar.innerHTML = `
    <div style="font-size: 0.84rem; font-weight: 600; color: var(--brand-900);">Rename <strong>${escapeHtml(oldName)}</strong>:</div>
    <form onsubmit="confirmRenameClass(event, ${idx})" class="flex items-center gap-2">
      <input type="text" id="rename-class-field" value="${escapeHtml(oldName)}" required class="input" style="padding: 0.45rem 0.75rem; font-size: 0.82rem;" />
      <button type="submit" class="btn btn-primary btn-sm">Save Name</button>
      <button type="button" onclick="this.closest('#inline-rename-bar').remove()" class="btn btn-secondary btn-sm">Cancel</button>
    </form>
  `;
  container.prepend(bar);
  document.getElementById('rename-class-field').focus();
}

function confirmRenameClass(e, idx) {
  e.preventDefault();
  const oldName = appState.classes[idx];
  const newName = document.getElementById('rename-class-field').value.trim();
  if (!newName || newName === oldName) return;
  if (appState.classes.some((c, i) => i !== idx && c.toLowerCase() === newName.toLowerCase())) {
    showToast(`Class name "${newName}" already exists.`, 'error');
    return;
  }
  appState.classes[idx] = newName;
  for (let i = 0; i < studentManager.size; i++) {
    if (studentManager.students[i].className === oldName) {
      studentManager.students[i].className = newName;
    }
  }
  persistToStorage();
  updateSidebarUI();
  renderCurrentView();
  showToast(`Renamed "${oldName}" to "${newName}".`, 'success');
}

function attemptDeleteClass(idx) {
  const cls = appState.classes[idx];
  const count = studentManager.getByClass(cls).length;
  if (count > 0) {
    showToast(`Cannot delete ${cls}: ${count} student(s) are still assigned to this class.`, 'error');
    return;
  }
  document.getElementById('confirm-title').textContent = `Delete ${cls}?`;
  document.getElementById('confirm-message').textContent = `This class has 0 enrolled students and will be removed permanently.`;
  const yesBtn = document.getElementById('confirm-yes-btn');
  yesBtn.onclick = () => {
    appState.classes.splice(idx, 1);
    persistToStorage();
    closeModal('confirm-delete-modal');
    updateSidebarUI();
    renderCurrentView();
    showToast(`${cls} deleted.`, 'success');
  };
  document.getElementById('confirm-delete-modal').classList.remove('hidden');
}

// -------------------------------------------------------------------------
// 9. VIEW 3: SINGLE CLASS STUDENTS ROSTER (With Interactive Print & Promote)
// -------------------------------------------------------------------------
function renderSingleClassPage(container, className) {
  const students = studentManager.getByClass(className);

  container.innerHTML = `
    <div class="animate-view" style="display: flex; flex-direction: column; gap: 1.25rem;">
      <div class="card card-pad" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
        <div>
          <span class="badge badge-blue">${students.length} ${students.length === 1 ? 'Student' : 'Students'}</span>
          <h2 style="font-size: 1.2rem; font-weight: 800; color: var(--slate-900); margin-top: 0.45rem; letter-spacing: 0.01em;">
            ${escapeHtml(className).toUpperCase()} STUDENTS
          </h2>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button onclick="openPrintRosterModal('${escapeHtml(className)}')" class="btn btn-secondary">
            <span class="icon-slot" data-icon="print"></span>
            <span>Print Roster</span>
          </button>
          <button onclick="openPromoteModal('${escapeHtml(className)}')" class="btn btn-emerald">
            <span class="icon-slot" data-icon="promote"></span>
            <span>Promote Class</span>
          </button>
          <button onclick="navigateTo('register')" class="btn btn-primary">
            <span class="icon-slot" data-icon="plus"></span>
            <span>Add to ${escapeHtml(className)}</span>
          </button>
        </div>
      </div>

      <div class="card overflow-hidden">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="width: 56px;">#</th>
                <th>Student Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Parent / Guardian Contact</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${students.length === 0 ? `
                <tr>
                  <td colspan="6" class="text-center" style="padding: 2.5rem; color: var(--slate-400);">
                    No students are currently registered in ${escapeHtml(className)}.
                  </td>
                </tr>
              ` : students.map((s, idx) => `
                <tr>
                  <td style="font-weight: 600; color: var(--slate-400);">${idx + 1}</td>
                  <td>
                    <div class="flex items-center gap-3">
                      ${renderAvatar(s)}
                      <div>
                        <div style="font-weight: 600; color: var(--slate-900);">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</div>
                        <div style="font-size: 11px; color: var(--slate-400);">${escapeHtml(s.address)}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge ${s.gender === 'Male' ? 'badge-sky' : 'badge-rose'}">${escapeHtml(s.gender)}</span></td>
                  <td style="color: var(--slate-700);">${s.age}</td>
                  <td>
                    <div style="font-weight: 500; color: var(--slate-800);">${escapeHtml(s.parentName)}</div>
                    <div style="font-size: 12px; color: var(--slate-500);">${escapeHtml(s.parentPhone)}</div>
                  </td>
                  <td class="text-right">
                    <div class="inline-flex items-center gap-1-5">
                      <button onclick="openViewModal(${s._index})" class="btn-sm" style="color: var(--slate-600);">View</button>
                      <button onclick="openEditModal(${s._index})" class="btn-sm" style="background: var(--brand-50); color: var(--brand-700);">Edit</button>
                      <button onclick="confirmDeleteStudent(${s._index})" class="btn-sm" style="background: var(--rose-50); color: var(--rose-600);">Delete</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
}

