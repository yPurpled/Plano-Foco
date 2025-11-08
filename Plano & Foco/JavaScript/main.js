/**
 * Ponto de entrada principal da aplicação.
 * Importa todos os módulos, injeta dependências e inicializa os listeners.
 */

// Importações dos Módulos
import * as dom from './dom.js';
import * as utils from './utils.js';
import { getState } from './state.js';
import { checkDarkModePreference, initConfirmModal, initSearchToggles, applyColorTheme } from './ui.js';
import { initAuth, injectAuthDependencies } from './auth.js';
import { initCalendar, renderAll, deleteScheduledSession } from './calendar.js'; // <-- Importado aqui
import { initDragDrop } from './dragDrop.js';
import { initTimer, injectTimerDependencies } from './timer.js'; // <-- Importado aqui
import { initGamification, updateCoinDisplay } from './gamification.js';
import { initSettings } from './settings.js';
import { initAdmin, updateAdminIndicator } from './admin.js';

/**
 * Função principal que é executada quando o DOM está pronto.
 */
function main() {
    // 1. Configura a UI inicial
    const { allUsers } = getState();
    const defaultColor = allUsers[Object.keys(allUsers)[0]]?.themeColor || '#2563eb';
    applyColorTheme(defaultColor);
    checkDarkModePreference();
    initSearchToggles();
    initConfirmModal();
    
    // 2. Injeta Dependências (para quebrar ciclos de importação)
    
    // Injeta funções no auth.js
    injectAuthDependencies({
        renderAll,
        updateCoinDisplay,
        updateAdminIndicator
    });
    
    // Injeta funções do calendar.js no timer.js (CORREÇÃO DO BUG 2)
    injectTimerDependencies({
        renderAll,
        deleteScheduledSession
    });
    
    // 3. Inicializa todos os módulos (adiciona os listeners)
    initAuth();
    initCalendar();
    initDragDrop();
    initTimer();
    initGamification();
    initSettings();
    initAdmin();
}

// Executa a função 'main' assim que o HTML for totalmente carregado
document.addEventListener('DOMContentLoaded', main);