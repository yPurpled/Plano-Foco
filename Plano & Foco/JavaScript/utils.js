/**
 * Funções de utilidade "puras" (não dependem do estado da aplicação).
 */

/**
 * Converte um código hexadecimal (#RRGGBB ou #RGB) para um objeto {r, g, b}.
 */
export function hexToRgb(hex) {
    let r = 0, g = 0, b = 0;
    if (hex.length === 4) {
        r = parseInt(hex[1] + hex[1], 16);
        g = parseInt(hex[2] + hex[2], 16);
        b = parseInt(hex[3] + hex[3], 16);
    } else if (hex.length === 7) {
        r = parseInt(hex.substring(1, 3), 16);
        g = parseInt(hex.substring(3, 5), 16);
        b = parseInt(hex.substring(5, 7), 16);
    }
    return { r, g, b };
}

/**
 * Converte valores R, G, B para um código hexadecimal #RRGGBB.
 */
export function rgbToHex(r, g, b) {
    const toHex = (c) => ('0' + c.toString(16)).slice(-2);
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Clareia (percent > 0) ou escurece (percent < 0) uma cor hexadecimal.
 */
export function tintOrShadeColor(hex, percent) {
    const { r, g, b } = hexToRgb(hex);
    const clamp = (val) => Math.max(0, Math.min(255, val));
    
    let newR = r, newG = g, newB = b;
    
    if (percent > 0) {
        newR = clamp(r + (255 - r) * (percent / 100));
        newG = clamp(g + (255 - g) * (percent / 100));
        newB = clamp(b + (255 - b) * (percent / 100));
    } else {
        newR = clamp(r + r * (percent / 100));
        newG = clamp(g + g * (percent / 100));
        newB = clamp(b + b * (percent / 100));
    }
    
    return rgbToHex(Math.round(newR), Math.round(newG), Math.round(newB));
}

/**
 * Conta o número de palavras numa string.
 */
export function countWords(str) {
    if (!str) return 0;
    const words = str.trim().split(/\s+/).filter(Boolean); 
    return words.length;
}

/**
 * Faz uma verificação leve de spam/gibberish num texto.
 * Retorna uma string com o motivo se for spam, ou false se for válido.
 */
export function isGibberish(str, checkSpam) {
    if (!checkSpam) {
         return false; // Verificação de spam desativada
    }

    const words = str.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return false;

    // 1. Repetição excessiva de caracteres (ex: "aaaaaa")
    if (/(.)\1{5,}/.test(str)) {
        return 'Repetição excessiva de caracteres.';
    }

    // 2. Palavras excessivamente longas (ex: "askdjlaskjdlaksjdlaksjd")
    const hasLongWord = words.some(w => w.length > 30);
    if (hasLongWord) {
        return 'Contém palavras muito longas.';
    }

    // 3. Média de comprimento de palavra muito curta (ex: "a a a a a a")
    const totalChars = words.join('').length;
    const avgWordLength = totalChars / words.length;
    if (words.length > 10 && avgWordLength < 2.5) {
        return 'Média de palavras muito curta.';
    }
    
    return false;
}

/**
 * Retorna a data de hoje formatada como "YYYY-MM-DD".
 */
export function getTodayDateString() {
    return new Date().toISOString().split('T')[0];
}

/**
 * Formata segundos para o formato de string "MM:SS".
 */
export function formatTime(seconds) {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0');
    const secs = (seconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
}

/**
 * Verifica se uma string é um horário válido (ex: "09:00").
 */
export function isTimeSlot(timeStr) {
    if (!timeStr) return false;
    return /^\d{2}:\d{2}$/.test(timeStr);
}