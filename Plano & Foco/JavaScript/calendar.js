/**
 * Gestor de Calendário e Renderização
 * Responsável por desenhar as listas e o calendário (mês, semana, dia).
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { isTimeSlot } from './utils.js';
import { showCustomConfirm, applyCalendarAnimation, updateViewButtons } from './ui.js';
import { startSession } from './timer.js';

let currentDate = new Date();
let currentCalendarView = 'month'; // 'month', 'week', 'day'

/**
 * Renderiza TUDO: listas e calendário.
 */
export function renderAll() {
    renderPendingList();
    renderCompletedList();
    renderCalendar();
    renderScheduledItems();
}

/**
 * Aplica filtro e renderiza a lista de sessões pendentes.
 */
function renderPendingList() {
    const { sessions } = getState();
    const filterText = dom.filterPendingInput.value.toLowerCase();
    
    const pendingSessions = sessions.filter(s => s.status === 'pending')
                                    .filter(s => s.subject.toLowerCase().includes(filterText));
    
    dom.pendingList.innerHTML = ''; // Limpa a lista
    
    if (pendingSessions.length === 0) {
        dom.emptyPending.classList.remove('hidden');
        dom.pendingList.appendChild(dom.emptyPending);
    } else {
        dom.emptyPending.classList.add('hidden');
        const fragment = document.createDocumentFragment();
        pendingSessions.forEach(session => {
            const li = document.createElement('li');
            li.className = 'flex justify-between items-center p-3 bg-white rounded-lg shadow-sm border border-gray-200 dark:bg-gray-800 dark:border-gray-600 cursor-grab';
            li.setAttribute('draggable', 'true');
            li.dataset.id = session.id;
            
            li.innerHTML = `
                <div class="flex-1 min-w-0">
                    <span class="font-semibold text-gray-800 dark:text-gray-100 block truncate" title="${session.subject}">
                        ${session.subject}
                    </span>
                    <span class="text-sm text-gray-500 dark:text-gray-400 block">${session.duration} min</span>
                </div>
                <button data-id="${session.id}" class="delete-pending-btn" title="Excluir Matéria">&times;</button>
            `;
            fragment.appendChild(li);
        });
        dom.pendingList.appendChild(fragment);
    }
}

/**
 * Aplica filtro e renderiza a lista de sessões concluídas.
 */
function renderCompletedList() {
    const { sessions } = getState();
    const filterText = dom.filterCompletedInput.value.toLowerCase();

    const completedSessions = sessions.filter(s => 
        (s.status === 'completed' || s.status === 'warning') &&
        s.subject.toLowerCase().includes(filterText)
    );
    
    dom.completedList.innerHTML = ''; // Limpa a lista

    if (completedSessions.length === 0) {
        dom.emptyCompleted.classList.remove('hidden');
        dom.completedList.appendChild(dom.emptyCompleted);
    } else {
        dom.emptyCompleted.classList.add('hidden');
        const fragment = document.createDocumentFragment();
        completedSessions.forEach(session => {
            const li = document.createElement('li');
            
            let borderColor = 'border-gray-200 dark:border-gray-600';
            if (session.status === 'completed') {
                borderColor = 'border-green-400 dark:border-green-500';
            } else if (session.status === 'warning') {
                borderColor = 'border-yellow-400 dark:border-yellow-500';
            }
            
            li.className = `p-4 bg-white rounded-lg shadow-sm border ${borderColor} dark:bg-gray-800`;
            li.innerHTML = `
                <details>
                    <summary class="font-semibold text-lg text-gray-800 dark:text-gray-100 cursor-pointer">
                        ${session.subject} <span class="text-sm text-gray-500 dark:text-gray-400 font-normal">(${session.duration} min)</span>
                    </summary>
                    <div class="mt-3 pt-3 border-t dark:border-gray-600">
                        <h4 class="font-semibold mb-1 dark:text-gray-200">Resumo:</h4>
                        <p class="text-gray-700 dark:text-gray-300 whitespace-pre-wrap break-words">${session.summary || 'Nenhum resumo salvo.'}</p>
                        <button data-id="${session.id}" class="delete-completed-btn text-red-500 hover:text-red-700 dark:hover:text-red-400 mt-2 font-medium text-sm">
                            Excluir
                        </button>
                    </div>
                </details>
            `;
            fragment.appendChild(li);
        });
        dom.completedList.appendChild(fragment);
    }
}


