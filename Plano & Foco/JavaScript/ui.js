/**
 * Funções de controle da Interface de Usuário (UI).
 * Gerencia modais, dark mode, temas de cor e animações.
 * (Corrigido: Adicionada a função 'updateViewButtons' que estava em falta)
 */

import * as dom from './dom.js';
import { getState, setState } from './state.js';
import { renderRanking } from './gamification.js';
import { tintOrShadeColor } from './utils.js'; // Importa a função de cor

/**
 * Exibe um modal de confirmação customizado.
 * @param {string} title - O título do modal.
 * @param {string} message - A mensagem de confirmação.
 * @param {boolean} [isDanger=true] - Se o botão de confirmação deve ser vermelho (perigo).
 * @returns {Promise<boolean>} Resolve com 'true' se confirmado, 'false' se cancelado.
 */
export function showCustomConfirm(title, message, isDanger = true) {
    dom.confirmTitle.textContent = title;
    dom.confirmMessage.textContent = message;

    // Alterna as classes de cor do botão de confirmação
    dom.confirmBtnOk.classList.toggle('bg-red-500', isDanger);
    dom.confirmBtnOk.classList.toggle('hover:bg-red-600', isDanger);
    dom.confirmBtnOk.classList.toggle('bg-[var(--color-primary-600)]', !isDanger);
    dom.confirmBtnOk.classList.toggle('hover:bg-[var(--color-primary-700)]', !isDanger);

    dom.customConfirm.classList.remove('hidden');

    // Retorna uma Promise que será resolvida pelos botões do modal
    return new Promise((resolve) => {
        setState({ confirmResolve: resolve });
    });
}

/**
 * Inicializa os botões do modal de confirmação.
 */
export function initConfirmModal() {
    dom.confirmBtnOk.addEventListener('click', () => {
        const { confirmResolve } = getState();
        if (confirmResolve) confirmResolve(true);
        dom.customConfirm.classList.add('hidden');
    });

    dom.confirmBtnCancel.addEventListener('click', () => {
        const { confirmResolve } = getState();
        if (confirmResolve) confirmResolve(false);
        dom.customConfirm.classList.add('hidden');
    });
}

/**
 * Aplica ou remove a classe 'dark' do HTML.
 * @param {boolean} isDark - Se o modo escuro deve ser ativado.
 */
export function setDarkMode(isDark) {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('darkMode', isDark.toString());
}

/**
 * Verifica a preferência de dark mode do usuário e a aplica.
 */
export function checkDarkModePreference() {
    const userPrefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedPref = localStorage.getItem('darkMode');
    
    if (savedPref === 'true') {
        setDarkMode(true);
    } else if (savedPref === 'false') {
        setDarkMode(false);
    } else {
        setDarkMode(userPrefersDark); // Usa a preferência do sistema se nada estiver salvo
    }
}

/**
 * Gera uma paleta de 7 tons a partir de uma cor base e a aplica às variáveis CSS.
 * @param {string} baseHex - A cor base em formato hexadecimal (ex: #3b82f6).
 */
export function applyColorTheme(baseHex) {
    // Gera a paleta de cores
    const theme = {
        '--color-primary-50': tintOrShadeColor(baseHex, 90),
        '--color-primary-100': tintOrShadeColor(baseHex, 75),
        '--color-primary-400': tintOrShadeColor(baseHex, 30),
        '--color-primary-500': baseHex,
        '--color-primary-600': tintOrShadeColor(baseHex, -10),
        '--color-primary-700': tintOrShadeColor(baseHex, -20),
        '--color-primary-800': tintOrShadeColor(baseHex, -30),
    };
    
    // Aplica as cores às variáveis CSS :root
    const root = document.documentElement;
    for (const [key, value] of Object.entries(theme)) {
        root.style.setProperty(key, value);
    }
}

/**
 * Controla a visualização principal da aplicação (esconde e mostra modais).
 * @param {string} viewName - O nome da vista para ativar ('add', 'timer', 'settings', 'ranking', 'admin').
 */
export function switchView(viewName) {
    // Esconde todos os modais e remove o blur
    dom.viewTimer.classList.add('hidden');
    dom.viewTimer.classList.remove('active');
    dom.settingsModal.classList.add('hidden');
    dom.settingsModal.classList.remove('active');
    dom.rankingModal.classList.add('hidden');
    dom.rankingModal.classList.remove('active');
    dom.adminModal.classList.add('hidden');
    dom.adminModal.classList.remove('active');
    dom.adminUsersModal.classList.add('hidden');
    dom.adminUsersModal.classList.remove('active');
    dom.appContainer.classList.remove('app-container-blur');

    // Lógica para cada vista
    if (viewName === 'add') {
        // Vista principal (calendário)
        clearTimerStyles();
        dom.timerProgressBar.style.strokeDashoffset = 0;
    } else if (viewName === 'timer') {
        // Modal do Timer
        dom.viewTimer.classList.remove('hidden');
        setTimeout(() => {
            dom.appContainer.classList.add('app-container-blur');
            dom.viewTimer.classList.add('active');
        }, 10); // Pequeno delay para a animação de "fade-in"
    } else if (viewName === 'settings') {
        // Modal de Configurações
        dom.usernameMsg.classList.add('hidden');
        dom.passwordMsg.classList.add('hidden');
        dom.changeUsernameForm.reset();
        dom.changePasswordForm.reset();
        dom.settingsModal.classList.remove('hidden');
        setTimeout(() => {
            dom.appContainer.classList.add('app-container-blur');
            dom.settingsModal.classList.add('active');
        }, 10);
    } else if (viewName === 'ranking') {
        // Modal de Ranking
        renderRanking(); // Atualiza a lista antes de mostrar
        dom.rankingModal.classList.remove('hidden');
        setTimeout(() => {
            dom.appContainer.classList.add('app-container-blur');
            dom.rankingModal.classList.add('active');
        }, 10);
    }
}

