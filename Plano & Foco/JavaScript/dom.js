// --- Autenticação ---
export const authContainer = document.getElementById('auth-container');
export const appContainer = document.getElementById('app-container');
export const loginForm = document.getElementById('login-form');
export const registerForm = document.getElementById('register-form');
export const loginError = document.getElementById('login-error');
export const registerError = document.getElementById('register-error');
export const showRegisterBtn = document.getElementById('show-register-form');
export const showLoginBtn = document.getElementById('show-login-form');
export const logoutBtn = document.getElementById('logout-btn-main');
export const welcomeMessage = document.getElementById('welcome-message');

// --- App Principal (Listas) ---
export const addForm = document.getElementById('add-session-form');
export const subjectInput = document.getElementById('subject');
export const minutesInput = document.getElementById('minutes');
export const pendingList = document.getElementById('pending-list');
export const completedList = document.getElementById('completed-list');
export const emptyPending = document.getElementById('empty-pending');
export const emptyCompleted = document.getElementById('empty-completed');
export const completedSection = document.getElementById('completed-section');

// --- Timer ---
export const viewTimer = document.getElementById('view-timer');
export const timerModalTitle = document.getElementById('timer-modal-title');
export const timerSubject = document.getElementById('timer-subject');
export const timerDisplay = document.getElementById('timer-display-text');
export const timerProgressBar = document.getElementById('timer-progress-bar');
export const timerSummaryTextarea = document.getElementById('timer-summary-textarea');
export const cancelTimerBtn = document.getElementById('cancel-timer-btn');
export const deleteSessionBtn = document.getElementById('delete-session-btn');
export const saveTimerSummaryBtn = document.getElementById('save-timer-summary-btn');
export const timerRunningButtons = document.querySelectorAll('.timer-btn-running');
export const timerFinishedButtons = document.querySelectorAll('.timer-btn-finished');
export const wordCounter = document.getElementById('word-counter');

// --- Calendário ---
export const calendarView = document.getElementById('calendar-view');
export const calendarGrid = document.getElementById('calendar-grid');
export const calendarTitle = document.getElementById('calendar-title');
export const calendarWeekdays = document.getElementById('calendar-weekdays');
export const prevBtn = document.getElementById('prev-btn');
export const nextBtn = document.getElementById('next-btn');
export const viewToggleDay = document.getElementById('view-toggle-day');
export const viewToggleWeek = document.getElementById('view-toggle-week');
export const viewToggleMonth = document.getElementById('view-toggle-month');

// --- Modal de Confirmação ---
export const customConfirm = document.getElementById('custom-confirm');
export const confirmTitle = document.getElementById('confirm-title');
export const confirmMessage = document.getElementById('confirm-message');
export const confirmBtnOk = document.getElementById('confirm-btn-ok');
export const confirmBtnCancel = document.getElementById('confirm-btn-cancel');

// --- Filtros / Pesquisa ---
export const filterPendingInput = document.getElementById('filter-pending-list');
export const filterCompletedInput = document.getElementById('filter-completed-list');
export const searchPendingContainer = document.getElementById('search-pending-container');
export const searchCompletedContainer = document.getElementById('search-completed-container');
export const searchPendingIcon = document.getElementById('search-pending-icon');
export const searchCompletedIcon = document.getElementById('search-completed-icon');

// --- Dark Mode ---
export const authDarkModeToggle = document.getElementById('auth-dark-mode-toggle');

// --- Modal de Configurações ---
export const settingsBtn = document.getElementById('settings-btn');
export const settingsModal = document.getElementById('settings-modal');
export const closeSettingsBtn = document.getElementById('close-settings-btn');
export const settingsDarkModeToggle = document.getElementById('settings-dark-mode-toggle');
export const colorThemePicker = document.getElementById('color-theme-picker'); 
export const changeUsernameForm = document.getElementById('change-username-form');
export const changePasswordForm = document.getElementById('change-password-form');
export const usernameMsg = document.getElementById('username-msg');
export const passwordMsg = document.getElementById('password-msg');

// --- Gamificação (Moedas e Ranking) ---
export const coinDisplayCount = document.getElementById('coin-count');
export const coinToast = document.getElementById('coin-toast');
export const coinToastMessage = document.getElementById('coin-toast-message');
export const rankingBtn = document.getElementById('ranking-btn');
export const rankingModal = document.getElementById('ranking-modal');
export const closeRankingBtn = document.getElementById('close-ranking-btn');
export const rankingList = document.getElementById('ranking-list');

// --- Modo Admin ---
export const adminModal = document.getElementById('admin-modal');
export const closeAdminBtn = document.getElementById('close-admin-btn');
export const adminModeIndicator = document.getElementById('admin-mode-indicator');
export const adminMasterToggle = document.getElementById('admin-master-toggle');
export const adminSpamToggle = document.getElementById('admin-spam-toggle');
export const adminMinMinutesToggle = document.getElementById('admin-min-minutes-toggle');
export const adminWordGoalInput = document.getElementById('admin-word-goal');
export const adminMinMinutesInput = document.getElementById('admin-min-minutes');
export const saveAdminSettingsBtn = document.getElementById('save-admin-settings-btn');
export const showAdminUsersBtn = document.getElementById('show-admin-users-btn');
export const adminUsersModal = document.getElementById('admin-users-modal');
export const closeAdminUsersBtn = document.getElementById('close-admin-users-btn');
export const adminAddUserForm = document.getElementById('admin-add-user-form');
export const adminUserList = document.getElementById('admin-user-list');