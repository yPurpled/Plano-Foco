/**
 * Gestor de toda a lógica do Painel de Administrador.
 * (Inclui correção de bugs, otimizações e substituição de 'alert()').
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData, saveAdminSettings } from './state.js';
import { switchView, showCustomConfirm } from './ui.js';
import { updateCoinDisplay } from './gamification.js';

/**
 * Atualiza o indicador "Modo Admin Ativado" no calendário.
 */
export function updateAdminIndicator() {
    const { adminSettings } = getState();
    dom.adminModeIndicator.classList.toggle('hidden', !adminSettings.masterAdminMode);
}

/**
 * Abre o modal de Configurações do Admin.
 */
function openAdminModal() {
    const { adminSettings } = getState();
    
    // Carrega as configurações salvas nos campos
    dom.adminMasterToggle.checked = adminSettings.masterAdminMode;
    dom.adminSpamToggle.checked = adminSettings.checkSpam;
    dom.adminMinMinutesToggle.checked = adminSettings.checkMinMinutes;
    dom.adminWordGoalInput.value = adminSettings.wordGoal;
    dom.adminMinMinutesInput.value = adminSettings.minMinutesForCoins;
    
    // Mostra o modal de Configurações Admin
    dom.adminModal.classList.remove('hidden');
    setTimeout(() => {
        dom.appContainer.classList.add('app-container-blur');
        dom.adminModal.classList.add('active');
    }, 10);
}

/**
 * Fecha o modal de Configurações do Admin e volta para o app.
 */
function closeAdminModal() {
    dom.adminModal.classList.add('hidden');
    dom.adminModal.classList.remove('active');
    // Garante que o modal de usuários também feche
    dom.adminUsersModal.classList.add('hidden');
    dom.adminUsersModal.classList.remove('active');
    
    switchView('add'); // Volta para a tela principal
}

/**
 * Abre o modal de Gerenciamento de Usuários (a partir do modal admin).
 */
function openAdminUsersModal() {
    populateAdminUserList(); // Carrega a lista de usuários
    
    // Esconde o modal de config, mostra o de usuários
    dom.adminModal.classList.remove('active');
    dom.adminUsersModal.classList.remove('hidden');
    setTimeout(() => {
        dom.adminModal.classList.add('hidden');
        dom.adminUsersModal.classList.add('active');
    }, 300); // Espera a animação de "saída" do outro modal
}

/**
 * Fecha o modal de Usuários e volta para o modal de Configurações.
 */
function closeAdminUsersModal() {
    // Esconde o modal de usuários, mostra o de config
    dom.adminUsersModal.classList.remove('active');
    dom.adminModal.classList.remove('hidden');
    setTimeout(() => {
        dom.adminUsersModal.classList.add('hidden');
        dom.adminModal.classList.add('active');
    }, 300);
}

/**
 * Salva as configurações do admin no estado e no localStorage.
 */
function handleSaveAdminSettings() {
    const { adminSettings } = getState();
    
    adminSettings.masterAdminMode = dom.adminMasterToggle.checked;
    adminSettings.checkSpam = dom.adminSpamToggle.checked;
    adminSettings.checkMinMinutes = dom.adminMinMinutesToggle.checked;
    adminSettings.wordGoal = parseInt(dom.adminWordGoalInput.value) || 50;
    adminSettings.minMinutesForCoins = parseInt(dom.adminMinMinutesInput.value) || 15;
    
    setState({ adminSettings: { ...adminSettings } });
    saveAdminSettings();
    updateAdminIndicator();

    // Feedback visual
    dom.saveAdminSettingsBtn.textContent = 'Salvo!';
    dom.saveAdminSettingsBtn.classList.add('bg-green-600');
    setTimeout(() => {
        dom.saveAdminSettingsBtn.textContent = 'Salvar Configurações';
        dom.saveAdminSettingsBtn.classList.remove('bg-green-600');
    }, 2000);
}

/**
 * Popula a lista de usuários no modal de admin.
 */
function populateAdminUserList() {
    const { allUsers } = getState();
    dom.adminUserList.innerHTML = '';
    
    // Otimização: Usar DocumentFragment para adicionar todos os LIs de uma vez
    const fragment = document.createDocumentFragment();
    
    Object.keys(allUsers).forEach(username => {
        const user = allUsers[username];
        const li = document.createElement('li');
        li.className = 'admin-user-item';
        
        li.innerHTML = `
            <div class="flex-1 min-w-40">
                <div class="font-semibold dark:text-white truncate" title="${user.fullName}">${user.fullName}</div>
                <div class="text-sm text-gray-600 dark:text-gray-400">(${username})</div>
            </div>
            <div class="flex items-center gap-2">
                <label class="text-sm font-medium dark:text-gray-300">Moedas:</label>
                <input type="number" value="${user.coins || 0}" data-username="${username}"
                       class="admin-coins-input w-24 p-2 border rounded dark:bg-gray-800 dark:border-gray-600">
            </div>
            <div class="flex gap-2">
                <button data-username="${username}"
                        class="admin-save-coins-btn px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium">
                    Salvar
                </button>
                <button data-username="${username}"
                        class="admin-delete-user-btn px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium">
                    Excluir
                </button>
            </div>
        `;
        fragment.appendChild(li);
    });
    
    dom.adminUserList.appendChild(fragment); // Adiciona tudo ao DOM de uma só vez
}

