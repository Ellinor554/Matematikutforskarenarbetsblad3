import { makeInstruction } from '../utils.js';

export function settings() {
    const units = ['mil', 'km', 'm', 'dm', 'cm', 'mm'];
    return `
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
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Längdomvandling';
}

export function getTitle() { return 'Längdomvandling'; }

const SK_UNIT_FACTORS = { mil: 10000000, km: 1000000, m: 1000, dm: 100, cm: 10, mm: 1 };
const SK_UNIT_ORDER = ['mil', 'km', 'm', 'dm', 'cm', 'mm'];

export function generate(container, answers, count) {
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
    container.appendChild(makeInstruction('Fyll i de saknade längderna och skriv svaret med rätt enhet.'));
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
                    toUnit   = SK_UNIT_FACTORS[u1] > SK_UNIT_FACTORS[u2] ? u2 : u1;
                } else if (direction === 'mindre') {
                    fromUnit = SK_UNIT_FACTORS[u1] < SK_UNIT_FACTORS[u2] ? u1 : u2;
                    toUnit   = SK_UNIT_FACTORS[u1] < SK_UNIT_FACTORS[u2] ? u2 : u1;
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
}
