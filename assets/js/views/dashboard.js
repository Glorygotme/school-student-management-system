// -------------------------------------------------------------------------
// 7. VIEW 1: DASHBOARD (100% Offline Chart & Live Dynamic Array Stats)
// -------------------------------------------------------------------------
function renderDashboard(container) {
  const stats = studentManager.getStatistics(appState.classes.length);
  const allStudents = studentManager.getAll();
  const recentStudents = allStudents.slice(-5).reverse();

  const classCounts = appState.classes.map(cls => ({
    name: cls,
    count: studentManager.getByClass(cls).length
  }));
  const maxCount = Math.max(1, ...classCounts.map(c => c.count));

  container.innerHTML = `
    <div class="animate-view" style="display: flex; flex-direction: column; gap: 1.4rem;">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div>
          <p style="font-size: 0.78rem; color: #dbeafe; font-weight: 500;">${escapeHtml(appState.schoolName)}</p>
          <h2 style="font-size: 1.5rem; font-weight: 700; margin-top: 2px;">Welcome Back, Administrator</h2>
          <p style="font-size: 0.84rem; color: #dbeafe; margin-top: 4px;">Manage student registrations, class rosters, and student records from one central portal.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button onclick="navigateTo('register')" class="btn btn-white">
            <span class="icon-slot" data-icon="plus"></span>
            <span>New Registration</span>
          </button>
          <button onclick="navigateTo('classes')" class="btn" style="background: rgba(255,255,255,0.16); color: #fff; border: 1px solid rgba(255,255,255,0.24);">
            <span>View All Classes</span>
          </button>
        </div>
      </div>

      <!-- 4 Statistic Cards -->
      <div class="stats-grid">
        <div class="card card-pad">
          <p style="font-size: 0.75rem; font-weight: 600; color: var(--slate-500);">Total Students</p>
          <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.55rem;">
            <span style="font-size: 1.85rem; font-weight: 800; color: var(--slate-900);">${stats.totalStudents}</span>
            <span class="badge badge-blue">Enrolled</span>
          </div>
        </div>

        <div class="card card-pad">
          <p style="font-size: 0.75rem; font-weight: 600; color: var(--slate-500);">Total Classes</p>
          <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.55rem;">
            <span style="font-size: 1.85rem; font-weight: 800; color: var(--slate-900);">${stats.totalClasses}</span>
            <span class="badge badge-blue">Active</span>
          </div>
        </div>

        <div class="card card-pad">
          <p style="font-size: 0.75rem; font-weight: 600; color: var(--slate-500);">Male Students</p>
          <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.55rem;">
            <span style="font-size: 1.85rem; font-weight: 800; color: var(--slate-900);">${stats.maleStudents}</span>
            <span class="badge badge-sky">${stats.totalStudents ? Math.round((stats.maleStudents / stats.totalStudents) * 100) : 0}%</span>
          </div>
        </div>

        <div class="card card-pad">
          <p style="font-size: 0.75rem; font-weight: 600; color: var(--slate-500);">Female Students</p>
          <div style="display: flex; align-items: baseline; justify-content: space-between; margin-top: 0.55rem;">
            <span style="font-size: 1.85rem; font-weight: 800; color: var(--slate-900);">${stats.femaleStudents}</span>
            <span class="badge badge-rose">${stats.totalStudents ? Math.round((stats.femaleStudents / stats.totalStudents) * 100) : 0}%</span>
          </div>
        </div>
      </div>

      <!-- Student Distribution by Class Bar Chart (Full Width, Pure Offline) -->
      <div class="card card-pad">
        <div style="display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 0.75rem;">
          <div>
            <h3 style="font-size: 1.02rem; font-weight: 700; color: var(--slate-900);">Student Distribution by Class</h3>
            <p style="font-size: 0.75rem; color: var(--slate-500);">Live enrollment headcount across all active classes</p>
          </div>
          <button onclick="navigateTo('classes')" style="font-size: 0.78rem; font-weight: 600; color: var(--brand-600);">Manage Classes &rarr;</button>
        </div>

        <div class="chart-container">
          ${classCounts.map(item => {
            const heightPct = Math.round((item.count / maxCount) * 82);
            return `
              <div class="chart-col" onclick="openClassRoster('${escapeHtml(item.name)}')" style="cursor: pointer;" title="Click to view ${escapeHtml(item.name)}">
                <span class="chart-val">${item.count}</span>
                <div class="chart-bar" style="height: ${item.count === 0 ? 4 : Math.max(12, heightPct)}%;"></div>
              </div>
            `;
          }).join('')}
        </div>
        <div class="chart-labels">
          ${classCounts.map(item => `
            <div class="chart-label-item">${escapeHtml(item.name)}</div>
          `).join('')}
        </div>
      </div>

      <!-- Recently Registered Students -->
      <div class="card overflow-hidden">
        <div style="padding: 1.15rem 1.4rem; border-bottom: 1px solid var(--slate-100); display: flex; align-items: center; justify-content: space-between;">
          <div>
            <h3 style="font-size: 1.02rem; font-weight: 700; color: var(--slate-900);">Recently Registered Students</h3>
            <p style="font-size: 0.75rem; color: var(--slate-500);">Latest student records added to the school system</p>
          </div>
          <button onclick="navigateTo('students')" style="font-size: 0.78rem; font-weight: 600; color: var(--brand-600);">View All Students &rarr;</button>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Student Name</th>
                <th>Gender</th>
                <th>Age</th>
                <th>Assigned Class</th>
                <th>Parent / Guardian</th>
                <th class="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              ${recentStudents.length === 0 ? `
                <tr><td colspan="6" class="text-center" style="padding: 2rem; color: var(--slate-400);">No students registered yet.</td></tr>
              ` : recentStudents.map(s => `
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
                  <td style="color: var(--slate-600);">${s.age} yrs</td>
                  <td>
                    <button onclick="openClassRoster('${escapeHtml(s.className)}')" class="badge badge-blue">${escapeHtml(s.className)}</button>
                  </td>
                  <td>
                    <div style="font-weight: 500; color: var(--slate-800);">${escapeHtml(s.parentName)}</div>
                    <div style="font-size: 11px; color: var(--slate-500);">${escapeHtml(s.parentPhone)}</div>
                  </td>
                  <td class="text-right">
                    <button onclick="openViewModal(${s._index})" style="font-size: 0.78rem; font-weight: 600; color: var(--brand-600);">View Details</button>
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

