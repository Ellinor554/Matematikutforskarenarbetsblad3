import { applyAdaptiveGrid } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Delområde</label>
            <select id="dec-sub" onchange="updateDecimaltalSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="addition">Addition med decimaltal</option>
                <option value="subtraktion">Subtraktion med decimaltal</option>
                <option value="brakform">Bråkform → Decimalform</option>
                <option value="avrundning">Avrundning</option>
            </select>
        </div>
        <div>
            <label id="dec-precision-label" class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Precision</label>
            <select id="dec-precision" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="1">Tiondelar</option>
                <option value="2">Hundradelar</option>
                <option value="3">Tusendelar</option>
                <option value="0">Blandat</option>
            </select>
        </div>`;
}

export function initSettings() {
    updateDecimaltalSettings();
}

export function updateDecimaltalSettings() {
    const sub = document.getElementById('dec-sub')?.value || 'addition';
    const title = document.getElementById('paper-title');
    const settingsTitle = document.getElementById('settings-title');
    const precisionLabel = document.getElementById('dec-precision-label');
    const precisionEl = document.getElementById('dec-precision');
    if (!precisionEl) return;

    const names = {
        addition: 'Decimaltal: Addition', subtraktion: 'Decimaltal: Subtraktion',
        brakform: 'Decimaltal: Bråkform', avrundning: 'Decimaltal: Avrundning'
    };
    if (title) title.innerText = names[sub] || 'Decimaltal';
    if (settingsTitle) settingsTitle.textContent = (names[sub] || 'Decimaltal');

    if (sub === 'brakform') {
        if (precisionLabel) precisionLabel.textContent = 'Nämnare';
        precisionEl.innerHTML = `
            <option value="10">10</option><option value="100">100</option>
            <option value="1000">1000</option><option value="0">Blandat (10, 100, 1000)</option>`;
    } else if (sub === 'avrundning') {
        if (precisionLabel) precisionLabel.textContent = 'Avrunda till';
        precisionEl.innerHTML = `
            <option value="heltal">Heltal</option><option value="1">Tiondelar</option>
            <option value="2">Hundradelar</option><option value="0">Blandat</option>`;
    } else {
        if (precisionLabel) precisionLabel.textContent = 'Precision';
        precisionEl.innerHTML = `
            <option value="1">Tiondelar</option><option value="2">Hundradelar</option>
            <option value="3">Tusendelar</option><option value="0">Blandat</option>`;
    }
}

export function generate(container, answers, count) {
    const sub = document.getElementById('dec-sub')?.value || 'addition';
    const precisionVal = document.getElementById('dec-precision')?.value || '1';
    applyAdaptiveGrid(container, 2);

    function getDecPlaces() {
        if (precisionVal === '0') return Math.floor(Math.random() * 3) + 1;
        return parseInt(precisionVal);
    }

    if (sub === 'addition' || sub === 'subtraktion') {
        const isSubtraction = sub === 'subtraktion';
        const seen = new Set();
        for (let i = 0; i < (count || 20); i++) {
            let n1, n2, level, dedupAttempts = 0;
            do {
                level = getDecPlaces();
                n1 = parseFloat((Math.random() * 9 + 1).toFixed(level));
                n2 = parseFloat((Math.random() * 9 + 1).toFixed(level));
                if (isSubtraction && n1 < n2) { [n1, n2] = [n2, n1]; }
                dedupAttempts++;
            } while (seen.has(`${n1}${isSubtraction ? '-' : '+'}${n2}`) && dedupAttempts < 100);
            seen.add(`${n1}${isSubtraction ? '-' : '+'}${n2}`);
            const ans = parseFloat((isSubtraction ? n1 - n2 : n1 + n2).toFixed(level));
            answers.push(ans.toFixed(level).replace('.', ','));
            const op = isSubtraction ? '−' : '+';
            const n1Str = n1.toFixed(level).replace('.', ',');
            const n2Str = n2.toFixed(level).replace('.', ',');
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-3 border-b border-gray-100';
            div.innerHTML = `<span class="text-[9px] font-bold text-gray-300 w-4">${i+1}</span><span class="text-lg font-medium">${n1Str} ${op} ${n2Str} =</span><span class="w-24 border-b border-dotted border-gray-400 h-6"></span>`;
            container.appendChild(div);
        }
    } else if (sub === 'brakform') {
        const seen = new Set();
        const brakformMaxTasks = precisionVal === '0' ? 20 : Math.min(20, parseInt(precisionVal) - 1);
        for (let i = 0; i < (count || brakformMaxTasks); i++) {
            let den, num, dedupAttempts = 0;
            do {
                if (precisionVal === '0') { den = [10, 100, 1000][Math.floor(Math.random() * 3)]; }
                else { den = parseInt(precisionVal); }
                num = Math.floor(Math.random() * (den - 1)) + 1;
                dedupAttempts++;
            } while (seen.has(`${num}/${den}`) && dedupAttempts < 100);
            seen.add(`${num}/${den}`);
            const decPlaces = den === 10 ? 1 : den === 100 ? 2 : 3;
            const ans = (num / den).toFixed(decPlaces).replace('.', ',');
            answers.push(ans);
            const div = document.createElement('div');
            div.className = 'flex justify-between items-center p-3 border-b border-gray-100';
            div.innerHTML = `<span class="text-[9px] font-bold text-gray-300 w-4 flex-shrink-0">${i+1}</span><span class="text-lg font-medium flex items-center gap-1"><span style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.15;font-size:0.9rem;vertical-align:middle;"><span style="border-bottom:1.5px solid #222;padding:0 3px;">${num}</span><span style="padding:0 3px;">${den}</span></span><span style="margin-left:3px;">=</span></span><span class="w-24 border-b border-dotted border-gray-400 h-6 ml-2 flex-shrink-0"></span>`;
            container.appendChild(div);
        }
    } else if (sub === 'avrundning') {
        container.className = '';
        container.style.cssText = 'display:flex;flex-direction:column;justify-content:space-between;width:100%;padding-left:4px;padding-right:4px;';
        const roundTarget = precisionVal;
        const seen = new Set();
        const targetNames = { heltal: 'heltal', '1': 'tiondel', '2': 'hundradel', '3': 'tusendel' };
        for (let i = 0; i < (count || 12); i++) {
            let target, numDecimals, num, rounded, dedupAttempts = 0;
            do {
                if (roundTarget === '0') {
                    const opts = ['heltal', '1', '2'];
                    target = opts[Math.floor(Math.random() * opts.length)];
                } else { target = roundTarget; }
                if (target === 'heltal') {
                    numDecimals = Math.floor(Math.random() * 2) + 1;
                    num = parseFloat((Math.random() * 19 + 1).toFixed(numDecimals));
                    rounded = Math.round(num);
                } else {
                    const base = parseInt(target);
                    numDecimals = base + 1 + (Math.random() < 0.5 ? 1 : 0);
                    num = parseFloat((Math.random() * 19 + 1).toFixed(numDecimals));
                    rounded = parseFloat(num.toFixed(base));
                }
                dedupAttempts++;
            } while (seen.has(`${num.toFixed(numDecimals)}:${target}`) && dedupAttempts < 100);
            seen.add(`${num.toFixed(numDecimals)}:${target}`);
            const numStr = num.toFixed(numDecimals).replace('.', ',');
            const ansStr = target === 'heltal' ? String(rounded) : rounded.toFixed(parseInt(target)).replace('.', ',');
            answers.push(ansStr);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:12px;padding:6px 0;border-bottom:1px solid #e5e7eb;';
            div.innerHTML =
                `<span style="font-size:0.75rem;font-weight:900;color:#9ca3af;flex-shrink:0;min-width:22px;">${i+1}.</span>` +
                `<span style="font-family:'Crimson Pro',serif;font-size:1.05rem;font-weight:600;white-space:nowrap;">Avrunda ${numStr} till närmaste ${targetNames[target]}:</span>` +
                `<div style="border-bottom:2px solid #111;width:140px;height:18px;flex-shrink:0;"></div>`;
            container.appendChild(div);
        }
    }
}
