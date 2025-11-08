/**
 * Gestor do fluxo de autenticação: login, registo e logout.
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { applyColorTheme } from './ui.js';

// Funções de dependência que serão injetadas pelo main.js
// Isto evita importações circulares (ex: auth -> calendar -> auth)
let dependencyRenderAll = () => {};
let dependencyUpdateCoinDisplay = () => {};
let dependencyUpdateAdminIndicator = () => {};

/**
 * Prepara o módulo de autenticação injetando dependências externas.
 * @param {object} dependencies
 * @param {function} dependencies.renderAll - Função para renderizar o calendário.
 * @param {function} dependencies.updateCoinDisplay - Função para atualizar moedas.
 * @param {function} dependencies.updateAdminIndicator - Função para mostrar o aviso de admin.
 */
export function injectAuthDependencies(dependencies) {
    dependencyRenderAll = dependencies.renderAll;
    dependencyUpdateCoinDisplay = dependencies.updateCoinDisplay;
    dependencyUpdateAdminIndicator = dependencies.updateAdminIndicator;
}

/**
 * Configura os botões que alternam entre os formulários de login e registo.
 */
function setupAuthToggles() {
    dom.showRegisterBtn.addEventListener('click', () => {
        dom.loginForm.classList.add('hidden');
        dom.registerForm.classList.remove('hidden');
        dom.loginError.classList.add('hidden');
    });

    dom.showLoginBtn.addEventListener('click', () => {
        dom.loginForm.classList.remove('hidden');
        dom.registerForm.classList.add('hidden');
        dom.registerError.classList.add('hidden');
    });
}

/**
 * Executa as ações de login bem-sucedido.
 * @param {string} username - O username do usuário.
 * @param {object} userData - Os dados do usuário.
 */
function loginSuccess(username, userData) {
    // Define o estado global
    setState({ 
        loggedInUser: username, 
        sessions: userData.sessions || [] 
    });
    
    // Garante que dados de gamificação existem no objeto do usuário
    if (userData.coins === undefined) userData.coins = 0;
    if (userData.completedToday === undefined) userData.completedToday = {};
    
    // UI de Boas-vindas
    const firstName = userData.fullName.split(' ')[0];
    dom.welcomeMessage.textContent = `Olá, ${firstName}!`;
    
    // Troca a tela de autenticação para a aplicação principal
    dom.authContainer.classList.add('hidden');
    dom.appContainer.classList.remove('hidden');

    // Aplica o tema de cor salvo pelo usuário
    const savedColor = userData.themeColor || '#2563eb';
    dom.colorThemePicker.value = savedColor;
    applyColorTheme(savedColor);
    
    // Atualiza a UI da aplicação (através das dependências injetadas)
    dependencyUpdateCoinDisplay();
    dependencyRenderAll();
    dependencyUpdateAdminIndicator();
}

/**
 * Lida com o envio do formulário de registo.
 * @param {Event} e - O evento de submit.
 */
function handleRegister(e) {
    e.preventDefault();
    const fullName = dom.registerForm.querySelector('#register-fullname').value.trim();
    const username = dom.registerForm.querySelector('#register-username').value.trim().toLowerCase();
    const password = dom.registerForm.querySelector('#register-password').value;

    if (!fullName || !username || !password) {
        dom.registerError.textContent = 'Todos os campos são obrigatórios.';
        dom.registerError.classList.remove('hidden');
        return;
    }

    const { allUsers } = getState();
    if (allUsers[username]) {
        dom.registerError.textContent = 'Este nome de usuário já existe.';
        dom.registerError.classList.remove('hidden');
        return;
    }

    // Cria o novo usuário
    // ATENÇÃO: Segurança - A palavra-passe está a ser guardada em texto puro.
    allUsers[username] = {
        fullName: fullName,
        password: password, 
        sessions: [],
        themeColor: '#2563eb',
        coins: 0,
        completedToday: {}
    };
    
    // Salva o novo objeto de usuários e faz login
    setState({ allUsers });
    localStorage.setItem('planoFocoUsers_v4', JSON.stringify(allUsers)); // Salva o novo usuário na lista
    loginSuccess(username, allUsers[username]); // Faz login automaticamente
}

/**
 * Lida com o envio do formulário de login.
 * @param {Event} e - O evento de submit.
 */
function handleLogin(e) {
    e.preventDefault();
    const username = dom.loginForm.querySelector('#login-username').value.trim().toLowerCase();
    const password = dom.loginForm.querySelector('#login-password').value;

    const { allUsers } = getState();
    const user = allUsers[username];

    // ATENÇÃO: Verificação de palavra-passe em texto puro.
    if (user && user.password === password) {
        loginSuccess(username, user);
    } else {
        dom.loginError.textContent = 'Nome de usuário ou senha incorretos.';
        dom.loginError.classList.remove('hidden');
    }
}

/**
 * Lida com o logout do usuário.
 */
function handleLogout() {
    // Reseta o estado global
    setState({ loggedInUser: null, sessions: [] });
    
    // Reseta os formulários de autenticação
    dom.loginForm.reset();
    dom.registerForm.reset();
    dom.loginError.classList.add('hidden');
    dom.registerError.classList.add('hidden');

    // Troca a tela da aplicação para a de autenticação
    dom.authContainer.classList.remove('hidden');
    dom.appContainer.classList.add('hidden');
}

/**
 * Inicializa todos os listeners de autenticação.
 */
export function initAuth() {
    setupAuthToggles();
    dom.registerForm.addEventListener('submit', handleRegister);
    dom.loginForm.addEventListener('submit', handleLogin);
    dom.logoutBtn.addEventListener('click', handleLogout);
}