/**
 * Renderiza o calendário (grid) baseado na visualização (mês, semana, dia).
 */
function renderCalendar() {
    dom.calendarGrid.innerHTML = '';
    currentDate.setHours(0, 0, 0, 0);
    
    updateCalendarHeader();
    
    if (currentCalendarView === 'month') {
        dom.calendarGrid.className = 'grid grid-cols-7 gap-1 flex-1 min-h-0';
        dom.calendarWeekdays.classList.remove('hidden');
        renderMonthView();
    } else if (currentCalendarView === 'week') {
        dom.calendarGrid.className = 'flex flex-col flex-1 min-h-0 overflow-y-auto p-2 gap-4';
        dom.calendarWeekdays.classList.add('hidden');
        renderWeekAgendaView(); 
    } else { // 'day'
        dom.calendarGrid.className = 'flex flex-col flex-1 min-h-0 overflow-y-auto p-2 gap-1';
        dom.calendarWeekdays.classList.add('hidden');
        renderDayView();
    }
}

/**
 * Atualiza o título do calendário (ex: "Novembro 2025").
 */
function updateCalendarHeader() {
    const options = { year: 'numeric' };
    if (currentCalendarView === 'month') {
        options.month = 'long';
    } else if (currentCalendarView === 'week') {
        options.month = 'long';
        options.day = 'numeric';
    } else { // 'day'
        options.month = 'long';
        options.day = 'numeric';
    }

    let title = currentDate.toLocaleDateString('pt-BR', options);
    title = title.charAt(0).toUpperCase() + title.slice(1);
    
    if (currentCalendarView === 'week') {
        const endOfWeek = new Date(currentDate);
        endOfWeek.setDate(currentDate.getDate() + 6);
        title = `${currentDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })} - ${endOfWeek.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}`;
    }

    dom.calendarTitle.textContent = title;
}

/**
 * Renderiza a visualização de MÊS.
 */
function renderMonthView() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const lastDate = new Date(year, month + 1, 0).getDate();
    const lastDayPrevMonth = new Date(year, month, 0).getDate();
    
    for (let i = firstDay; i > 0; i--) {
        const day = lastDayPrevMonth - i + 1;
        const dateStr = new Date(year, month - 1, day).toISOString().split('T')[0];
        dom.calendarGrid.appendChild(createDayCell(day, dateStr, true));
    }

    const todayStr = new Date().toISOString().split('T')[0];
    for (let i = 1; i <= lastDate; i++) {
        const dateStr = new Date(year, month, i).toISOString().split('T')[0];
        const isToday = (dateStr === todayStr);
        dom.calendarGrid.appendChild(createDayCell(i, dateStr, false, isToday));
    }

    const totalCells = (firstDay + lastDate) <= 35 ? 35 : 42;
    const remainingCells = totalCells - (firstDay + lastDate);
    for (let i = 1; i <= remainingCells; i++) {
        const dateStr = new Date(year, month + 1, i).toISOString().split('T')[0];
        dom.calendarGrid.appendChild(createDayCell(i, dateStr, true));
    }
}

/**
 * Renderiza a visualização de SEMANA (estilo Agenda).
 */
function renderWeekAgendaView() {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());

    const todayStr = new Date().toISOString().split('T')[0];

    for (let i = 0; i < 7; i++) {
        const day = new Date(startOfWeek);
        day.setDate(day.getDate() + i);
        const dateStr = day.toISOString().split('T')[0];
        const isToday = (dateStr === todayStr);

        const dayContainer = document.createElement('div');
        dayContainer.className = 'agenda-day-container';
        if (isToday) dayContainer.classList.add('today');

        const header = document.createElement('h4');
        header.className = 'agenda-day-header';
        let headerText = day.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'short' });
        header.textContent = headerText.charAt(0).toUpperCase() + headerText.slice(1);
        dayContainer.appendChild(header);

        createDaySlots(dateStr, dayContainer);
        
        dom.calendarGrid.appendChild(dayContainer);
    }
}

/**
 * Renderiza a visualização de DIA.
 */
function renderDayView() {
    const dateStr = currentDate.toISOString().split('T')[0];
    createDaySlots(dateStr, dom.calendarGrid);
}

