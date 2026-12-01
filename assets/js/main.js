// -------------------------------------------------------------------------
// 15. INITIALIZE APPLICATION ON LOAD
// -------------------------------------------------------------------------
window.addEventListener('DOMContentLoaded', async () => {
  hydrateIcons();
  initializeDataStore();
  await ensureDefaultAdminAccount();

  const accounts = getAdminAccounts();
  const activeUsername =
    sessionStorage.getItem('school_active_admin_username') ||
    localStorage.getItem('school_remembered_admin_username');
  const activeUser = accounts.find(a => a.username === activeUsername);

  if (activeUser) {
    appState.currentAdmin = activeUser;
    appState.adminName = activeUser.fullName;
    updateSidebarUI();
    renderCurrentView();
  } else {
    updateSidebarUI();
    renderCurrentView();
    openAuthScreen();
  }
});
