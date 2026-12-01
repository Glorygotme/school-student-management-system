// -------------------------------------------------------------------------
// 12. MODALS: VIEW PROFILE (LARGE PHOTO IN GRID), EDIT, DELETE, PROMOTE, PRINT
// -------------------------------------------------------------------------
function openViewModal(index) {
  const s = studentManager.students[index];
  if (!s) return;

  document.getElementById('view-modal-name').textContent = `${s.firstName} ${s.lastName}`;
  document.getElementById('view-modal-class').textContent = s.className;

  const photoCard = s.photo
    ? `<img src="${s.photo}" alt="${escapeHtml(s.firstName)}" style="width: 100%; height: 210px; object-fit: cover; border-radius: 14px; border: 1px solid var(--slate-200);" />`
    : `<div style="width: 100%; height: 210px; border-radius: 14px; background: var(--brand-50); border: 1px dashed var(--brand-200); display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--brand-700);">
         <div style="font-size: 2.2rem; font-weight: 800;">${escapeHtml(getInitials(s.firstName, s.lastName))}</div>
         <div style="font-size: 11px; color: var(--slate-500); margin-top: 6px;">No Photo Uploaded</div>
       </div>`;

  document.getElementById('view-modal-body').innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 1.25rem; align-items: start;">
      <div>${photoCard}</div>
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
        <div style="padding: 0.75rem; border-radius: 12px; background: var(--slate-50); border: 1px solid var(--slate-100);">
          <p style="font-size: 10px; font-weight: 700; color: var(--slate-400); text-transform: uppercase;">Gender</p>
          <p style="font-size: 0.9rem; font-weight: 700; color: var(--slate-800); margin-top: 2px;">${escapeHtml(s.gender)}</p>
        </div>
        <div style="padding: 0.75rem; border-radius: 12px; background: var(--slate-50); border: 1px solid var(--slate-100);">
          <p style="font-size: 10px; font-weight: 700; color: var(--slate-400); text-transform: uppercase;">Age &amp; DOB</p>
          <p style="font-size: 0.85rem; font-weight: 700; color: var(--slate-800); margin-top: 2px;">${s.age} yrs (${escapeHtml(s.dateOfBirth)})</p>
        </div>
        <div style="padding: 0.75rem; border-radius: 12px; background: var(--slate-50); border: 1px solid var(--slate-100);">
          <p style="font-size: 10px; font-weight: 700; color: var(--slate-400); text-transform: uppercase;">Parent / Guardian</p>
          <p style="font-size: 0.88rem; font-weight: 700; color: var(--slate-800); margin-top: 2px;">${escapeHtml(s.parentName)}</p>
        </div>
        <div style="padding: 0.75rem; border-radius: 12px; background: var(--slate-50); border: 1px solid var(--slate-100);">
          <p style="font-size: 10px; font-weight: 700; color: var(--slate-400); text-transform: uppercase;">Contact Number</p>
          <p style="font-size: 0.88rem; font-weight: 700; color: var(--brand-600); margin-top: 2px;">${escapeHtml(s.parentPhone)}</p>
        </div>
        <div style="grid-column: span 2; padding: 0.75rem; border-radius: 12px; background: var(--slate-50); border: 1px solid var(--slate-100);">
          <p style="font-size: 10px; font-weight: 700; color: var(--slate-400); text-transform: uppercase;">Home Address</p>
          <p style="font-size: 0.88rem; font-weight: 600; color: var(--slate-800); margin-top: 2px;">${escapeHtml(s.address)}</p>
        </div>
      </div>
    </div>
  `;

  document.getElementById('view-modal-edit-btn').onclick = () => {
    closeModal('view-student-modal');
    openEditModal(index);
  };

  document.getElementById('view-student-modal').classList.remove('hidden');
  hydrateIcons();
}

function openEditModal(index) {
  const s = studentManager.students[index];
  if (!s) return;

  document.getElementById('edit-index').value = index;
  document.getElementById('edit-firstName').value = s.firstName;
  document.getElementById('edit-lastName').value = s.lastName;
  document.getElementById('edit-gender').value = s.gender;
  document.getElementById('edit-dob').value = s.dateOfBirth;
  document.getElementById('edit-age').value = s.age;
  document.getElementById('edit-parentName').value = s.parentName;
  document.getElementById('edit-parentPhone').value = s.parentPhone;
  document.getElementById('edit-address').value = s.address;
  document.getElementById('edit-photo-data').value = s.photo || '';
  updatePhotoPreviewBox('edit', s.photo || '');

  const classSelect = document.getElementById('edit-className');
  classSelect.innerHTML = appState.classes.map(cls =>
    `<option value="${escapeHtml(cls)}" ${s.className === cls ? 'selected' : ''}>${escapeHtml(cls)}</option>`
  ).join('');

  document.getElementById('edit-student-modal').classList.remove('hidden');
  hydrateIcons();
}

function handleUpdateStudent(e) {
  e.preventDefault();
  const index = parseInt(document.getElementById('edit-index').value, 10);
  const updated = {
    firstName: document.getElementById('edit-firstName').value.trim(),
    lastName: document.getElementById('edit-lastName').value.trim(),
    gender: document.getElementById('edit-gender').value,
    dateOfBirth: document.getElementById('edit-dob').value,
    age: parseInt(document.getElementById('edit-age').value, 10),
    className: document.getElementById('edit-className').value,
    parentName: document.getElementById('edit-parentName').value.trim(),
    parentPhone: document.getElementById('edit-parentPhone').value.trim(),
    address: document.getElementById('edit-address').value.trim(),
    photo: document.getElementById('edit-photo-data').value || ''
  };

  if (studentManager.updateAt(index, updated)) {
    persistToStorage();
    closeModal('edit-student-modal');
    updateSidebarUI();
    renderCurrentView();
    showToast('Student record updated.', 'success');
  }
}

function confirmDeleteStudent(index) {
  const s = studentManager.students[index];
  if (!s) return;
  document.getElementById('confirm-title').textContent = 'Delete Student Record?';
  document.getElementById('confirm-message').textContent = `Are you sure you want to permanently remove ${s.firstName} ${s.lastName} from ${s.className}?`;
  const yesBtn = document.getElementById('confirm-yes-btn');
  yesBtn.onclick = () => {
    studentManager.deleteAt(index);
    persistToStorage();
    closeModal('confirm-delete-modal');
    updateSidebarUI();
    renderCurrentView();
    showToast(`${s.firstName} ${s.lastName} removed.`, 'success');
  };
  document.getElementById('confirm-delete-modal').classList.remove('hidden');
}

// --- PROMOTE CLASS / STUDENTS ---
function openPromoteModal(fromClass) {
  const students = studentManager.getByClass(fromClass);
  if (students.length === 0) {
    showToast(`There are no students in ${fromClass} to promote.`, 'error');
    return;
  }

  const otherClasses = appState.classes.filter(c => c !== fromClass);
  if (otherClasses.length === 0) {
    showToast('Add another class first before promoting students.', 'error');
    return;
  }

  const curIdx = appState.classes.indexOf(fromClass);
  const suggestedTarget = (curIdx !== -1 && curIdx + 1 < appState.classes.length)
    ? appState.classes[curIdx + 1]
    : otherClasses[0];

  document.getElementById('promote-from-class').value = fromClass;
  document.getElementById('promote-to-class').innerHTML = otherClasses.map(cls =>
    `<option value="${escapeHtml(cls)}" ${cls === suggestedTarget ? 'selected' : ''}>${escapeHtml(cls)}</option>`
  ).join('');

  document.getElementById('promote-students-list').innerHTML = students.map(s => `
    <label style="display: flex; align-items: center; justify-content: space-between; padding: 0.65rem 0.9rem; border-bottom: 1px solid var(--slate-100); cursor: pointer;">
      <span class="flex items-center gap-2-5">
        <input type="checkbox" class="promote-student-chk" value="${s._index}" checked />
        <span style="font-size: 0.85rem; font-weight: 600; color: var(--slate-800);">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</span>
      </span>
      <span style="font-size: 11px; color: var(--slate-500);">${escapeHtml(s.gender)} &bull; ${s.age} yrs</span>
    </label>
  `).join('');

  document.getElementById('promote-modal').classList.remove('hidden');
  hydrateIcons();
}

function toggleAllPromoteCheckboxes() {
  const boxes = Array.from(document.querySelectorAll('.promote-student-chk'));
  const allChecked = boxes.every(b => b.checked);
  boxes.forEach(b => b.checked = !allChecked);
}

function handleConfirmPromotion(e) {
  e.preventDefault();
  const targetClass = document.getElementById('promote-to-class').value;
  const incrementAge = document.getElementById('promote-increment-age').checked;
  const selectedIndices = Array.from(document.querySelectorAll('.promote-student-chk:checked'))
    .map(cb => parseInt(cb.value, 10));

  if (selectedIndices.length === 0) {
    showToast('Please select at least one student to promote.', 'error');
    return;
  }

  selectedIndices.forEach(idx => {
    const s = studentManager.students[idx];
    if (s) {
      s.className = targetClass;
      if (incrementAge) s.age = Number(s.age) + 1;
    }
  });

  persistToStorage();
  closeModal('promote-modal');
  updateSidebarUI();
  renderCurrentView();
  showToast(`Promoted ${selectedIndices.length} student(s) to ${targetClass}.`, 'success');
}

// --- INTERACTIVE PRINT ROSTER ---
function openPrintRosterModal(className) {
  appState.printTargetClass = className;
  renderPrintSheetPreview();
  document.getElementById('print-roster-modal').classList.remove('hidden');
  hydrateIcons();
}

function renderPrintSheetPreview() {
  const className = appState.printTargetClass;
  const students = studentManager.getByClass(className);
  const showPhotos = document.getElementById('print-opt-photos').checked;
  const showGuardian = document.getElementById('print-opt-guardian').checked;
  const showSignature = document.getElementById('print-opt-signature').checked;
  const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });

  document.getElementById('print-sheet-area').innerHTML = `
    <div style="border-bottom: 2px solid var(--slate-800); padding-bottom: 1rem; margin-bottom: 1.25rem; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 0.75rem;">
      <div>
        <h2 style="font-size: 1.35rem; font-weight: 800; color: var(--slate-900);">${escapeHtml(appState.schoolName)}</h2>
        <p style="font-size: 0.85rem; font-weight: 700; color: var(--brand-700); margin-top: 2px;">${escapeHtml(className).toUpperCase()} — OFFICIAL CLASS ROSTER</p>
      </div>
      <div style="text-align: right; font-size: 0.78rem; color: var(--slate-600);">
        <div><strong>Academic Term:</strong> ${escapeHtml(appState.academicYear)}</div>
        <div><strong>Date Printed:</strong> ${todayStr} &bull; <strong>Total:</strong> ${students.length}</div>
      </div>
    </div>

    <table style="width: 100%; border-collapse: collapse; font-size: 0.84rem; text-align: left;">
      <thead>
        <tr style="background: var(--slate-100);">
          <th style="border: 1px solid var(--slate-300); padding: 8px 10px; width: 42px;">#</th>
          ${showPhotos ? '<th style="border: 1px solid var(--slate-300); padding: 8px 10px; width: 56px;">Photo</th>' : ''}
          <th style="border: 1px solid var(--slate-300); padding: 8px 10px;">Student Full Name</th>
          <th style="border: 1px solid var(--slate-300); padding: 8px 10px;">Gender</th>
          <th style="border: 1px solid var(--slate-300); padding: 8px 10px;">Age</th>
          ${showGuardian ? '<th style="border: 1px solid var(--slate-300); padding: 8px 10px;">Parent / Guardian &amp; Phone</th>' : ''}
          ${showSignature ? '<th style="border: 1px solid var(--slate-300); padding: 8px 10px; width: 140px;">Remarks / Sign</th>' : ''}
        </tr>
      </thead>
      <tbody>
        ${students.length === 0 ? `
          <tr><td colspan="7" style="border: 1px solid var(--slate-300); padding: 18px; text-align: center; color: var(--slate-500);">No students enrolled in ${escapeHtml(className)}.</td></tr>
        ` : students.map((s, idx) => `
          <tr>
            <td style="border: 1px solid var(--slate-300); padding: 8px 10px; font-weight: 600;">${idx + 1}</td>
            ${showPhotos ? `<td style="border: 1px solid var(--slate-300); padding: 6px 10px;">${renderAvatar(s)}</td>` : ''}
            <td style="border: 1px solid var(--slate-300); padding: 8px 10px; font-weight: 600;">${escapeHtml(s.firstName)} ${escapeHtml(s.lastName)}</td>
            <td style="border: 1px solid var(--slate-300); padding: 8px 10px;">${escapeHtml(s.gender)}</td>
            <td style="border: 1px solid var(--slate-300); padding: 8px 10px;">${s.age}</td>
            ${showGuardian ? `<td style="border: 1px solid var(--slate-300); padding: 8px 10px;">${escapeHtml(s.parentName)} (${escapeHtml(s.parentPhone)})</td>` : ''}
            ${showSignature ? `<td style="border: 1px solid var(--slate-300); padding: 8px 10px;"></td>` : ''}
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div style="margin-top: 2rem; display: flex; justify-content: space-between; font-size: 0.78rem; color: var(--slate-600);">
      <div>Class Teacher Signature: ___________________________</div>
      <div>Administrator Signature: ___________________________</div>
    </div>
  `;
}

