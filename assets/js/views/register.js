// -------------------------------------------------------------------------
// 11. VIEW 5: REGISTER NEW STUDENT (Optional Photo Upload)
// -------------------------------------------------------------------------
function renderRegisterPage(container) {
  const defaultClass = appState.currentView === 'register' && appState.classes.includes(appState.selectedClass)
    ? appState.selectedClass
    : '';

  container.innerHTML = `
    <div class="animate-view" style="max-width: 760px; margin: 0 auto;">
      <div class="card card-pad">
        <h2 style="font-size: 1.15rem; font-weight: 700; color: var(--slate-900);">New Student Registration Form</h2>
        <p style="font-size: 0.78rem; color: var(--slate-500); margin-top: 2px;">Fill in the student's details and select their assigned class. Adding a photo is optional and can be uploaded later.</p>

        <form onsubmit="handleRegisterStudent(event)" style="margin-top: 1.35rem; display: flex; flex-direction: column; gap: 1rem;">
          <input type="hidden" id="reg-photo-data" />

          <!-- Optional Student Photo Upload -->
          <div style="display: flex; align-items: center; gap: 1rem; padding: 1rem; border-radius: 14px; background: var(--slate-50); border: 1px dashed var(--slate-300);">
            <div id="reg-photo-preview-box" style="width: 68px; height: 68px; border-radius: 14px; background: #fff; border: 1px solid var(--slate-200); overflow: hidden; display: flex; align-items: center; justify-content: center; flex-shrink: 0; color: var(--slate-400);">
              <span class="icon-slot" data-icon="camera"></span>
            </div>
            <div class="flex-1 min-w-0">
              <p style="font-size: 0.82rem; font-weight: 700; color: var(--slate-800);">Student Photograph <span style="font-weight: 400; color: var(--slate-400);">(Optional — can be added later)</span></p>
              <p style="font-size: 11px; color: var(--slate-500); margin-top: 2px;">Attach a passport photo now if ready, or leave blank and upload later via Edit Profile.</p>
              <div class="flex flex-wrap items-center gap-2" style="margin-top: 0.6rem;">
                <label class="btn btn-secondary btn-sm" style="cursor: pointer;">
                  <span class="icon-slot" data-icon="upload"></span>
                  <span>Upload Photo</span>
                  <input type="file" id="reg-photo-file" accept="image/*" class="hidden" onchange="handlePhotoSelected(event, 'reg')" />
                </label>
                <button type="button" id="reg-remove-photo-btn" onclick="clearSelectedPhoto('reg')" class="hidden btn-sm" style="background: var(--rose-50); color: var(--rose-600);">Remove</button>
              </div>
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label class="label">First Name *</label>
              <input type="text" id="reg-firstName" required placeholder="e.g. Samuel" class="input" />
            </div>
            <div>
              <label class="label">Last Name *</label>
              <input type="text" id="reg-lastName" required placeholder="e.g. Mensah" class="input" />
            </div>
          </div>

          <div class="form-grid-3">
            <div>
              <label class="label">Gender *</label>
              <select id="reg-gender" required class="select">
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
            </div>
            <div>
              <label class="label">Date of Birth *</label>
              <input type="date" id="reg-dob" required onchange="syncAgeFromDob('reg-dob', 'reg-age')" class="input" />
            </div>
            <div>
              <label class="label">Age *</label>
              <input type="number" id="reg-age" min="3" max="22" required placeholder="e.g. 9" class="input" />
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label class="label">Assign Class *</label>
              <select id="reg-className" required class="select">
                <option value="">-- Select Class --</option>
                ${appState.classes.map(cls => `
                  <option value="${escapeHtml(cls)}" ${defaultClass === cls ? 'selected' : ''}>${escapeHtml(cls)}</option>
                `).join('')}
              </select>
            </div>
            <div>
              <label class="label">Parent / Guardian Full Name *</label>
              <input type="text" id="reg-parentName" required placeholder="e.g. Grace Mensah" class="input" />
            </div>
          </div>

          <div class="form-grid-2">
            <div>
              <label class="label">Parent / Guardian Phone Number *</label>
              <input type="tel" id="reg-parentPhone" required placeholder="e.g. 0244123456" class="input" />
            </div>
            <div>
              <label class="label">Home Address *</label>
              <input type="text" id="reg-address" required placeholder="e.g. 14 Osu Ringway, Accra" class="input" />
            </div>
          </div>

          <div style="padding-top: 1rem; border-top: 1px solid var(--slate-100); display: flex; justify-content: flex-end; gap: 0.75rem;">
            <button type="reset" onclick="clearSelectedPhoto('reg')" class="btn btn-secondary">Clear Form</button>
            <button type="submit" class="btn btn-primary">Register Student</button>
          </div>
        </form>
      </div>
    </div>
  `;
}

function handleRegisterStudent(e) {
  e.preventDefault();
  const firstName = document.getElementById('reg-firstName').value.trim();
  const lastName = document.getElementById('reg-lastName').value.trim();
  const gender = document.getElementById('reg-gender').value;
  const dateOfBirth = document.getElementById('reg-dob').value;
  const age = parseInt(document.getElementById('reg-age').value, 10);
  const className = document.getElementById('reg-className').value;
  const parentName = document.getElementById('reg-parentName').value.trim();
  const parentPhone = document.getElementById('reg-parentPhone').value.trim();
  const address = document.getElementById('reg-address').value.trim();
  const photo = document.getElementById('reg-photo-data').value || '';

  if (!firstName || !lastName || !gender || !dateOfBirth || isNaN(age) || !className || !parentName || !parentPhone || !address) {
    showToast('Please fill in all required fields.', 'error');
    return;
  }

  studentManager.insert({
    firstName, lastName, gender, age, dateOfBirth, className, parentName, parentPhone, address, photo
  });
  persistToStorage();
  updateSidebarUI();
  showToast(`${firstName} ${lastName} registered into ${className}.`, 'success');
  openClassRoster(className);
}