/**
 * Mostra uma notificação (toast) de moedas ganhas.
 * @param {number} amount - A quantidade de moedas ganhas.
 */
export function showCoinNotification(amount) {
    let { toastTimeout } = getState();
    if (toastTimeout) clearTimeout(toastTimeout); // Cancela o toast anterior se houver
    
    dom.coinToastMessage.textContent = `Você ganhou ${amount} moedas!`;
    dom.coinToast.classList.remove('hidden');
    
    // Força o navegador a "reflow" (necessário para a animação)
    void dom.coinToast.offsetWidth; 
    
    dom.coinToast.classList.add('show');

    // Define um novo timeout para esconder o toast
    toastTimeout = setTimeout(() => {
        dom.coinToast.classList.remove('show');
        setTimeout(() => dom.coinToast.classList.add('hidden'), 500); // Espera a animação de "fade-out"
    }, 4000);
    setState({ toastTimeout });
}

/**
 * Limpa todas as classes de cor e pulsação do timer.
 */
export function clearTimerStyles() {
    dom.timerDisplay.classList.remove(
        'timer-text-color-green', 'timer-text-color-yellow', 'timer-text-color-red',
        'timer-pulse-red-text',
        'text-gray-900', 'dark:text-gray-100'
    );
    dom.timerDisplay.classList.add('text-gray-900', 'dark:text-gray-100');

    dom.timerProgressBar.classList.remove(
        'timer-stroke-color-green', 'timer-stroke-color-yellow', 'timer-stroke-color-red'
    );
}

/**
 * Atualiza a cor (texto e SVG) do timer com base no tempo restante.
 * @param {number} current - Segundos restantes.
 * @param {number} total - Segundos totais da sessão.
 */
export function updateTimerColor(current, total) {
    const percentage = (current / total) * 100;

    // Limpa classes de cor anteriores
    clearTimerStyles();

    if (percentage <= 20) { 
        // Vermelho e pulsando
        dom.timerDisplay.classList.add('timer-pulse-red-text');
        dom.timerProgressBar.classList.add('timer-stroke-color-red');
    } else if (percentage <= 50) { 
        // Amarelo
        dom.timerDisplay.classList.add('timer-text-color-yellow');
        dom.timerProgressBar.classList.add('timer-stroke-color-yellow');
    } else { 
        // Verde
        dom.timerDisplay.classList.add('timer-text-color-green');
        dom.timerProgressBar.classList.add('timer-stroke-color-green');
    }
}

/**
 * Aplica uma animação CSS ao grid do calendário e limpa-a.
 * @param {string} animationClass - A classe de animação (ex: 'calendar-fade-in').
 */
export function applyCalendarAnimation(animationClass) {
    // Remove classes de animação anteriores
    dom.calendarGrid.classList.remove('calendar-fade-in', 'calendar-slide-in-left', 'calendar-slide-in-right');
    
    // Força o navegador a "ver" a remoção da classe (reflow)
    void dom.calendarGrid.offsetWidth;
    
    // Adiciona a nova classe de animação
    dom.calendarGrid.classList.add(animationClass);
}

/**
 * (FUNÇÃO ADICIONADA QUE ESTAVA EM FALTA)
 * Atualiza os botões de visualização (Dia/Semana/Mês) para destacar o ativo.
 * @param {string} activeView - A vista ativa ('day', 'week', 'month').
 */
export function updateViewButtons(activeView) {
    dom.viewToggleDay.classList.toggle('active', activeView === 'day');
    dom.viewToggleWeek.classList.toggle('active', activeView === 'week');
    dom.viewToggleMonth.classList.toggle('active', activeView === 'month');
}

/**
 * Configura os listeners para as barras de pesquisa (filtros).
 */
export function initSearchToggles() {
    function setupSearchToggle(container, icon, input) {
        icon.addEventListener('click', () => {
            container.classList.add('active');
            input.focus();
        });
        
        input.addEventListener('focus', () => {
            container.classList.add('active');
        });

        // Otimização: Só fecha a barra de pesquisa se estiver vazia
        input.addEventListener('blur', () => {
            if (!input.value) { 
                container.classList.remove('active');
            }
        });
    }

    setupSearchToggle(dom.searchPendingContainer, dom.searchPendingIcon, dom.filterPendingInput);
    setupSearchToggle(dom.searchCompletedContainer, dom.searchCompletedIcon, dom.filterCompletedInput);
}