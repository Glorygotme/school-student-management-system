// -------------------------------------------------------------------------
// 4. HELPER UTILITIES
// -------------------------------------------------------------------------
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getInitials(firstName, lastName) {
  return `${(firstName || '')[0] || ''}${(lastName || '')[0] || ''}`.toUpperCase() || 'ST';
}

function renderAvatar(student) {
  const fullName = escapeHtml(`${student.firstName} ${student.lastName}`);
  if (student.photo) {
    return `<img src="${student.photo}" alt="${fullName}" class="avatar-circle" />`;
  }
  return `<div class="avatar-initials">${escapeHtml(getInitials(student.firstName, student.lastName))}</div>`;
}

function syncAgeFromDob(dobInputId, ageInputId) {
  const dobVal = document.getElementById(dobInputId)?.value;
  if (!dobVal) return;
  const dob = new Date(dobVal);
  if (isNaN(dob.getTime())) return;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  if (age >= 3 && age <= 25) {
    document.getElementById(ageInputId).value = age;
  }
}

let toastTimer = null;
function showToast(message, type = 'success') {
  const toast = document.getElementById('toast');
  document.getElementById('toast-icon').innerHTML = type === 'error' ? ICONS.alert : ICONS.check;
  document.getElementById('toast-text').textContent = message;
  toast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
}

function closeModal(id) {
  document.getElementById(id)?.classList.add('hidden');
}

// -------------------------------------------------------------------------
// 5. PHOTO UPLOAD & AUTOMATIC RESIZING (100% Client-Side Canvas)
// -------------------------------------------------------------------------
function handlePhotoSelected(event, prefix) {
  const file = event.target.files?.[0];
  if (!file) return;
  if (!file.type.startsWith('image/')) {
    showToast('Please select a valid image file.', 'error');
    return;
  }

  const reader = new FileReader();
  reader.onload = function (e) {
    const img = new Image();
    img.onload = function () {
      const maxDim = 320;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        if (w > h) {
          h = Math.round((h * maxDim) / w);
          w = maxDim;
        } else {
          w = Math.round((w * maxDim) / h);
          h = maxDim;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.84);

      document.getElementById(`${prefix}-photo-data`).value = dataUrl;
      updatePhotoPreviewBox(prefix, dataUrl);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function updatePhotoPreviewBox(prefix, dataUrl) {
  const box = document.getElementById(`${prefix}-photo-preview-box`);
  const removeBtn = document.getElementById(`${prefix}-remove-photo-btn`);
  if (!box) return;
  if (dataUrl) {
    box.innerHTML = `<img src="${dataUrl}" alt="Preview" style="width: 100%; height: 100%; object-fit: cover;" />`;
    removeBtn?.classList.remove('hidden');
  } else {
    box.innerHTML = `<span style="color: var(--slate-400);">${ICONS.camera}</span>`;
    removeBtn?.classList.add('hidden');
  }
}

function clearSelectedPhoto(prefix) {
  document.getElementById(`${prefix}-photo-data`).value = '';
  const fileInput = document.getElementById(`${prefix}-photo-file`);
  if (fileInput) fileInput.value = '';
  updatePhotoPreviewBox(prefix, '');
}

