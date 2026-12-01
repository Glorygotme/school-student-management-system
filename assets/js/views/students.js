// -------------------------------------------------------------------------
// 10. VIEW 4: ALL STUDENTS DIRECTORY (Search, Class Filter, Bubble Sort)
// -------------------------------------------------------------------------
function renderStudentsPage(container) {
  let filtered = studentManager.search(appState.searchQuery);
  if (appState.filterClass !== 'ALL') {
    filtered = filtered.filter(s => s.className === appState.filterClass);
  }

  container.innerHTML = `
    <div class="animate-view" style="display: flex; flex-direction: column; gap: 1.25rem;">
      <div class="card card-pad" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.85rem;">
        <div class="flex flex-wrap items-center gap-2-5 flex-1">
          <div class="relative" style="min-width: 240px; flex: 1; max-width: 360px;">
            <span class="icon-slot" data-icon="search" style="position: absolute; left: 0.85rem; top: 50%; transform: translateY(-50%); color: var(--slate-400);"></span>
            <input type="text" value="${escapeHtml(appState.searchQuery)}" oninput="handleStudentSearch(this.value)"
              placeholder="Search by student name or guardian..." class="input" style="padding-left: 2.35rem; font-size: 0.82rem;" />
          </div>

          <select onchange="handleClassFilterChange(this.value)" class="select" style="width: auto; min-width: 155px; font-size: 0.82rem;">
            <option value="ALL" ${appState.filterClass === 'ALL' ? 'selected' : ''}>All Classes</option>
            ${appState.classes.map(cls => `
              <option value="${escapeHtml(cls)}" ${appState.filterClass === cls ? 'selected' : ''}>${escapeHtml(cls)}</option>
            `).join('')}
          </select>

          <button onclick="sortStudentsAlphabetically()" class="btn btn-secondary">
            Sort A &ndash; Z
          </button>
        </div>

        <button onclick="exportStudentsCSV()" class="btn btn-dark">
          <span class="icon-slot" data-icon="download"></span>
          <span>Export CSV</span>
        </button>
      </div>

      <div class="card overflow-hidden">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Class</th>
                <th>Parent / Guardian Contact</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.length === 0 ? `
                <tr><td colspan="6" class="text-center" style="padding: 2.5rem; color: var(--slate-400);">No matching students found.</td></tr>
              ` : filtered.map(s => `
                <tr>
                  <td>
                    <div class="flex items-center gap-3">
                      ${renderAvatar(s)}
                      <div>
                        <div style="font-weight: 600; color: var(--slate-900);">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</div>
                        <div style="font-size: 11px; color: var(--slate-400);">DOB: ${escapeHtml(s.dateOfBirth)}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge ${s.gender === 'Male' ? 'badge-sky' : 'badge-rose'}">${escapeHtml(s.gender)}</span></td>
                  <td style="color: var(--slate-700);">${s.age}</td>
                  <td>
                    <button onclick="openClassRoster('${escapeHtml(s.className)}')" class="badge badge-blue">${escapeHtml(s.className)}</button>
                  </td>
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

function handleStudentSearch(val) {
  appState.searchQuery = val;
  renderStudentsPage(document.getElementById('main-content'));
  hydrateIcons();
  const input = document.querySelector('#main-content input[type="text"]');
  if (input) {
    input.focus();
    input.setSelectionRange(val.length, val.length);
  }
}

function handleClassFilterChange(val) {
  appState.filterClass = val;
  renderStudentsPage(document.getElementById('main-content'));
  hydrateIcons();
}

function sortStudentsAlphabetically() {
  studentManager.bubbleSortByName();
  persistToStorage();
  renderStudentsPage(document.getElementById('main-content'));
  hydrateIcons();
  showToast('Students sorted alphabetically (A–Z).', 'success');
}

