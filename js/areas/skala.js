export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Kategori</label>
            <select id="skala-category" onchange="updateSkalaSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="langdomvandling">Längdomvandling</option>
                <option value="skala">Skala</option>
            </select>
        </div>
        <div id="skala-sub-settings"></div>`;
}

export function initSettings() {
    updateSkalaSettings();
}

export function updateSkalaSettings() {
    const category = document.getElementById('skala-category')?.value || 'langdomvandling';
    const subSettings = document.getElementById('skala-sub-settings');
    const titleEl = document.getElementById('paper-title');
    const settingsTitle = document.getElementById('settings-title');
    if (!subSettings) return;

    const counts = { langdomvandling: 18, skala: 8 };
    if (window.setTaskCount) window.setTaskCount(counts[category] || 8);
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = counts[category] || 8;

    if (category === 'langdomvandling') {
        if (titleEl) titleEl.innerText = 'Skala & Längd';
        if (settingsTitle) settingsTitle.textContent = 'Längdomvandling';
        const units = ['mil', 'km', 'm', 'dm', 'cm', 'mm'];
        subSettings.innerHTML = `
            <div>
                <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Enheter (välj minst 2)</label>
                <div class="space-y-1">
                    ${units.map(u => `
                    <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                        <input type="checkbox" id="unit-${u}" ${['m','dm','cm'].includes(u) ? 'checked' : ''} onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;"/>
                        <label for="unit-${u}" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">${u}</label>
                    </div>`).join('')}
                </div>
            </div>
            <div>
                <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Typ</label>
                <select id="lengd-mode" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                    <option value="enkel">Enkel omvandling</option>
                    <option value="blandad">Blandade enheter</option>
                </select>
            </div>
            <div>
                <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Riktning</label>
                <select id="lengd-direction" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                    <option value="storre">Till större enhet</option>
                    <option value="mindre">Till mindre enhet</option>
                    <option value="blanda">Blandat</option>
                </select>
            </div>`;
    } else {
        if (titleEl) titleEl.innerText = 'Skala';
        if (settingsTitle) settingsTitle.textContent = 'Skala';
        subSettings.innerHTML = `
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
}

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

const SK_UNIT_FACTORS = { mil: 10000000, km: 1000000, m: 1000, dm: 100, cm: 10, mm: 1 };
const SK_UNIT_ORDER = ['mil', 'km', 'm', 'dm', 'cm', 'mm'];
const SKALA_UNITS = ['mm', 'cm', 'dm'];
const SKALA_UNIT_TO_MM = { mm: 1, cm: 10, dm: 100 };

function skalaPickDisplayUnit(mm) {
    if (Number.isInteger(mm / 100) && mm >= 100) return { val: mm / 100, unit: 'dm' };
    if (Number.isInteger(mm / 10) && mm >= 10) return { val: mm / 10, unit: 'cm' };
    return { val: mm, unit: 'mm' };
}