/**
 * Lida com cliques na lista de usuários (Salvar moedas ou Excluir).
 */
async function handleAdminUserListClick(e) {
    const saveBtn = e.target.closest('.admin-save-coins-btn');
    const deleteBtn = e.target.closest('.admin-delete-user-btn');
    const { allUsers, loggedInUser } = getState();

    if (saveBtn) {
        const username = saveBtn.dataset.username;
        const input = dom.adminUserList.querySelector(`input[data-username="${username}"]`);
        const newCoins = parseInt(input.value);

        if (!isNaN(newCoins) && allUsers[username]) {
            allUsers[username].coins = newCoins;
            setState({ allUsers: { ...allUsers } });
            localStorage.setItem('planoFocoUsers_v4', JSON.stringify(allUsers));
            
            if(username === loggedInUser) updateCoinDisplay();
            
            saveBtn.textContent = 'Salvo!';
            saveBtn.classList.add('bg-green-600');
            setTimeout(() => {
                saveBtn.textContent = 'Salvar';
                saveBtn.classList.remove('bg-green-600');
            }, 2000);
        }
    }

    if (deleteBtn) {
        const username = deleteBtn.dataset.username;
        if (username === loggedInUser) {
            // Correção: Usa o modal customizado em vez de 'alert'
            await showCustomConfirm('Ação Inválida', 'Você não pode excluir o usuário que está logado no momento.', false);
            return;
        }

        const confirmed = await showCustomConfirm(
            'Excluir Usuário',
            `Tem certeza que deseja excluir ${username}? Esta ação é permanente.`,
            true
        );

        if (confirmed && allUsers[username]) {
            delete allUsers[username];
            setState({ allUsers: { ...allUsers } });
            localStorage.setItem('planoFocoUsers_v4', JSON.stringify(allUsers));
            populateAdminUserList(); // Atualiza a lista
        }
    }
}

/**
 * Lida com a adição de um novo usuário pelo formulário admin.
 */
async function handleAdminAddUser(e) {
    e.preventDefault();
    const fullName = dom.adminAddUserForm.querySelector('#admin-new-fullname').value.trim();
    const username = dom.adminAddUserForm.querySelector('#admin-new-username').value.trim().toLowerCase();
    
    // --- CORREÇÃO DE BUG ---
    // O '.playbook_replace' foi removido.
    const password = dom.adminAddUserForm.querySelector('#admin-new-password').value;
    // ---------------------
    
    const { allUsers } = getState();

    // Correção: Usa o modal customizado em vez de 'alert'
    if (!fullName || !username || !password) {
        await showCustomConfirm('Erro', 'Todos os campos são obrigatórios.', false);
        return;
    }
    if (allUsers[username]) {
        await showCustomConfirm('Erro', 'Este nome de usuário já existe.', false);
        return;
    }

    allUsers[username] = {
        fullName: fullName,
        password: password,
        sessions: [],
        themeColor: '#2563eb',
        coins: 0,
        completedToday: {}
    };
    
    setState({ allUsers: { ...allUsers } });
    localStorage.setItem('planoFocoUsers_v4', JSON.stringify(allUsers));
    
    populateAdminUserList(); // Atualiza a lista
    dom.adminAddUserForm.reset();
}

/**
 * Inicializa os listeners do painel de admin.
 */
export function initAdmin() {
    // Atalho de teclado para abrir o admin (Ctrl + Shift + E)
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey && e.shiftKey && e.key === 'E') {
            e.preventDefault();
            openAdminModal();
        }
    });

    // Botões de fechar
    dom.closeAdminBtn.addEventListener('click', closeAdminModal);
    dom.closeAdminUsersBtn.addEventListener('click', closeAdminUsersModal);
    
    // Botão para abrir modal de usuários
    dom.showAdminUsersBtn.addEventListener('click', openAdminUsersModal);

    // Botão de salvar configurações
    dom.saveAdminSettingsBtn.addEventListener('click', handleSaveAdminSettings);

    // Lista de usuários
    dom.adminUserList.addEventListener('click', handleAdminUserListClick);
    dom.adminAddUserForm.addEventListener('submit', handleAdminAddUser);
}