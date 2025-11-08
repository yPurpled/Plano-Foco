// Gestor de estado central da aplicação ("única fonte da verdade").

const defaultAdminSettings = {
    masterAdminMode: false,
    checkSpam: true,
    checkMinMinutes: true,
    wordGoal: 50,
    minMinutesForCoins: 15
};

// O estado principal da aplicação
let appState = {
    // Dados de sessão
    sessions: [],
    loggedInUser: null,
    allUsers: JSON.parse(localStorage.getItem('planoFocoUsers_v4')) || {},
    
    // Configurações
    adminSettings: JSON.parse(localStorage.getItem('planoFocoAdminSettings_v1')) || defaultAdminSettings,
    
    // Estado do Timer
    activeSessionId: null,
    timerInterval: null,
    timeLeftInSeconds: 0,
    totalSessionTimeInSeconds: 0,
    
    // Estado do Calendário
    currentDate: new Date(),
    currentCalendarView: 'month',
    
    // Estado dos Modais
    confirmResolve: null, // Para a Promise do modal de confirmação
    toastTimeout: null   // Para o timeout da notificação
};

/**
 * Retorna o estado atual da aplicação.
 */
export function getState() {
    return appState;
}

/**
 * Atualiza o estado da aplicação com novos dados.
 * @param {object} newState - Um objeto com as chaves do estado para atualizar.
 */
export function setState(newState) {
    appState = { ...appState, ...newState };
}

/**
 * Salva os dados do usuário (sessões, moedas, etc.) no localStorage.
 */
export function saveUserData() {
    const { loggedInUser, allUsers, sessions } = appState;
    if (loggedInUser && allUsers[loggedInUser]) {
        allUsers[loggedInUser].sessions = sessions;
        localStorage.setItem('planoFocoUsers_v4', JSON.stringify(allUsers));
    } else if (loggedInUser) {
        // Evita erros durante o logout ou antes do login
        console.error("ERRO: Tentativa de salvar dados sem usuário logado.");
    }
}

/**
 * Salva as configurações do admin no localStorage.
 */
export function saveAdminSettings() {
    localStorage.setItem('planoFocoAdminSettings_v1', JSON.stringify(appState.adminSettings));
}