export function generate(container, answers, count) {
    const category = document.getElementById('skala-category')?.value || 'langdomvandling';

    if (category === 'langdomvandling') {
        const selectedUnits = SK_UNIT_ORDER.filter(u => { const el = document.getElementById('unit-' + u); return el && el.checked; });
        if (selectedUnits.length < 2) {
            container.className = 'flex items-center justify-center';
            container.style.cssText = '';
            container.innerHTML = '<p class="text-gray-400 italic text-xl mt-16 text-center">Välj minst 2 enheter ovan.</p>';
            return;
        }
        const mode = document.getElementById('lengd-mode')?.value || 'enkel';
        const direction = document.getElementById('lengd-direction')?.value || 'storre';
        container.className = '';
        container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px 50px;';
        const tasks = [];
        const seen = new Set();
        let safetyLimit = 1800;
        while (tasks.length < (count || 18) && safetyLimit-- > 0) {
            if (mode === 'enkel') {
                let fromUnit, toUnit, amount, answer, found = false;
                for (let attempt = 0; attempt < 100; attempt++) {
                    const idx1 = Math.floor(Math.random() * selectedUnits.length);
                    let idx2;
                    do { idx2 = Math.floor(Math.random() * selectedUnits.length); } while (idx2 === idx1);
                    const u1 = selectedUnits[idx1], u2 = selectedUnits[idx2];
                    if (direction === 'storre') {
                        fromUnit = SK_UNIT_FACTORS[u1] > SK_UNIT_FACTORS[u2] ? u1 : u2;
                        toUnit = SK_UNIT_FACTORS[u1] > SK_UNIT_FACTORS[u2] ? u2 : u1;
                    } else if (direction === 'mindre') {
                        fromUnit = SK_UNIT_FACTORS[u1] < SK_UNIT_FACTORS[u2] ? u1 : u2;
                        toUnit = SK_UNIT_FACTORS[u1] < SK_UNIT_FACTORS[u2] ? u2 : u1;
                    } else { fromUnit = u1; toUnit = u2; }
                    const convFactor = SK_UNIT_FACTORS[fromUnit] / SK_UNIT_FACTORS[toUnit];
                    if (convFactor >= 1) {
                        amount = Math.floor(Math.random() * 15) + 2; answer = amount * convFactor;
                    } else {
                        const divisor = Math.round(SK_UNIT_FACTORS[toUnit] / SK_UNIT_FACTORS[fromUnit]);
                        if (divisor > 100000) continue;
                        const k = Math.floor(Math.random() * 9) + 1;
                        amount = k * divisor; answer = k;
                    }
                    if (Number.isInteger(answer) && answer > 0) { found = true; break; }
                }
                if (!found) {
                    fromUnit = selectedUnits[0]; toUnit = selectedUnits[1];
                    const cf = SK_UNIT_FACTORS[fromUnit] / SK_UNIT_FACTORS[toUnit];
                    amount = cf >= 1 ? 5 : 5 * Math.round(1 / cf); answer = cf >= 1 ? 5 * cf : 5;
                }
                const skalaKey = `${amount}${fromUnit}>${toUnit}`;
                if (seen.has(skalaKey)) continue;
                seen.add(skalaKey);
                const taskNum = tasks.length + 1;
                tasks.push({
                    answer: `${answer} ${toUnit}`,
                    html: `<span style="font-size:9px;font-weight:700;color:#d1d5db;width:18px;flex-shrink:0;line-height:1;">${taskNum}</span>` +
                          `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;white-space:nowrap;">${amount}&nbsp;${fromUnit}&nbsp;=</span>` +
                          `<span style="border-bottom:1px solid black;width:90px;flex-shrink:0;display:inline-block;"></span>` +
                          `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;">${toUnit}</span>`
                });
            } else {
                const idx1 = Math.floor(Math.random() * selectedUnits.length);
                let idx2;
                do { idx2 = Math.floor(Math.random() * selectedUnits.length); } while (idx2 === idx1);
                const addU1 = selectedUnits[idx1], addU2 = selectedUnits[idx2];
                const targetUnit = SK_UNIT_FACTORS[addU1] < SK_UNIT_FACTORS[addU2] ? addU1 : addU2;
                const a1 = Math.floor(Math.random() * 9) + 1, a2 = Math.floor(Math.random() * 9) + 1;
                const ansVal = a1 * (SK_UNIT_FACTORS[addU1] / SK_UNIT_FACTORS[targetUnit]) + a2 * (SK_UNIT_FACTORS[addU2] / SK_UNIT_FACTORS[targetUnit]);
                const blandadKey = `${a1}${addU1}+${a2}${addU2}`;
                if (seen.has(blandadKey)) continue;
                seen.add(blandadKey);
                const taskNum = tasks.length + 1;
                tasks.push({
                    answer: `${ansVal} ${targetUnit}`,
                    html: `<span style="font-size:9px;font-weight:700;color:#d1d5db;width:18px;flex-shrink:0;line-height:1;">${taskNum}</span>` +
                          `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;white-space:nowrap;">${a1}&nbsp;${addU1}&nbsp;+&nbsp;${a2}&nbsp;${addU2}&nbsp;=</span>` +
                          `<span style="border-bottom:1px solid black;width:90px;flex-shrink:0;display:inline-block;"></span>` +
                          `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;">${targetUnit}</span>`
                });
            }
        }
        tasks.forEach(task => {
            answers.push(task.answer);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:10px;width:100%;';
            div.innerHTML = task.html;
            container.appendChild(div);
        });

    } else {
        const skalaMode = document.getElementById('skala-mode')?.value || 'forminskning';
        const skalaScaleSetting = document.getElementById('skala-scale')?.value || 'blanda';
        const includeReverse = document.getElementById('skala-reverse')?.checked || false;
        const FORMINSKNING_SCALES = ['1:2', '1:5', '1:10', '1:20', '1:50', '1:100'];
        const FORSTORING_SCALES = ['2:1', '5:1', '10:1', '20:1', '50:1', '100:1'];
        container.className = '';
        container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px;';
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
                    problemText = `En sträcka är ${realDisplay} ${realUnit} i verkligheten. Hur lång är den på ritningen i skala ${taskScale}?`;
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
                    problemText = `På ritningen (skala ${taskScale}) är en sträcka ${drawingLength} ${drawingUnit}. Hur lång är den i verkligheten?`;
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
                    problemText = `En detalj är ${realLength} ${realUnit} i verkligheten. Hur lång är den på bilden i skala ${taskScale}?`;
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
                    problemText = `På bilden (skala ${taskScale}) är en detalj ${k} ${drawingUnit}. Hur lång är den i verkligheten?`;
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
}
