import { applyAdaptiveGrid, makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Räknesätt</label>
            <select id="math-op" onchange="updateOpSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="+">Addition (+)</option>
                <option value="-">Subtraktion (−)</option>
                <option value="*">Multiplikation (×)</option>
                <option value="/">Division (÷)</option>
            </select>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Antal siffror</label>
            <select id="math-digits" onchange="updateMaxForDigits(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="1">1 siffra (1–9)</option>
                <option value="2">2 siffror (10–99)</option>
                <option value="3" selected>3 siffror (100–999)</option>
                <option value="4">4 siffror (1 000–9 999)</option>
            </select>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Maxvärde (Talområde)</label>
            <input type="number" id="math-max" value="999" min="100" max="999" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;" />
        </div>
        <div id="op-specific-settings"></div>`;
}

export function initSettings() {
    updateOpSettings();
}

export function updateMaxForDigits() {
    const digits = parseInt(document.getElementById('math-digits').value);
    const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
    const maxDigitVal = Math.pow(10, digits) - 1;
    const maxEl = document.getElementById('math-max');
    if (maxEl) { maxEl.min = minVal; maxEl.max = maxDigitVal; maxEl.value = maxDigitVal; }
}

export function updateOpSettings() {
    const opEl = document.getElementById('math-op');
    const container = document.getElementById('op-specific-settings');
    if (!opEl || !container) return;
    const op = opEl.value;
    const opNames = { '+': 'Addition', '-': 'Subtraktion', '*': 'Multiplikation', '/': 'Division' };
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Uppställning: ' + (opNames[op] || op);
    let html = '';
    if (op === '+') {
        html = `<div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-regrouping" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-regrouping" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Inkludera tiotalsövergång</label>
        </div>`;
    } else if (op === '-') {
        html = `<div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-borrowing" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-borrowing" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Inkludera växling</label>
        </div>`;
    } else if (op === '*') {
        html = `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Antal siffror i faktor 2</label>
            <select id="math-factor2-digits" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="1">1 siffra</option><option value="2">2 siffror</option><option value="3">3 siffror</option>
            </select>
        </div>
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-carry" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-carry" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Inkludera minnessiffra</label>
        </div>
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-mult-powers" onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-mult-powers" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Multiplicera med 10, 100, 1000</label>
        </div>`;
    } else if (op === '/') {
        html = `
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-div-carry" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-div-carry" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Inkludera minnessiffra/rest i steg</label>
        </div>
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-div-powers" onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-div-powers" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Dividera med 10, 100, 1000</label>
        </div>`;
    }
    html += `
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="math-use-decimals" onchange="toggleDecimalsSettings(); generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
            <label for="math-use-decimals" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Använd decimaltal</label>
        </div>
        <div id="decimal-count-wrapper" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Antal decimaler</label>
            <select id="math-decimal-count" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="1">1 decimal</option><option value="2">2 decimaler</option><option value="3">3 decimaler</option>
            </select>
        </div>`;
    container.innerHTML = html;
}

export function getTitle() {
    const op = document.getElementById('math-op')?.value || '+';
    const opNames = { '+': 'Addition', '-': 'Subtraktion', '*': 'Multiplikation', '/': 'Division' };
    return 'Uppställning: ' + (opNames[op] || op);
}

export function toggleDecimalsSettings() {
    const useDecimals = document.getElementById('math-use-decimals')?.checked ?? false;
    const wrapper = document.getElementById('decimal-count-wrapper');
    if (wrapper) wrapper.style.display = useDecimals ? 'block' : 'none';
}

function renderDigits(n) {
    const str = String(Math.abs(n));
    const padded = str.padStart(4, ' ');
    return padded.split('').map(c => `<div>${c === ' ' ? '' : c}</div>`).join('');
}

function renderDigitsDecimal(n, decimalPlaces) {
    const fixed = Math.abs(n).toFixed(decimalPlaces);
    const parts = fixed.split('.');
    const intStr = parts[0].padStart(4, ' ');
    const decStr = parts[1] || '0'.repeat(decimalPlaces);
    const intCells = intStr.split('').map(c => `<div>${c === ' ' ? '' : c}</div>`).join('');
    const decPoint = `<div style="text-align:center;font-weight:bold;">,</div>`;
    const decCells = decStr.split('').map(c => `<div>${c}</div>`).join('');
    return intCells + decPoint + decCells;
}

function renderIntegerInDecimalGrid(n, decimalPlaces) {
    const str = String(Math.abs(n)).padStart(4, ' ');
    const intCells = str.split('').map(c => `<div>${c === ' ' ? '' : c}</div>`).join('');
    const emptyDecPoint = `<div></div>`;
    const emptyDecCells = Array(decimalPlaces).fill('<div></div>').join('');
    return intCells + emptyDecPoint + emptyDecCells;
}

function noRegroupingCheck(a, b) {
    while (a > 0 || b > 0) {
        if ((a % 10) + (b % 10) > 9) return false;
        a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return true;
}

function noBorrowingCheck(a, b) {
    while (a > 0 || b > 0) {
        if ((a % 10) < (b % 10)) return false;
        a = Math.floor(a / 10); b = Math.floor(b / 10);
    }
    return true;
}

function noMultiplyCarryCheck(n, singleDigit) {
    let tmp = n;
    while (tmp > 0) {
        if ((tmp % 10) * singleDigit > 9) return false;
        tmp = Math.floor(tmp / 10);
    }
    return true;
}

function noDivStepRemainderCheck(dividend, divisor) {
    const str = String(dividend);
    let remainder = 0;
    for (const ch of str) {
        const cur = remainder * 10 + parseInt(ch);
        remainder = cur % divisor;
        if (remainder !== 0) return false;
    }
    return true;
}

export function generate(container, answers, count) {
    const op = document.getElementById('math-op').value;
    const digits = parseInt(document.getElementById('math-digits').value);
    const maxVal = Math.max(1, parseInt(document.getElementById('math-max').value) || 999);
    const useDecimals = document.getElementById('math-use-decimals')?.checked ?? false;
    const decimalCount = useDecimals ? parseInt(document.getElementById('math-decimal-count')?.value ?? '1') : 0;
    const decFactor = Math.pow(10, decimalCount);

    const minVal = digits === 1 ? 1 : Math.pow(10, digits - 1);
    const maxDigitVal = Math.pow(10, digits) - 1;
    const effectiveMax = Math.min(maxVal, maxDigitVal);
    const safeMin = Math.min(minVal, effectiveMax);

    function randNum() {
        const intPart = Math.floor(Math.random() * (effectiveMax - safeMin + 1)) + safeMin;
        if (!useDecimals) return intPart;
        const decPart = Math.floor(Math.random() * decFactor);
        return parseFloat((intPart + decPart / decFactor).toFixed(decimalCount));
    }

    applyAdaptiveGrid(container, 3);
    container.appendChild(makeInstruction('Beräkna talen med uppställning och skriv svaret.'));
    const seen = new Set();
    for (let i = 0; i < (count || 15); i++) {
        let n1, n2, dedupAttempts = 0;
        do {
            if (op === '+') {
                const allowRegrouping = document.getElementById('math-regrouping')?.checked ?? true;
                let attempts = 0;
                do {
                    n1 = randNum(); n2 = randNum(); attempts++;
                } while (!allowRegrouping && !noRegroupingCheck(Math.round(n1 * decFactor), Math.round(n2 * decFactor)) && attempts < 200);
            } else if (op === '-') {
                const allowBorrowing = document.getElementById('math-borrowing')?.checked ?? true;
                let attempts = 0;
                do {
                    n1 = randNum(); n2 = randNum();
                    if (n1 < n2) { [n1, n2] = [n2, n1]; }
                    attempts++;
                } while (!allowBorrowing && !noBorrowingCheck(Math.round(n1 * decFactor), Math.round(n2 * decFactor)) && attempts < 200);
            } else if (op === '*') {
                const multPowers = document.getElementById('math-mult-powers')?.checked ?? false;
                const allowCarry = document.getElementById('math-carry')?.checked ?? true;
                const factor2Digits = parseInt(document.getElementById('math-factor2-digits')?.value ?? '1');
                if (multPowers) {
                    n1 = randNum(); n2 = [10, 100, 1000][Math.floor(Math.random() * 3)];
                } else {
                    const f2Min = factor2Digits === 1 ? 1 : Math.pow(10, factor2Digits - 1);
                    const f2Max = Math.pow(10, factor2Digits) - 1;
                    if (!allowCarry && factor2Digits === 1) {
                        let attempts = 0;
                        do {
                            n1 = randNum();
                            n2 = Math.floor(Math.random() * (f2Max - f2Min + 1)) + f2Min;
                            attempts++;
                        } while (!noMultiplyCarryCheck(Math.round(n1 * decFactor), n2) && attempts < 200);
                    } else {
                        n1 = randNum();
                        n2 = Math.floor(Math.random() * (f2Max - f2Min + 1)) + f2Min;
                    }
                }
            } else if (op === '/') {
                const divPowers = document.getElementById('math-div-powers')?.checked ?? false;
                const allowDivCarry = document.getElementById('math-div-carry')?.checked ?? true;
                if (useDecimals) {
                    if (divPowers) {
                        n2 = [10, 100, 1000][Math.floor(Math.random() * 3)];
                        const maxMult = Math.max(1, Math.floor((effectiveMax * decFactor - n2) / n2));
                        const minMult = Math.max(1, Math.ceil(safeMin * decFactor / n2));
                        const mult = minMult <= maxMult ? Math.floor(Math.random() * (maxMult - minMult + 1)) + minMult : 1;
                        const remainder = Math.floor(Math.random() * (n2 - 1)) + 1;
                        n1 = parseFloat(((mult * n2 + remainder) / decFactor).toFixed(decimalCount));
                    } else if (!allowDivCarry) {
                        const maxDivisor = Math.min(9, effectiveMax);
                        n2 = Math.max(2, Math.floor(Math.random() * (maxDivisor - 1)) + 2);
                        let attempts = 0, n1_scaled;
                        do {
                            const maxQ_int = Math.max(1, Math.floor(effectiveMax * decFactor / n2));
                            const minQ_int = Math.max(1, Math.ceil(safeMin * decFactor / n2));
                            const q_int = Math.floor(Math.random() * (maxQ_int - minQ_int + 1)) + minQ_int;
                            n1_scaled = q_int * n2;
                            n1 = parseFloat((n1_scaled / decFactor).toFixed(decimalCount));
                            attempts++;
                        } while (!noDivStepRemainderCheck(n1_scaled, n2) && attempts < 200);
                    } else {
                        const maxDivisor = Math.min(9, effectiveMax);
                        n2 = Math.max(2, Math.floor(Math.random() * (maxDivisor - 1)) + 2);
                        const maxQ_int = Math.max(1, Math.floor(effectiveMax * decFactor / n2));
                        const minQ_int = Math.max(1, Math.ceil(safeMin * decFactor / n2));
                        const q_int = minQ_int <= maxQ_int ? Math.floor(Math.random() * (maxQ_int - minQ_int + 1)) + minQ_int : 1;
                        n1 = parseFloat((q_int * n2 / decFactor).toFixed(decimalCount));
                    }
                } else {
                    if (divPowers) {
                        n2 = [10, 100, 1000][Math.floor(Math.random() * 3)];
                        const maxQuotient = Math.max(1, Math.floor((effectiveMax - n2 + 1) / n2));
                        const quotient = Math.floor(Math.random() * maxQuotient) + 1;
                        const remainder = Math.floor(Math.random() * (n2 - 1)) + 1;
                        n1 = n2 * quotient + remainder;
                    } else if (!allowDivCarry) {
                        const maxDivisor = Math.min(9, effectiveMax);
                        n2 = Math.max(2, Math.floor(Math.random() * (maxDivisor - 1)) + 2);
                        let attempts = 0;
                        do {
                            const maxQ = Math.max(1, Math.floor(effectiveMax / n2));
                            const q = Math.floor(Math.random() * maxQ) + 1;
                            n1 = n2 * q; attempts++;
                        } while (!noDivStepRemainderCheck(n1, n2) && attempts < 200);
                    } else {
                        const maxDivisor = Math.min(9, effectiveMax);
                        n2 = Math.max(2, Math.floor(Math.random() * (maxDivisor - 1)) + 2);
                        const maxQuotient = Math.max(1, Math.floor(effectiveMax / n2));
                        const quotient = Math.floor(Math.random() * maxQuotient) + 1;
                        n1 = n2 * quotient;
                    }
                }
            }
            dedupAttempts++;
        } while (seen.has(`${n1}${op}${n2}`) && dedupAttempts < 100);
        seen.add(`${n1}${op}${n2}`);

        const opSymbol = op === '*' ? '×' : op === '/' ? '÷' : op;
        let rawAnswer;
        if (op === '+') rawAnswer = n1 + n2;
        else if (op === '-') rawAnswer = n1 - n2;
        else if (op === '*') rawAnswer = n1 * n2;
        else rawAnswer = n1 / n2;
        const ansStr = useDecimals ? parseFloat(rawAnswer.toFixed(decimalCount)).toString().replace('.', ',') : String(Math.round(rawAnswer));
        answers.push(ansStr);

        const div = document.createElement('div');
        div.className = 'flex flex-col items-center relative pt-4 border-b border-gray-50';
        if (op === '/') {
            const absN1 = Math.abs(n1);
            let numHtml;
            if (useDecimals) {
                const fixed = absN1.toFixed(decimalCount);
                const [intPart, decPart] = fixed.split('.');
                const intSpans = intPart.split('').map(c => `<span>${c}</span>`).join('');
                const decSpans = decPart.split('').map(c => `<span>${c}</span>`).join('');
                numHtml = `<div style="display:inline-flex;gap:4px;font-family:'Courier New',monospace;font-size:1.3rem;line-height:2rem;">${intSpans}<span style="margin:0 1px;">,</span>${decSpans}</div>`;
            } else {
                const spans = String(absN1).split('').map(c => `<span>${c}</span>`).join('');
                numHtml = `<div style="display:inline-flex;gap:4px;font-family:'Courier New',monospace;font-size:1.3rem;line-height:2rem;">${spans}</div>`;
            }
            const divisorStr = String(Math.abs(n2));
            div.innerHTML = `<span class="absolute top-0 left-0 text-[8px] font-bold text-gray-300">#${i+1}</span><div style="display:inline-flex;align-items:center;gap:8px;"><div style="display:inline-flex;flex-direction:column;align-items:center;"><div style="display:inline-flex;flex-direction:column;">${numHtml}<div style="width:100%;border-top:2px solid #000;"></div></div><div style="font-family:'Courier New',monospace;font-size:1.3rem;line-height:2rem;text-align:center;">${divisorStr}</div></div><span style="font-family:'Courier New',monospace;font-size:1.3rem;line-height:2rem;">=</span><div style="width:4rem;border-bottom:1.5px solid #000;"></div></div><div class="w-full h-8 bg-gray-50/40 rounded mt-2"></div>`;
        } else if (useDecimals) {
            const gridStyle = `grid-template-columns: 1.3rem repeat(4, 1.3rem) 0.8rem repeat(${decimalCount}, 1.3rem)`;
            const n2IsDecimal = (op === '+' || op === '-');
            const n1Html = renderDigitsDecimal(n1, decimalCount);
            const n2Html = n2IsDecimal ? renderDigitsDecimal(n2, decimalCount) : renderIntegerInDecimalGrid(n2, decimalCount);
            div.innerHTML = `<span class="absolute top-0 left-0 text-[8px] font-bold text-gray-300">#${i+1}</span><div class="math-grid" style="${gridStyle}"><div></div>${n1Html}<div>${opSymbol}</div>${n2Html}</div><div class="w-full h-8 bg-gray-50/40 rounded mt-2"></div>`;
        } else {
            div.innerHTML = `<span class="absolute top-0 left-0 text-[8px] font-bold text-gray-300">#${i+1}</span><div class="math-grid"><div></div>${renderDigits(n1)}<div>${opSymbol}</div>${renderDigits(n2)}</div><div class="w-full h-8 bg-gray-50/40 rounded mt-2"></div>`;
        }
        container.appendChild(div);
    }
}
