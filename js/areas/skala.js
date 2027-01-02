import { makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Typ</label>
            <select id="skala-mode" onchange="updateSkalaScales(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="forminskning">Förminskning</option>
                <option value="forstoring">Förstoring</option>
            </select>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Skala</label>
            <select id="skala-scale" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="blanda" selected>Blanda skalor</option>
                <option value="1:2">1:2</option><option value="1:5">1:5</option>
                <option value="1:10">1:10</option><option value="1:20">1:20</option>
                <option value="1:50">1:50</option><option value="1:100">1:100</option>
            </select>
        </div>
        <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
            <input type="checkbox" id="skala-reverse" onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;"/>
            <label for="skala-reverse" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Inkludera omvända uppgifter</label>
        </div>`;
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Skala';
    updateSkalaScales();
}

export function getTitle() { return 'Skala'; }

export function updateSkalaScales() {
    const mode = document.getElementById('skala-mode')?.value || 'forminskning';
    const scaleEl = document.getElementById('skala-scale');
    if (!scaleEl) return;
    if (mode === 'forminskning') {
        scaleEl.innerHTML = `<option value="blanda" selected>Blanda skalor</option>
            <option value="1:2">1:2</option><option value="1:5">1:5</option>
            <option value="1:10">1:10</option><option value="1:20">1:20</option>
            <option value="1:50">1:50</option><option value="1:100">1:100</option>`;
    } else {
        scaleEl.innerHTML = `<option value="blanda" selected>Blanda skalor</option>
            <option value="2:1">2:1</option><option value="5:1">5:1</option>
            <option value="10:1">10:1</option><option value="20:1">20:1</option>
            <option value="50:1">50:1</option><option value="100:1">100:1</option>`;
    }
}

const SKALA_UNITS = ['mm', 'cm', 'dm'];
const SKALA_UNIT_TO_MM = { mm: 1, cm: 10, dm: 100 };

function skalaPickDisplayUnit(mm) {
    if (Number.isInteger(mm / 100) && mm >= 100) return { val: mm / 100, unit: 'dm' };
    if (Number.isInteger(mm / 10)  && mm >= 10)  return { val: mm / 10,  unit: 'cm' };
    return { val: mm, unit: 'mm' };
}

function workGrid() {
    const id = 'wg' + Math.random().toString(36).slice(2, 8);
    return `<svg width="100%" height="100" xmlns="http://www.w3.org/2000/svg"
        style="display:block;margin-top:8px;border:1.5px solid #4a9bc4;box-sizing:border-box;">
        <rect width="100%" height="100%" fill="white"/>
        <defs>
            <pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse">
                <path d="M 14 0 L 0 0 0 14" fill="none" stroke="#85bcd4" stroke-width="0.8"/>
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#${id})"/>
    </svg>`;
}

export function generate(container, answers, count) {
    const skalaMode = document.getElementById('skala-mode')?.value || 'forminskning';
    const skalaScaleSetting = document.getElementById('skala-scale')?.value || 'blanda';
    const includeReverse = document.getElementById('skala-reverse')?.checked || false;
    const FORMINSKNING_SCALES = ['1:2', '1:5', '1:10', '1:20', '1:50', '1:100'];
    const FORSTORING_SCALES  = ['2:1', '5:1', '10:1', '20:1', '50:1', '100:1'];
    container.className = '';
    container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px;';
    container.appendChild(makeInstruction('Beräkna sträckans längd på ritningen eller i verkligheten. Visa dina uträkningar.'));
    const seen = new Set();
    let generated = 0, safetyLimit = 200;

    while (generated < (count || 8) && safetyLimit-- > 0) {
        let taskScale;
        if (skalaScaleSetting === 'blanda') {
            const pool = skalaMode === 'forminskning' ? FORMINSKNING_SCALES : FORSTORING_SCALES;
            taskScale = pool[Math.floor(Math.random() * pool.length)];
        } else { taskScale = skalaScaleSetting; }
        const [scaleNum, scaleDen] = taskScale.split(':').map(Number);
        const isReverse = includeReverse && Math.random() < 0.35;
        let problemText, answer, dedupKey;

        if (skalaMode === 'forminskning') {
            const scaleFactor = scaleDen / scaleNum;
            if (!isReverse) {
                const drawingUnit = SKALA_UNITS[Math.floor(Math.random() * SKALA_UNITS.length)];
                const k = Math.floor(Math.random() * 8) + 1;
                const drawingMm = k * SKALA_UNIT_TO_MM[drawingUnit];
                const realMm = drawingMm * scaleFactor;
                const { val: realDisplay, unit: realUnit } = skalaPickDisplayUnit(realMm);
                if (realDisplay > 999) continue;
                dedupKey = `f:${taskScale}:${drawingUnit}${k}`;
                if (seen.has(dedupKey)) continue;
                answer = `${k} ${drawingUnit}`;
                problemText = `En sträcka är ${realDisplay} ${realUnit} i verkligheten. Hur lång är den på ritningen i skala ${taskScale}?`;
            } else {
                const drawingUnit = SKALA_UNITS[Math.floor(Math.random() * SKALA_UNITS.length)];
                const drawingLength = Math.floor(Math.random() * 8) + 1;
                const drawingMm = drawingLength * SKALA_UNIT_TO_MM[drawingUnit];
                const realMm = drawingMm * scaleFactor;
                const { val: realDisplay, unit: realUnit } = skalaPickDisplayUnit(realMm);
                if (realDisplay > 999) continue;
                dedupKey = `fr:${taskScale}:${drawingUnit}${drawingLength}`;
                if (seen.has(dedupKey)) continue;
                answer = `${realDisplay} ${realUnit}`;
                problemText = `På ritningen (skala ${taskScale}) är en sträcka ${drawingLength} ${drawingUnit}. Hur lång är den i verkligheten?`;
            }
        } else {
            const scaleFactor = scaleNum;
            if (!isReverse) {
                const realUnitPool = scaleFactor >= 50 ? ['mm'] : scaleFactor >= 20 ? ['mm', 'cm'] : SKALA_UNITS;
                const realUnit = realUnitPool[Math.floor(Math.random() * realUnitPool.length)];
                const realLength = Math.floor(Math.random() * 6) + 1;
                const realMm = realLength * SKALA_UNIT_TO_MM[realUnit];
                const drawingMm = realMm * scaleFactor;
                const { val: drawingDisplay, unit: drawingUnit } = skalaPickDisplayUnit(drawingMm);
                if (drawingDisplay > 999) continue;
                dedupKey = `e:${taskScale}:${realUnit}${realLength}`;
                if (seen.has(dedupKey)) continue;
                answer = `${drawingDisplay} ${drawingUnit}`;
                problemText = `En detalj är ${realLength} ${realUnit} i verkligheten. Hur lång är den på bilden i skala ${taskScale}?`;
            } else {
                const drawingUnitPool = scaleFactor >= 50 ? ['cm', 'dm'] : scaleFactor >= 10 ? ['mm', 'cm'] : SKALA_UNITS;
                const drawingUnit = drawingUnitPool[Math.floor(Math.random() * drawingUnitPool.length)];
                const k = Math.floor(Math.random() * 6) + 1;
                const drawingMm = k * SKALA_UNIT_TO_MM[drawingUnit];
                if (drawingMm % scaleFactor !== 0) continue;
                const realMm = drawingMm / scaleFactor;
                const { val: realDisplay, unit: realUnit } = skalaPickDisplayUnit(realMm);
                dedupKey = `er:${taskScale}:${drawingUnit}${k}`;
                if (seen.has(dedupKey)) continue;
                answer = `${realDisplay} ${realUnit}`;
                problemText = `På bilden (skala ${taskScale}) är en detalj ${k} ${drawingUnit}. Hur lång är den i verkligheten?`;
            }
        }

        seen.add(dedupKey);
        answers.push(answer);
        const taskNum = generated + 1;
        const div = document.createElement('div');
        div.innerHTML =
            `<div style="display:flex;align-items:flex-start;gap:8px;">` +
            `<span style="font-weight:700;font-size:0.88rem;color:#1c2219;flex-shrink:0;">${taskNum}</span>` +
            `<p style="font-family:'Crimson Pro',serif;font-size:1rem;font-weight:600;line-height:1.5;margin:0;">${problemText}</p>` +
            `</div>` +
            workGrid();
        container.appendChild(div);
        generated++;
    }
}
