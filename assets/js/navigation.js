// -------------------------------------------------------------------------
// 6. SIDEBAR & NAVIGATION
// -------------------------------------------------------------------------
function toggleMobileSidebar(open) {
  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('mobile-backdrop');
  if (open) {
    sidebar.classList.add('open');
    backdrop.classList.remove('hidden');
  } else {
    sidebar.classList.remove('open');
    backdrop.classList.add('hidden');
  }
}

function toggleClassesSubmenu() {
  appState.classesSubmenuOpen = !appState.classesSubmenuOpen;
  const submenu = document.getElementById('classes-submenu');
  const chevron = document.getElementById('classes-chevron');
  submenu.classList.toggle('hidden', !appState.classesSubmenuOpen);
  chevron.style.transform = appState.classesSubmenuOpen ? 'rotate(0deg)' : 'rotate(-90deg)';
}

function updateSidebarUI() {
  document.getElementById('sidebar-school-name').textContent = appState.schoolName;
  document.getElementById('login-school-heading').textContent = appState.schoolName;
  document.getElementById('header-academic-year').textContent = appState.academicYear;
  document.getElementById('sidebar-admin-name').textContent = appState.adminName;
  document.getElementById('sidebar-total-badge').textContent = studentManager.size;

  // Highlight main nav buttons
  ['dashboard', 'classes', 'students', 'register', 'settings'].forEach(key => {
    const btn = document.getElementById(`nav-${key}`);
    if (!btn) return;
    const isActive =
      (key === appState.currentView) ||
      (key === 'classes' && (appState.currentView === 'classes' || appState.currentView === 'class-detail'));
    btn.classList.toggle('active', isActive);
  });

  // Populate Classes submenu
  const submenu = document.getElementById('classes-submenu');
  submenu.innerHTML = appState.classes.map(cls => {
    const count = studentManager.getByClass(cls).length;
    const isCurrent = appState.currentView === 'class-detail' && appState.selectedClass === cls;
    return `
      <button onclick="openClassRoster('${escapeHtml(cls)}')" class="sub-btn ${isCurrent ? 'active' : ''}">
        <span class="truncate">${escapeHtml(cls)}</span>
        <span style="font-size: 11px; opacity: 0.85;">${count}</span>
      </button>
    `;
  }).join('');
}

function navigateTo(view) {
  appState.currentView = view;
  toggleMobileSidebar(false);
  updateSidebarUI();
  renderCurrentView();
}

function openClassRoster(className) {
  appState.selectedClass = className;
  appState.currentView = 'class-detail';
  toggleMobileSidebar(false);
  updateSidebarUI();
  renderCurrentView();
}

function renderCurrentView() {
  const container = document.getElementById('main-content');
  const titleEl = document.getElementById('header-page-title');
  const subEl = document.getElementById('header-page-subtitle');

  switch (appState.currentView) {
    case 'dashboard':
      titleEl.textContent = 'Dashboard';
      subEl.textContent = 'School Enrollment & Class Overview';
      renderDashboard(container);
      break;
    case 'classes':
      titleEl.textContent = 'Classes';
      subEl.textContent = 'Manage school classes and view assigned students';
      renderClassesPage(container);
      break;
    case 'class-detail':
      titleEl.textContent = `${appState.selectedClass} Roster`;
      subEl.textContent = `Manage students enrolled in ${appState.selectedClass}`;
      renderSingleClassPage(container, appState.selectedClass);
      break;
    case 'students':
      titleEl.textContent = 'Students Directory';
      subEl.textContent = 'Search, filter, sort, and manage all registered students';
      renderStudentsPage(container);
      break;
    case 'register':
      titleEl.textContent = 'Register Student';
      subEl.textContent = 'Enroll a new student and assign them to a class';
      renderRegisterPage(container);
      break;
    case 'settings':
      titleEl.textContent = 'Settings';
      subEl.textContent = 'School details, administrator password, and data backup';
      renderSettingsPage(container);
      break;
  }
  hydrateIcons();
}

