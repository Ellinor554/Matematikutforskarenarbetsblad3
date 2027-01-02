import { applyAdaptiveFlex, makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Talområde</label>
            <select id="nl-range" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="mix">Blandat (alla områden)</option>
                <option value="0">0–500 (25-steg)</option>
                <option value="1">0–100 (10-steg)</option>
                <option value="2">−5 till 5 (1-steg)</option>
                <option value="3">0–1 (0,1 decimalsteg)</option>
            </select>
        </div>`;
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Tallinjer';
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = 5;
    if (window.setTaskCount) window.setTaskCount(5);
}

const NL_MODES = [
    { rangeMin: 0,  rangeMax: 500, step: 25,  decimal: false },
    { rangeMin: 0,  rangeMax: 100, step: 10,  decimal: false },
    { rangeMin: -5, rangeMax: 5,   step: 1,   decimal: false },
    { rangeMin: 0,  rangeMax: 1,   step: 0.1, decimal: true  }
];

function generateNumberLineTask(nlRangeSel) {
    let modeIndex;
    if (nlRangeSel === 'mix') modeIndex = Math.floor(Math.random() * NL_MODES.length);
    else modeIndex = parseInt(nlRangeSel, 10);
    const mode = NL_MODES[modeIndex];
    const { rangeMin, rangeMax, step, decimal } = mode;
    const totalSteps = Math.round((rangeMax - rangeMin) / step);
    const windowSteps = Math.floor(Math.random() * 3) + 6;
    const maxStart = Math.max(0, totalSteps - windowSteps);
    const startStep = Math.floor(Math.random() * (maxStart + 1));
    const windowStart = rangeMin + startStep * step;
    const tickCount = windowSteps + 1;

    const usedIndices = new Set();
    const interiorCount = tickCount - 2;
    let attempts = 0;
    while (usedIndices.size < 5 && attempts < 1000) {
        usedIndices.add(Math.floor(Math.random() * interiorCount) + 1);
        attempts++;
    }
    for (let fi = 1; usedIndices.size < 5; fi++) usedIndices.add(fi);
    const pointIndices = [...usedIndices].sort((a, b) => a - b);

    const W = 760, H = 160;
    const LX = 40, RX = W - 40;
    const lineLen = RX - LX;
    const LINE_Y = 40, TICK_H = 9, GUIDE_FONT = 18;
    const LABEL_Y = LINE_Y + TICK_H + GUIDE_FONT + 2;
    const BOX_W = 68, BOX_H = 34, LABEL_TO_BOX_SPACING = 24;
    const BOX_Y = LABEL_Y + LABEL_TO_BOX_SPACING;

    const tickXs = [];
    for (let t = 0; t < tickCount; t++) tickXs.push(LX + (t / (tickCount - 1)) * lineLen);

    const BOX_MARGIN = BOX_W / 2 + 8;
    const boxCentres = [0, 1, 2, 3, 4].map(p => BOX_MARGIN + (p / 4) * (W - 2 * BOX_MARGIN));

    let s = '';
    s += `<line x1="${LX}" y1="${LINE_Y}" x2="${RX}" y2="${LINE_Y}" stroke="#111" stroke-width="1.8"/>`;
    s += `<polygon points="${LX-1},${LINE_Y} ${LX+8},${LINE_Y-4} ${LX+8},${LINE_Y+4}" fill="#111"/>`;
    s += `<polygon points="${RX+1},${LINE_Y} ${RX-8},${LINE_Y-4} ${RX-8},${LINE_Y+4}" fill="#111"/>`;

    for (let t = 0; t < tickCount; t++) {
        const tx = tickXs[t];
        const v = windowStart + t * step;
        const label = decimal ? parseFloat(v.toFixed(1)) : Math.round(v);
        s += `<line x1="${tx}" y1="${LINE_Y - TICK_H}" x2="${tx}" y2="${LINE_Y + TICK_H}" stroke="#111" stroke-width="1.5"/>`;
        if (t === 0 || t === tickCount - 1) {
            s += `<text x="${tx}" y="${LABEL_Y}" text-anchor="middle" font-size="${GUIDE_FONT}" font-weight="700" fill="#111" font-family="Inter,sans-serif">${label}</text>`;
        }
    }

    for (let p = 0; p < 5; p++) {
        const bx = boxCentres[p], tx = tickXs[pointIndices[p]];
        const arrowEndY = LINE_Y + TICK_H + 2;
        s += `<line x1="${bx}" y1="${BOX_Y}" x2="${tx}" y2="${arrowEndY}" stroke="#aaa" stroke-width="1.2" stroke-dasharray="4,3"/>`;
        const dx = tx - bx, dy = arrowEndY - BOX_Y;
        const len = Math.sqrt(dx * dx + dy * dy) || 1;
        const ux = dx / len, uy = dy / len;
        const ax1 = tx - ux * 7 + uy * 3.5, ay1 = arrowEndY - uy * 7 - ux * 3.5;
        const ax2 = tx - ux * 7 - uy * 3.5, ay2 = arrowEndY - uy * 7 + ux * 3.5;
        s += `<polygon points="${tx},${arrowEndY} ${ax1},${ay1} ${ax2},${ay2}" fill="#aaa"/>`;
    }

    for (let p = 0; p < 5; p++) {
        const tx = tickXs[pointIndices[p]];
        s += `<circle cx="${tx}" cy="${LINE_Y}" r="4.5" fill="#4f7c75" stroke="white" stroke-width="1.5"/>`;
    }

    for (let p = 0; p < 5; p++) {
        const bx = boxCentres[p] - BOX_W / 2;
        s += `<rect x="${bx}" y="${BOX_Y}" width="${BOX_W}" height="${BOX_H}" rx="5" fill="white" stroke="#555" stroke-width="1.5"/>`;
    }

    const dedupKey = `${modeIndex}:${windowStart}:${windowSteps}:${pointIndices.join(',')}`;
    return { svg: `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" style="display:block;width:100%;height:auto;max-width:100%;">${s}</svg>`, pointIndices, windowStart, step, decimal, dedupKey };
}

export function generate(container, answers, count) {
    applyAdaptiveFlex(container, 'gap:20px;padding:4px 0;width:100%;overflow:hidden;');
    container.appendChild(makeInstruction('Skriv in de saknade talen på tallinjen.'));
    const nlRangeSel = document.getElementById('nl-range')?.value ?? 'mix';
    const seen = new Set();

    for (let i = 0; i < (count || 6); i++) {
        let task = generateNumberLineTask(nlRangeSel);
        for (let attempt = 0; attempt < 40; attempt++) {
            if (!seen.has(task.dedupKey)) break;
            task = generateNumberLineTask(nlRangeSel);
        }
        seen.add(task.dedupKey);
        task.pointIndices.forEach(idx => {
            const v = task.windowStart + idx * task.step;
            const val = task.decimal ? parseFloat(v.toFixed(1)) : Math.round(v);
            answers.push(task.decimal ? String(val).replace('.', ',') : String(val));
        });
        const div = document.createElement('div');
        div.style.cssText = 'width:100%;min-width:0;flex:none;display:flex;flex-direction:column;overflow:hidden;';
        div.innerHTML = `<div style="font-size:8px;font-weight:700;color:#bbb;margin-bottom:2px;font-family:'Inter',sans-serif;letter-spacing:0.08em;">UPPGIFT ${i + 1}</div>` + task.svg;
        container.appendChild(div);
    }
}
