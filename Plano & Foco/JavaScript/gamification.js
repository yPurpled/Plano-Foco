/**
 * Lógica de gamificação: concessão de moedas e renderização do ranking.
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { switchView, showCoinNotification } from './ui.js';
import { getTodayDateString, countWords } from './utils.js'; // Funções de utilidade

/**
 * Atualiza o display de moedas na UI principal.
 */
export function updateCoinDisplay() {
    const { loggedInUser, allUsers } = getState();
    if (loggedInUser && allUsers[loggedInUser]) {
        dom.coinDisplayCount.textContent = allUsers[loggedInUser].coins || 0;
    }
}

/**
 * Calcula e concede moedas por uma sessão concluída.
 * @param {object} session - A sessão que foi concluída.
 * @param {string} summaryText - O resumo escrito pelo usuário.
 */
export function awardCoins(session, summaryText) {
    const { adminSettings, loggedInUser, allUsers } = getState();
    
    // 1. Modo Admin não ganha moedas
    if (adminSettings.masterAdminMode) return;
    
    const minSessionDuration = adminSettings.minMinutesForCoins;
    const minWords = adminSettings.wordGoal;
    
    // 2. Duração mínima (se a verificação estiver ativa)
    if (adminSettings.checkMinMinutes && session.duration < minSessionDuration) {
        return; // Tempo insuficiente
    }

    const today = getTodayDateString(); // Importado de utils.js
    const user = allUsers[loggedInUser];
    
    // Garante que o objeto de rastreamento exista
    if (!user.completedToday) {
        user.completedToday = {};
    }
    
    const lastCompletionDate = user.completedToday[session.subject];

    // 3. Verifica se já foi completada hoje
    if (lastCompletionDate === today) {
        return; // Já ganhou moedas por esta matéria hoje
    }

    // --- Cálculo de Moedas ---
    let coinsEarned = 0;
    
    // 4. Recompensa base
    coinsEarned += 30; // Recompensa base por sessão

    // 5. Bônus por tempo extra
    const extraTime = session.duration - minSessionDuration;
    if (extraTime > 0) {
        coinsEarned += extraTime; // 1 moeda por minuto extra
    }

    // 6. Bônus por resumo (contagem de palavras)
    const wordCount = countWords(summaryText); // Importado de utils.js
    const extraWords = wordCount - minWords;
    if (extraWords > 0) {
        const summaryBonus = Math.floor(extraWords / 5); // 1 moeda a cada 5 palavras extras
        coinsEarned += summaryBonus;
    }
    
    // 7. Conceder moedas e atualizar rastreamento
    user.coins += coinsEarned;
    user.completedToday[session.subject] = today;
    
    setState({ allUsers: { ...allUsers } });
    saveUserData();
    
    // 8. Mostrar notificação e atualizar UI
    showCoinNotification(coinsEarned);
    updateCoinDisplay();
}

/**
 * Renderiza a lista de usuários no modal de Ranking.
 */
export function renderRanking() {
    const { allUsers, loggedInUser } = getState();
    dom.rankingList.innerHTML = '';
    
    // Transforma o objeto 'allUsers' num array para ordenar
    const sortedUsers = Object.entries(allUsers).map(([username, data]) => ({
        username: username,
        fullName: data.fullName,
        coins: data.coins || 0
    }));

    // Ordena por moedas (maior primeiro)
    sortedUsers.sort((a, b) => b.coins - a.coins);
    
    if (sortedUsers.length === 0) {
        dom.rankingList.innerHTML = '<li class="text-center text-gray-500 dark:text-gray-400">Nenhum usuário no ranking ainda.</li>';
        return;
    }

    const fragment = document.createDocumentFragment();
    sortedUsers.forEach((user, index) => {
        const li = document.createElement('li');
        li.className = 'ranking-item';
        
        // Destaca o usuário logado
        if (user.username === loggedInUser) {
            li.classList.add('current-user');
        }
        
        li.innerHTML = `
            <span class="rank">#${index + 1}</span>
            <span class="name truncate" title="${user.fullName} (${user.username})">
                ${user.fullName} (${user.username})
            </span>
            <span class="coins flex items-center justify-end flex-shrink-0">
                ${user.coins}
                <svg class="h-5 w-5 ml-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                     <path stroke-linecap="round" stroke-linejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375" />
                </svg>
            </span>
        `;
        fragment.appendChild(li);
    });
    dom.rankingList.appendChild(fragment);
}

/**
 * Inicializa os listeners do modal de ranking.
 */
export function initGamification() {
    dom.rankingBtn.addEventListener('click', () => switchView('ranking'));
    dom.closeRankingBtn.addEventListener('click', () => switchView('add'));
}