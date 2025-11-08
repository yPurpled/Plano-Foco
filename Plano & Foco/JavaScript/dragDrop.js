/**
 * Gestor de toda a lógica de arrastar e soltar (Drag and Drop).
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { renderAll } from './calendar.js';

/**
 * Lida com o início do arraste de um item da lista "Para Agendar".
 * @param {DragEvent} e - O evento de drag.
 */
function handleDragStartPending(e) {
    const target = e.target.closest('li[draggable="true"]');
    if (!target) return;
    
    e.dataTransfer.setData('text/plain', target.dataset.id);
    e.dataTransfer.setData('text/origin', 'pending');
    e.dataTransfer.effectAllowed = 'copyMove';
    // Adiciona um pequeno delay para o navegador "pegar" o item antes de aplicar a classe
    setTimeout(() => target.classList.add('dragging'), 0);
}

/**
 * Lida com o início do arraste de um item de DENTRO do calendário.
 * @param {DragEvent} e - O evento de drag.
 */
function handleDragStartCalendar(e) {
    const target = e.target.closest('.scheduled-item[draggable="true"]');
    if (!target) return;
    
    e.dataTransfer.setData('text/plain', target.dataset.id);
    e.dataTransfer.setData('text/origin', 'calendar');
    e.dataTransfer.effectAllowed = 'move';
    setTimeout(() => target.classList.add('dragging'), 0);
}

/**
 * Lida com o fim de QUALQUER arraste (limpa a classe .dragging).
 */
function handleDragEnd(e) {
    document.querySelectorAll('.dragging').forEach(el => el.classList.remove('dragging'));
}

/**
 * Lida com o evento 'dragover' (quando um item está sobre uma zona válida).
 * Adiciona a classe 'drag-over' para feedback visual.
 * @param {DragEvent} e - O evento de drag.
 */
export function handleDragOver(e) {
    e.preventDefault(); // Necessário para permitir o 'drop'
    
    const targetSlot = e.target.closest('.day-time-slot');
    const targetDay = e.target.closest('.calendar-day[data-date]');

    if (targetSlot) {
        targetSlot.classList.add('drag-over');
    } else if (targetDay) {
        targetDay.classList.add('drag-over');
    }
}

/**
 * Lida com o evento 'dragleave' (quando um item sai de uma zona).
 * Remove a classe 'drag-over'.
 * @param {DragEvent} e - O evento de drag.
 */
export function handleDragLeave(e) {
    const targetSlot = e.target.closest('.day-time-slot');
    const targetDay = e.target.closest('.calendar-day[data-date]');
    
    if (targetSlot) {
        targetSlot.classList.remove('drag-over');
    } else if (targetDay) {
        targetDay.classList.remove('drag-over');
    }
}

/**
 * Lida com o evento 'drop' (quando o item é solto).
 * Esta é a função principal que move ou agenda um item.
 * @param {DragEvent} e - O evento de drag.
 */
export function handleDrop(e) {
    e.preventDefault();
    
    const targetSlot = e.target.closest('.day-time-slot');
    const targetDay = e.target.closest('.calendar-day[data-date]');
    let targetDate = null;
    let targetTime = null;

    // 1. Identificar o alvo e limpar o feedback visual
    if (targetSlot) {
        targetSlot.classList.remove('drag-over');
        targetDate = targetSlot.dataset.date;
        targetTime = targetSlot.dataset.time; // ex: "09:00" ou "all-day"
    } else if (targetDay) {
        targetDay.classList.remove('drag-over');
        targetDate = targetDay.dataset.date;
        targetTime = null; // No modo Mês, o tempo é nulo (tratado como "all-day")
    }

    if (!targetDate) return; // Soltou num lugar inválido

    // 2. Obter dados do item arrastado
    const sessionId = parseInt(e.dataTransfer.getData('text/plain'));
    const origin = e.dataTransfer.getData('text/origin');
    
    const { sessions } = getState();

    if (origin === 'pending') {
        // --- Vindo da lista "Para Agendar" (Cria uma CÓPIA) ---
        const originalSession = sessions.find(s => s.id === sessionId);
        if (originalSession) {
            const newSession = {
                ...originalSession,
                id: Date.now(), // ID único para a cópia
                status: 'scheduled',
                summary: '',
                scheduledDate: targetDate,
                scheduledTime: targetTime
            };
            
            const newSessions = [...sessions, newSession];
            setState({ sessions: newSessions });
            saveUserData();
            renderAll(); // Atualiza tudo
        }
    } else if (origin === 'calendar') {
        // --- Vindo de dentro do Calendário (Move o item) ---
        const session = sessions.find(s => s.id === sessionId);
        if (session) {
            session.scheduledDate = targetDate;
            session.scheduledTime = targetTime;
            
            // Se foi movido de 'completed'/'warning', reseta o status
            if (session.status !== 'scheduled') {
                 session.status = 'scheduled'; 
                 session.summary = '';
            }
           
            setState({ sessions: [...sessions] }); // Força atualização do estado
            saveUserData();
            renderAll(); // Atualiza tudo
        }
    }
}

/**
 * Inicializa os listeners globais de drag-and-drop.
 */
export function initDragDrop() {
    // Listener para arrastar da lista de PENDENTES
    dom.pendingList.addEventListener('dragstart', handleDragStartPending);

    // Listener para arrastar de dentro do CALENDÁRIO
    dom.calendarGrid.addEventListener('dragstart', handleDragStartCalendar);
    
    // Listener global de 'dragend' para limpar a classe 'dragging'
    document.addEventListener('dragend', handleDragEnd);
}