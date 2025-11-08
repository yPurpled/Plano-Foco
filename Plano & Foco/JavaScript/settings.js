/**
 * Gestor do modal de Configurações: aparência e dados da conta.
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { switchView, setDarkMode, applyColorTheme } from './ui.js';

/**
 * Lida com a submissão do formulário de mudança de nome de utilizador.
 */
function handleChangeUsername(e) {
    e.preventDefault();
    const newUsername = dom.changeUsernameForm.querySelector('#new-username').value.trim().toLowerCase();
    const currentPassword = dom.changeUsernameForm.querySelector('#username-current-password').value;
    
    let { loggedInUser, allUsers } = getState();
    const user = allUsers[loggedInUser];

    // Limpa mensagens de feedback
    dom.usernameMsg.classList.remove('text-red-500', 'text-green-500');
    dom.usernameMsg.classList.add('hidden');

    // --- Validações ---
    if (user.password !== currentPassword) {
        dom.usernameMsg.textContent = 'Palavra-passe atual incorreta.';
        dom.usernameMsg.classList.add('text-red-500');
        dom.usernameMsg.classList.remove('hidden');
        return;
    }
    if (!newUsername) {
        dom.usernameMsg.textContent = 'Novo nome de utilizador não pode estar em branco.';
        dom.usernameMsg.classList.add('text-red-500');
        dom.usernameMsg.classList.remove('hidden');
        return;
    }
    if (newUsername === loggedInUser) {
        dom.usernameMsg.textContent = 'Este já é o seu nome de utilizador.';
        dom.usernameMsg.classList.add('text-red-500');
        dom.usernameMsg.classList.remove('hidden');
        return;
    }
    if (allUsers[newUsername]) {
        dom.usernameMsg.textContent = 'Este nome de utilizador já está em uso.';
        dom.usernameMsg.classList.add('text-red-500');
        dom.usernameMsg.classList.remove('hidden');
        return;
    }

    // --- Sucesso ---
    // Move os dados do utilizador para a nova "chave" (novo username)
    const userData = allUsers[loggedInUser];
    delete allUsers[loggedInUser]; // Remove o username antigo
    
    loggedInUser = newUsername; // Define o novo username como o logado
    allUsers[loggedInUser] = userData; // Adiciona os dados ao novo username
    
    setState({ loggedInUser, allUsers: { ...allUsers } });
    saveUserData(); // Salva o objeto 'allUsers' atualizado

    dom.usernameMsg.textContent = 'Nome de utilizador alterado com sucesso!';
    dom.usernameMsg.classList.add('text-green-500');
    dom.usernameMsg.classList.remove('hidden');
    dom.changeUsernameForm.reset();
}

/**
 * Lida com a submissão do formulário de mudança de palavra-passe.
 */
function handleChangePassword(e) {
    e.preventDefault();
    const currentPassword = dom.changePasswordForm.querySelector('#password-current').value;
    const newPassword = dom.changePasswordForm.querySelector('#password-new').value;
    
    const { loggedInUser, allUsers } = getState();
    const user = allUsers[loggedInUser];

    // Limpa mensagens
    dom.passwordMsg.classList.remove('text-red-500', 'text-green-500');
    dom.passwordMsg.classList.add('hidden');

    // --- Validações ---
    if (user.password !== currentPassword) {
        dom.passwordMsg.textContent = 'Palavra-passe atual incorreta.';
        dom.passwordMsg.classList.add('text-red-500');
        dom.passwordMsg.classList.remove('hidden');
        return;
    }
    if (newPassword.length < 1) {
        dom.passwordMsg.textContent = 'Nova palavra-passe não pode estar em branco.';
        dom.passwordMsg.classList.add('text-red-500');
        dom.passwordMsg.classList.remove('hidden');
        return;
    }

    // --- Sucesso ---
    // ATENÇÃO: Risco de segurança. A palavra-passe é guardada em texto puro.
    user.password = newPassword; 
    setState({ allUsers: { ...allUsers } });
    saveUserData();

    dom.passwordMsg.textContent = 'Palavra-passe alterada com sucesso!';
    dom.passwordMsg.classList.add('text-green-500');
    dom.passwordMsg.classList.remove('hidden');
    dom.changePasswordForm.reset();
}

/**
 * Inicializa os listeners do modal de Configurações.
 */
export function initSettings() {
    // Abrir/Fechar
    dom.settingsBtn.addEventListener('click', () => switchView('settings'));
    dom.closeSettingsBtn.addEventListener('click', () => switchView('add'));

    // Aparência
    dom.settingsDarkModeToggle.addEventListener('click', () => {
        const isCurrentlyDark = document.documentElement.classList.contains('dark');
        setDarkMode(!isCurrentlyDark);
    });
    
    dom.colorThemePicker.addEventListener('input', (e) => {
        const newColor = e.target.value;
        applyColorTheme(newColor);
        
        // Salva a cor no perfil do utilizador
        const { loggedInUser, allUsers } = getState();
        if (loggedInUser && allUsers[loggedInUser]) {
            allUsers[loggedInUser].themeColor = newColor;
            setState({ allUsers: { ...allUsers } });
            saveUserData();
        }
    });

    // Conta
    dom.changeUsernameForm.addEventListener('submit', handleChangeUsername);
    dom.changePasswordForm.addEventListener('submit', handleChangePassword);
}