/**
 * Helper: Cria os slots de "Dia Inteiro" e horários.
 */
function createDaySlots(dateStr, parentElement) {
    const allDaySlot = document.createElement('div');
    allDaySlot.className = 'day-time-slot all-day-slot';
    allDaySlot.dataset.date = dateStr;
    allDaySlot.dataset.time = 'all-day';
    allDaySlot.innerHTML = `
        <span class="slot-title-all-day">Dia Inteiro</span>
        <div class="slot-items"></div>
    `;
    parentElement.appendChild(allDaySlot);

    for (let i = 6; i <= 22; i++) {
        const timeStr = i.toString().padStart(2, '0') + ':00';
        
        const slot = document.createElement('div');
        slot.className = 'day-time-slot';
        slot.dataset.date = dateStr;
        slot.dataset.time = timeStr;

        slot.innerHTML = `
            <span class="slot-title">${timeStr}</span>
            <div class="slot-items"></div>
        `;
        parentElement.appendChild(slot);
    }
}

/**
 * Cria uma célula de dia para o calendário. (Usado APENAS pela Visão Mês)
 */
function createDayCell(day, dateStr, isOtherMonth = false, isToday = false) {
    const cell = document.createElement('div');
    cell.className = 'calendar-day';
    if (isOtherMonth) cell.classList.add('other-month');
    if (isToday) cell.classList.add('today');
    cell.dataset.date = dateStr;
    
    cell.innerHTML = `
        <span class="day-number">${day}</span>
        <div class="day-items"></div>
    `;
    return cell;
}

/**
 * Renderiza os itens agendados de forma síncrona.
 */
function renderScheduledItems() {
    dom.calendarGrid.querySelectorAll('.scheduled-item').forEach(item => item.remove());

    const { sessions } = getState();
    const displaySessions = sessions.filter(s => s.status !== 'pending');
    
    displaySessions.forEach(session => {
        const itemEl = createScheduledItemElement(session);
        const date = session.scheduledDate;
        const time = session.scheduledTime; 

        let container = null;

        if (currentCalendarView === 'day' || currentCalendarView === 'week') {
            let targetTime = 'all-day';
            if (isTimeSlot(time)) targetTime = time;
            
            container = dom.calendarGrid.querySelector(`[data-date="${date}"][data-time="${targetTime}"] .slot-items`);

        } else if (currentCalendarView === 'month') {
            container = dom.calendarGrid.querySelector(`[data-date="${date}"] .day-items`);
        }

        if (container) {
            container.appendChild(itemEl);
        }
    });
}

/**
 * Cria o elemento HTML para um item agendado no calendário.
 */
function createScheduledItemElement(session) {
    const item = document.createElement('div');
    item.className = 'scheduled-item scheduled-item-' + session.status;
    item.setAttribute('draggable', 'true');
    item.dataset.id = session.id;

    let timeText = '';
    if (isTimeSlot(session.scheduledTime)) {
        timeText = `(${session.scheduledTime})`;
    } else if (session.scheduledTime === 'all-day') {
        timeText = '(Dia Inteiro)';
    }

    item.innerHTML = `
        <div class="font-semibold truncate" title="${session.subject}">${session.subject}</div>
        <div class="text-xs text-gray-600 dark:text-gray-300">${session.duration} min ${timeText}</div>
    `;
    return item;
}


/**
 * Exclui permanentemente uma sessão AGENDADA (uma "cópia").
 */
export async function deleteScheduledSession(id) {
    const { sessions } = getState();
    const session = sessions.find(s => s.id === id);
    if (!session) return false;
    
    const confirmed = await showCustomConfirm(
        'Excluir Sessão Agendada',
        `Tem certeza que deseja excluir permanentemente "${session.subject}" (${session.status})? A matéria original continuará na lista "Para Agendar".`,
        true
    );
    
    if (confirmed) {
        setState({ sessions: sessions.filter(s => s.id !== id) });
        saveUserData();
        renderAll();
        return true;
    }
    return false;
}

/**
 * Exclui permanentemente uma sessão da lista "Para Agendar" (o "catálogo").
 */
