/**
 * Lógica do modal do Timer: contagem, validação de resumo e conclusão.
 * (Corrigido para quebrar o ciclo de importação com calendar.js)
 */

import * as dom from './dom.js';
import { getState, setState, saveUserData } from './state.js';
import { switchView, showCustomConfirm, clearTimerStyles, updateTimerColor } from './ui.js';
// REMOVIDO: import { deleteScheduledSession, renderAll } from './calendar.js';
import { awardCoins } from './gamification.js';
import { countWords, isGibberish, formatTime } from './utils.js';

// Constantes locais
const ALARM_SOUND_URL = 'data:audio/wav;base64,UklGRl9vT19XQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YU' + 'QAAAAHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHAAcHA';
const CIRCUMFERENCE = 2 * Math.PI * 45; // 282.7433...
let alarmSound = null; // Otimização: será carregado apenas uma vez

// --- Placeholders para Dependências Injetadas ---
// Estas funções serão "entregues" pelo main.js para quebrar o ciclo.
let dependencyDeleteScheduledSession = async () => { 
    console.error("Dependência 'deleteScheduledSession' não injetada no timer.js"); 
    return false; 
};
let dependencyRenderAll = () => {
    console.error("Dependência 'renderAll' não injetada no timer.js");
};

/**
 * Permite que o main.js "injete" as funções do calendar.js.
 */
export function injectTimerDependencies(dependencies) {
    dependencyDeleteScheduledSession = dependencies.deleteScheduledSession;
    dependencyRenderAll = dependencies.renderAll;
}

/**
 * Pergunta ao utilizador se ele quer re-estudar uma sessão concluída.
 */
async function resetCompletedSession(id) {
    const confirmed = await showCustomConfirm(
        'Re-estudar Sessão',
        'Esta sessão já foi concluída. Deseja re-agendá-la para estudar novamente?',
        false 
    );
    if (confirmed) {
        const { sessions } = getState();
        const session = sessions.find(s => s.id === id);
        if(session) {
            session.status = 'scheduled';
            session.summary = '';
            setState({ sessions: [...sessions] });
            saveUserData();
            dependencyRenderAll(); // <-- USA A DEPENDÊNCIA
        }
    }
}

/**
 * Inicia uma sessão de estudo no temporizador.
 */
export function startSession(id) {
    const { sessions, adminSettings } = getState();
    const session = sessions.find(s => s.id === id);
    
    if (session && (session.status === 'completed' || session.status === 'warning')) {
         resetCompletedSession(id);
         return;
    }

    if (session && session.status === 'scheduled') {
        if (!alarmSound) {
            alarmSound = new Audio(ALARM_SOUND_URL);
            alarmSound.volume = 0.5;
        }

        const timeLeft = session.duration * 60;
        setState({
            activeSessionId: session.id,
            timeLeftInSeconds: timeLeft,
            totalSessionTimeInSeconds: timeLeft
        });
        
        dom.timerModalTitle.textContent = 'Estudando agora:';
        dom.timerSubject.textContent = session.subject;
        dom.timerSubject.title = session.subject;
        dom.timerDisplay.textContent = formatTime(timeLeft);
        dom.timerSummaryTextarea.value = session.summary || ''; 
        dom.timerSummaryTextarea.placeholder = `Escreva aqui os pontos principais (objetivo: ${adminSettings.wordGoal}+ palavras)...`;

        clearTimerStyles();
        dom.timerProgressBar.style.strokeDashoffset = 0;
        updateTimerColor(timeLeft, timeLeft); 
        validateSummary();

        dom.timerRunningButtons.forEach(btn => btn.classList.remove('hidden'));
        dom.timerFinishedButtons.forEach(btn => btn.classList.add('hidden'));
        dom.saveTimerSummaryBtn.disabled = true;

        switchView('timer');
        
        let { timerInterval } = getState();
        if (timerInterval) clearInterval(timerInterval);
        timerInterval = setInterval(updateTimer, 1000);
        setState({ timerInterval });
    }
}

/**
 * A função de loop principal do temporizador (chamada a cada segundo).
 */
