// -------------------------------------------------------------------------
// 13. SETTINGS & CSV EXPORT
// -------------------------------------------------------------------------
function renderSettingsPage(container) {
  const admin = appState.currentAdmin || { fullName: appState.adminName, username: 'admin' };
  const logs = getLoginActivityLogs();

  container.innerHTML = `
    <div class="animate-view" style="max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 1.4rem;">
      <!-- School & Username Settings -->
      <div class="card card-pad">
        <h2 style="font-size: 1.05rem; font-weight: 700; color: var(--slate-900);">School Profile &amp; Administrator Settings</h2>
        <p style="font-size: 0.75rem; color: var(--slate-500); margin-top: 2px;">Customize school details, active academic term, and administrator login username.</p>

        <form onsubmit="saveSystemSettings(event)" style="margin-top: 1.15rem; display: flex; flex-direction: column; gap: 1rem;">
          <div class="form-grid-2">
            <div>
              <label class="label">School Name</label>
              <input type="text" id="set-school-name" value="${escapeHtml(appState.schoolName)}" required class="input" />
            </div>
            <div>
              <label class="label">Academic Session / Term</label>
              <input type="text" id="set-academic-year" value="${escapeHtml(appState.academicYear)}" required class="input" />
            </div>
            <div>
              <label class="label">Administrator Display Name</label>
              <input type="text" id="set-admin-name" value="${escapeHtml(admin.fullName)}" required class="input" />
            </div>
            <div>
              <label class="label">Login Username</label>
              <input type="text" id="set-admin-username" value="${escapeHtml(admin.username)}" required minlength="3" class="input" />
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn btn-primary">Save Changes</button>
          </div>
        </form>
      </div>

      <!-- Change Password -->
      <div class="card card-pad">
        <h3 style="font-size: 1rem; font-weight: 700; color: var(--slate-900);">Change Administrator Password</h3>
        <p style="font-size: 0.75rem; color: var(--slate-500); margin-top: 2px;">Update the password required to sign into the school portal.</p>

        <form onsubmit="handleChangeAdminPassword(event)" style="margin-top: 1rem; display: flex; flex-direction: column; gap: 1rem;">
          <div class="form-grid-3">
            <div>
              <label class="label">Current Password</label>
              <input type="password" id="set-old-pass" required placeholder="Current password" class="input" />
            </div>
            <div>
              <label class="label">New Password</label>
              <input type="password" id="set-new-pass" required minlength="6" placeholder="Min. 6 characters" class="input" />
            </div>
            <div>
              <label class="label">Confirm New Password</label>
              <input type="password" id="set-confirm-pass" required minlength="6" placeholder="Repeat password" class="input" />
            </div>
          </div>
          <div class="flex justify-end">
            <button type="submit" class="btn btn-dark">Update Password</button>
          </div>
        </form>
      </div>

      <!-- Sign-In Activity Log -->
      <div class="card card-pad">
        <h3 style="font-size: 1rem; font-weight: 700; color: var(--slate-900);">Recent Sign-In Activity</h3>
        <p style="font-size: 0.75rem; color: var(--slate-500); margin-bottom: 0.85rem;">Local audit history of administrator sign-in attempts.</p>
        <div style="border: 1px solid var(--slate-200); border-radius: 12px; overflow: hidden;">
          ${logs.length === 0 ? `
            <div style="padding: 1rem; font-size: 0.78rem; color: var(--slate-400);">No sign-in activity recorded yet.</div>
          ` : logs.slice(0, 6).map(log => `
            <div style="padding: 0.65rem 1rem; border-bottom: 1px solid var(--slate-100); display: flex; justify-content: space-between; align-items: center; font-size: 0.78rem;">
              <div class="flex items-center gap-2">
                <span style="width: 8px; height: 8px; border-radius: 9999px; background: ${log.success ? '#10b981' : '#f43f5e'};"></span>
                <strong>${escapeHtml(log.username)}</strong>
                <span style="color: var(--slate-500);">&mdash; ${log.success ? 'Signed in' : 'Failed attempt'}</span>
              </div>
              <span style="font-size: 11px; color: var(--slate-400);">${escapeHtml(log.time)}</span>
            </div>
          `).join('')}
        </div>
      </div>

      <!-- Offline CSV Backup -->
      <div class="card card-pad" style="display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem;">
        <div>
          <h3 style="font-size: 1rem; font-weight: 700; color: var(--slate-900);">Export Student Records</h3>
          <p style="font-size: 0.75rem; color: var(--slate-500); margin-top: 2px;">Download an offline CSV spreadsheet backup of all enrolled students.</p>
        </div>
        <button onclick="exportStudentsCSV()" class="btn btn-dark">
          <span class="icon-slot" data-icon="download"></span>
          <span>Download CSV Backup</span>
        </button>
      </div>
    </div>
  `;
}

function exportStudentsCSV() {
  const students = studentManager.getAll();
  if (students.length === 0) {
    showToast('No student records to export.', 'error');
    return;
  }
  const headers = ['First Name', 'Last Name', 'Gender', 'Age', 'Date of Birth', 'Class', 'Parent/Guardian', 'Phone', 'Address'];
  const rows = students.map(s => [
    s.firstName, s.lastName, s.gender, s.age, s.dateOfBirth, s.className, s.parentName, s.parentPhone, s.address
  ].map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','));

  const csv = [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `students_backup_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('CSV backup downloaded.', 'success');
}