async function deletePendingSession(id) {
    const { sessions } = getState();
    const session = sessions.find(s => s.id === id);
    if (!session) return;

    const confirmed = await showCustomConfirm(
        'Excluir Matéria',
        `Tem certeza que deseja excluir permanentemente "${session.subject}" da sua lista? Esta ação não pode ser desfeita.`,
        true
    );

    if (confirmed) {
        setState({ sessions: sessions.filter(s => s.id !== id) });
        saveUserData();
        renderAll();
    }
}

/**
 * Exclui permanentemente uma sessão concluída.
 */
async function deleteCompletedSession(id) {
    const confirmed = await showCustomConfirm(
        'Excluir Resumo',
        'Tem certeza que deseja excluir permanentemente esta sessão concluída e seu resumo?',
        true
    );

    if (confirmed) {
        const { sessions } = getState();
        setState({ sessions: sessions.filter(s => s.id !== id) });
        saveUserData();
        renderAll();
    }
}

/**
 * Lida com o clique no formulário de "Adicionar Matéria".
 */
function handleAddFormSubmit(e) {
    e.preventDefault();
    const subject = dom.subjectInput.value.trim();
    const minutes = parseInt(dom.minutesInput.value);

    if (subject && minutes > 0) {
        const newSession = {
            id: Date.now(),
            subject: subject,
            duration: minutes,
            summary: '',
            status: 'pending', 
            scheduledDate: null,
            scheduledTime: null
        };
        const { sessions } = getState();
        setState({ sessions: [...sessions, newSession] });
        saveUserData();
        renderPendingList();
        dom.addForm.reset();
    }
}

/**
 * Lida com cliques na lista de pendentes (deleção).
 */
function handlePendingListClick(e) {
    const deleteBtn = e.target.closest('.delete-pending-btn');
    if (deleteBtn) {
        const id = parseInt(deleteBtn.dataset.id);
        deletePendingSession(id);
    }
}

/**
 * Lida com cliques na lista de concluídos (deleção).
 */
function handleCompletedListClick(e) {
    const deleteBtn = e.target.closest('.delete-completed-btn');
    if (deleteBtn) {
        const id = parseInt(deleteBtn.dataset.id);
        deleteCompletedSession(id);
    }
}

/**
 * Lida com cliques nos botões de navegação (anterior/próximo).
 */
function handleNavClick(direction) {
    if (currentCalendarView === 'month') {
        currentDate.setMonth(currentDate.getMonth() + direction);
    } else if (currentCalendarView === 'week') {
        currentDate.setDate(currentDate.getDate() + (direction * 7));
    } else { // 'day'
        currentDate.setDate(currentDate.getDate() + direction);
    }
    renderAll();
    applyCalendarAnimation(direction === 1 ? 'calendar-slide-in-right' : 'calendar-slide-in-left');
}

/**
 * Lida com cliques nos botões de visualização (dia/semana/mês).
 */
function handleViewToggleClick(view) {
    currentCalendarView = view;
    updateViewButtons(view);
    renderAll();
    applyCalendarAnimation('calendar-fade-in');
}

/**
 * Lida com cliques no grid do calendário (para iniciar uma sessão).
 */
function handleCalendarClick(e) {
    const item = e.target.closest('.scheduled-item');
    if (item && !item.classList.contains('dragging')) {
        const id = parseInt(item.dataset.id);
        startSession(id);
    }
}

/**
 * Inicializa todos os listeners de eventos do calendário.
 */
export function initCalendar() {
    dom.addForm.addEventListener('submit', handleAddFormSubmit);
    dom.pendingList.addEventListener('click', handlePendingListClick);
    dom.completedList.addEventListener('click', handleCompletedListClick);
    
    dom.prevBtn.addEventListener('click', () => handleNavClick(-1));
    dom.nextBtn.addEventListener('click', () => handleNavClick(1));
    
    dom.viewToggleDay.addEventListener('click', () => handleViewToggleClick('day'));
    dom.viewToggleWeek.addEventListener('click', () => handleViewToggleClick('week'));
    dom.viewToggleMonth.addEventListener('click', () => handleViewToggleClick('month'));

    dom.calendarGrid.addEventListener('click', handleCalendarClick);

    // Filtros
    dom.filterPendingInput.addEventListener('input', renderPendingList);
    dom.filterCompletedInput.addEventListener('input', renderCompletedList);
    
    // CORREÇÃO: A linha initDragDrop() foi removida daqui.
}