function updateTimer() {
    let { 
        timeLeftInSeconds, 
        totalSessionTimeInSeconds, 
        timerInterval
    } = getState();

    timeLeftInSeconds--;
    setState({ timeLeftInSeconds });
    
    dom.timerDisplay.textContent = formatTime(timeLeftInSeconds);

    const percentageLeft = timeLeftInSeconds / totalSessionTimeInSeconds;
    const offset = CIRCUMFERENCE - (percentageLeft * CIRCUMFERENCE);
    dom.timerProgressBar.style.strokeDashoffset = offset;

    if (timeLeftInSeconds <= 0) {
        clearInterval(timerInterval);
        setState({ timerInterval: null });
        
        if (alarmSound) alarmSound.play();
        
        dom.timerModalTitle.textContent = 'Sessão Concluída!';
        
        dom.timerRunningButtons.forEach(btn => btn.classList.add('hidden'));
        dom.timerFinishedButtons.forEach(btn => btn.classList.remove('hidden'));

        clearTimerStyles();
        dom.timerProgressBar.style.strokeDashoffset = CIRCUMFERENCE;
        
        validateSummary();
    } else {
        updateTimerColor(timeLeftInSeconds, totalSessionTimeInSeconds);
    }
}

/**
 * Valida o textarea do resumo e atualiza o contador/botão.
 */
function validateSummary() {
    const { adminSettings } = getState();
    const summaryText = dom.timerSummaryTextarea.value;
    const wordCount = countWords(summaryText);
    const spamReason = isGibberish(summaryText, adminSettings.checkSpam);
    const minWords = adminSettings.wordGoal;

    if (adminSettings.masterAdminMode) {
        dom.wordCounter.textContent = `${wordCount} palavras (Modo Admin)`;
        dom.wordCounter.classList.remove('word-counter-error');
        dom.saveTimerSummaryBtn.disabled = false;
        return;
    }

    dom.wordCounter.classList.remove('word-counter-error');
    dom.wordCounter.textContent = `${wordCount} palavras`;

    let isValid = true;

    if (wordCount === 0) {
         dom.wordCounter.textContent = `0 palavras (Objetivo: ${minWords})`;
         isValid = false;
    } else if (wordCount < minWords) {
        dom.wordCounter.textContent += ` (Objetivo: ${minWords})`;
        dom.wordCounter.classList.add('word-counter-error');
        isValid = false;
    } else if (spamReason) {
        dom.wordCounter.textContent = `Resumo parece ser spam. (${spamReason})`;
        dom.wordCounter.classList.add('word-counter-error');
        isValid = false;
    }
    
    dom.saveTimerSummaryBtn.disabled = !isValid;
}

/**
 * Cancela o temporizador (chamado pelo botão "Cancelar Sessão").
 */
async function handleCancelTimer() {
    const confirmed = await showCustomConfirm(
        'Cancelar Sessão',
        'Tem certeza que deseja cancelar? O temporizador será interrompido e voltará ao calendário.',
        false
    );
    
    if (confirmed) {
        let { timerInterval } = getState();
        if (timerInterval) {
            clearInterval(timerInterval);
            setState({ timerInterval: null });
        }
        setState({ activeSessionId: null });
        switchView('add');
        dependencyRenderAll(); // <-- USA A DEPENDÊNCIA
    }
}

/**
 * Exclui a sessão (chamado pelo botão "Excluir Sessão" do modal).
 */
async function handleDeleteFromTimer() {
    const { activeSessionId } = getState();
    const wasDeleted = await dependencyDeleteScheduledSession(activeSessionId); // <-- USA A DEPENDÊNCIA
    
    if (wasDeleted) {
        let { timerInterval } = getState();
        if (timerInterval) {
            clearInterval(timerInterval);
            setState({ timerInterval: null });
        }
        setState({ activeSessionId: null });
        switchView('add'); // Sai do modal
        // Não precisa de renderAll() aqui porque o deleteScheduledSession já o faz
    }
}

/**
 * Salva o resumo final (chamado pelo botão "Salvar e Concluir").
 */
function handleSaveSummary() {
    const summaryText = dom.timerSummaryTextarea.value.trim();
    
    if (dom.saveTimerSummaryBtn.disabled) return;
    
    const { sessions, activeSessionId } = getState();
    const sessionIndex = sessions.findIndex(s => s.id === activeSessionId);

    if (sessionIndex > -1) {
        const session = sessions[sessionIndex];
        
        session.status = 'completed';
        session.summary = summaryText;
        
        awardCoins(session, summaryText);
        
        setState({ activeSessionId: null, sessions: [...sessions] });
        saveUserData();
        dependencyRenderAll(); // <-- USA A DEPENDÊNCIA
        switchView('add');
    }
}

/**
 * Inicializa os listeners do modal do temporizador.
 */
export function initTimer() {
    dom.cancelTimerBtn.addEventListener('click', handleCancelTimer);
    dom.deleteSessionBtn.addEventListener('click', handleDeleteFromTimer);
    dom.saveTimerSummaryBtn.addEventListener('click', handleSaveSummary);
    dom.timerSummaryTextarea.addEventListener('input', validateSummary);
}