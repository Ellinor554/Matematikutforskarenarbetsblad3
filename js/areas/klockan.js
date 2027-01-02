import { applyAdaptiveGrid } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Typ</label>
            <select id="clock-mode" onchange="updateKlockanSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="analog-write">Analog – Skriv tid</option>
                <option value="analog-draw">Analog – Rita visare</option>
                <option value="digital">Text till digital</option>
                <option value="interval">Tidsskillnad</option>
            </select>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Svårighetsgrad</label>
            <select id="clock-difficulty" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="half">Hel/halvtimmar</option>
                <option value="quarter">Kvartssteg</option>
                <option value="five" selected>5-minutersintervall</option>
            </select>
        </div>`;
}

export function getTitle() {
    const mode = document.getElementById('clock-mode')?.value || 'analog-write';
    const names = {
        'analog-write': 'Klockan – Skriv tiden',
        'analog-draw':  'Klockan – Rita visarna',
        'digital':      'Klockan – Digital tid',
        'interval':     'Klockan – Tidsskillnad',
    };
    return names[mode] || 'Klockan';
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Klockan';
    updateKlockanSettings();
}

export function updateKlockanSettings() {
    const mode = document.getElementById('clock-mode')?.value || 'analog-write';
    const count = mode === 'interval' ? 8 : 12;
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = count;
    if (window.setTaskCount) window.setTaskCount(count);
}

const SW_NUMS = ['', 'ett', 'två', 'tre', 'fyra', 'fem', 'sex', 'sju', 'åtta', 'nio', 'tio', 'elva', 'tolv'];

function timeToSwedish(h, m) {
    const nextH = h === 12 ? 1 : h + 1;
    if (m === 0)  return 'klockan ' + SW_NUMS[h];
    if (m === 5)  return 'fem över ' + SW_NUMS[h];
    if (m === 10) return 'tio över ' + SW_NUMS[h];
    if (m === 15) return 'kvart över ' + SW_NUMS[h];
    if (m === 20) return 'tjugo över ' + SW_NUMS[h];
    if (m === 25) return 'fem i halv ' + SW_NUMS[nextH];
    if (m === 30) return 'halv ' + SW_NUMS[nextH];
    if (m === 35) return 'fem över halv ' + SW_NUMS[nextH];
    if (m === 40) return 'tjugo i ' + SW_NUMS[nextH];
    if (m === 45) return 'kvart i ' + SW_NUMS[nextH];
    if (m === 50) return 'tio i ' + SW_NUMS[nextH];
    if (m === 55) return 'fem i ' + SW_NUMS[nextH];
    return h + ':' + (m < 10 ? '0' + m : m);
}

function makeClockSVG(h, m, showHands, px) {
    const hAngle = (h % 12) * 30 + m * 0.5;
    const mAngle = m * 6;
    const ticks = [...Array(60)].map((_, j) => {
        if (j % 5 === 0) return '<line x1="50" y1="5" x2="50" y2="15" stroke="#333" stroke-width="2" transform="rotate(' + (j * 6) + ' 50 50)"/>';
        return '<line x1="50" y1="8" x2="50" y2="12" stroke="#bbb" stroke-width="1" transform="rotate(' + (j * 6) + ' 50 50)"/>';
    }).join('');
    const nums = [...Array(12)].map((_, j) => {
        const ang = (j + 1) * 30 * Math.PI / 180;
        const x = (50 + 35 * Math.sin(ang)).toFixed(1);
        const y = (50 - 35 * Math.cos(ang) + 3.5).toFixed(1);
        return '<text x="' + x + '" y="' + y + '" text-anchor="middle" font-size="9" font-family="Inter,sans-serif" fill="#111" font-weight="600">' + (j + 1) + '</text>';
    }).join('');
    const hands = showHands
        ? '<line x1="50" y1="50" x2="50" y2="26" stroke="#111" stroke-width="3.5" transform="rotate(' + hAngle + ' 50 50)" stroke-linecap="round"/>' +
          '<line x1="50" y1="54" x2="50" y2="16" stroke="#444" stroke-width="2" transform="rotate(' + mAngle + ' 50 50)" stroke-linecap="round"/>'
        : '';
    return '<svg width="' + px + '" height="' + px + '" viewBox="0 0 100 100">' +
        '<circle cx="50" cy="50" r="47" fill="white" stroke="#222" stroke-width="2.5"/>' +
        ticks + nums + '<circle cx="50" cy="50" r="3" fill="#111"/>' + hands + '</svg>';
}

function pickClockTime(seen, allowedMins) {
    let h, m, attempts = 0;
    do {
        h = Math.floor(Math.random() * 12) + 1;
        m = allowedMins[Math.floor(Math.random() * allowedMins.length)];
        attempts++;
    } while (seen.has(h + ':' + m) && attempts < 100);
    seen.add(h + ':' + m);
    return { h, m };
}

function makeInstruction(text) {
    const div = document.createElement('div');
    div.style.cssText = 'grid-column:1/-1;font-size:0.78rem;color:#374151;font-style:italic;margin-bottom:2px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;';
    div.textContent = text;
    return div;
}

export function generate(container, answers, count) {
    const mode = document.getElementById('clock-mode')?.value || 'analog-write';
    const difficulty = document.getElementById('clock-difficulty')?.value || 'five';
    const minutesByDifficulty = { half: [0, 30], quarter: [0, 15, 30, 45], five: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55] };
    const allowedMins = minutesByDifficulty[difficulty] || minutesByDifficulty.five;
    const seenTimes = new Set();

    if (mode === 'analog-write') {
        applyAdaptiveGrid(container, 3);
        container.appendChild(makeInstruction('Vad är klockan? Skriv tiden under varje klocka.'));
        for (let i = 0; i < (count || 12); i++) {
            const { h, m } = pickClockTime(seenTimes, allowedMins);
            const mStr = m < 10 ? '0' + m : m;
            answers.push(h + ':' + mStr + ' (fm) / ' + (h + 12) + ':' + mStr + ' (em)');
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:6px 4px;';
            div.innerHTML = makeClockSVG(h, m, true, 80) +
                '<div style="display:flex;flex-direction:column;gap:8px;width:100%;margin-top:6px;">' +
                '<div style="display:flex;align-items:center;gap:6px;font-size:9.5px;"><span style="white-space:nowrap;font-weight:700;color:#444;min-width:22px;">Fm:</span><div style="flex:1;border-bottom:1.5px solid #999;height:18px;"></div></div>' +
                '<div style="display:flex;align-items:center;gap:6px;font-size:9.5px;"><span style="white-space:nowrap;font-weight:700;color:#444;min-width:22px;">Em:</span><div style="flex:1;border-bottom:1.5px solid #999;height:18px;"></div></div></div>';
            container.appendChild(div);
        }
    } else if (mode === 'analog-draw') {
        applyAdaptiveGrid(container, 4);
        container.appendChild(makeInstruction('Rita ut minutvisare och timvisare på varje klocka.'));
        for (let i = 0; i < (count || 12); i++) {
            const { h, m } = pickClockTime(seenTimes, allowedMins);
            const mStr = m < 10 ? '0' + m : m;
            answers.push(h + ':' + mStr);
            const div = document.createElement('div');
            div.className = 'flex flex-col items-center';
            div.style.cssText = 'gap:4px;padding:4px 2px;';
            div.innerHTML = '<span style="font-size:11px;font-weight:700;color:#222;">' + h + ':' + mStr + '</span>' + makeClockSVG(h, m, false, 75);
            container.appendChild(div);
        }
    } else if (mode === 'digital') {
        applyAdaptiveGrid(container, 2);
        container.appendChild(makeInstruction('Skriv om tiderna till digital form (t.ex. 14:30).'));
        for (let i = 0; i < (count || 12); i++) {
            const { h, m } = pickClockTime(seenTimes, allowedMins);
            const mStr = m < 10 ? '0' + m : m;
            const hStr = h < 10 ? '0' + h : String(h);
            const pmH = (h % 12) + 12;
            answers.push(hStr + ':' + mStr + ' (fm) / ' + pmH + ':' + mStr + ' (em)');
            const swedish = timeToSwedish(h, m);
            const label = swedish.charAt(0).toUpperCase() + swedish.slice(1);
            const div = document.createElement('div');
            div.className = 'flex flex-col';
            div.style.cssText = 'padding:12px 14px;border:1px solid #e5e7eb;border-radius:10px;min-height:120px;justify-content:space-between;';
            div.innerHTML =
                '<span style="font-size:12px;font-style:italic;color:#333;line-height:1.4;">' + label + '</span>' +
                '<div style="display:flex;gap:14px;justify-content:center;margin-top:32px;">' +
                '<div style="display:flex;flex-direction:column;align-items:center;gap:5px;"><span style="font-size:8.5px;font-weight:700;color:#555;">Fm</span>' +
                '<div style="display:inline-flex;align-items:center;gap:4px;background:#f5f5f5;border-radius:6px;padding:6px 10px;font-family:\'Courier New\',monospace;font-size:1.1rem;font-weight:700;color:#333;border:1.5px solid #ccc;letter-spacing:2px;"><span style="min-width:22px;text-align:center;">&nbsp;&nbsp;</span><span style="color:#555;">:</span><span style="min-width:22px;text-align:center;">&nbsp;&nbsp;</span></div></div>' +
                '<div style="display:flex;flex-direction:column;align-items:center;gap:5px;"><span style="font-size:8.5px;font-weight:700;color:#555;">Em</span>' +
                '<div style="display:inline-flex;align-items:center;gap:4px;background:#f5f5f5;border-radius:6px;padding:6px 10px;font-family:\'Courier New\',monospace;font-size:1.1rem;font-weight:700;color:#333;border:1.5px solid #ccc;letter-spacing:2px;"><span style="min-width:22px;text-align:center;">&nbsp;&nbsp;</span><span style="color:#555;">:</span><span style="min-width:22px;text-align:center;">&nbsp;&nbsp;</span></div></div></div>';
            container.appendChild(div);
        }
    } else if (mode === 'interval') {
        applyAdaptiveGrid(container, 2);
        container.appendChild(makeInstruction('Räkna ut hur lång tid det är mellan klocka A och klocka B.'));
        const safeMins = allowedMins.length > 0 ? allowedMins : [0, 15, 30, 45];
        for (let i = 0; i < (count || 8); i++) {
            let h1, m1, h2, m2, t1, t2, attempts2 = 0;
            do {
                h1 = Math.floor(Math.random() * 12) + 1; m1 = safeMins[Math.floor(Math.random() * safeMins.length)];
                h2 = Math.floor(Math.random() * 12) + 1; m2 = safeMins[Math.floor(Math.random() * safeMins.length)];
                t1 = h1 * 60 + m1; t2 = h2 * 60 + m2; attempts2++;
            } while ((t2 <= t1 || t2 - t1 > 180) && attempts2 < 300);
            if (t2 <= t1 || t2 - t1 > 180) { h1 = 2; m1 = 0; h2 = 3; m2 = 30; t1 = 120; t2 = 210; }
            const elapsed = t2 - t1;
            const elH = Math.floor(elapsed / 60), elM = elapsed % 60;
            let elStr;
            if (elH > 0 && elM > 0) elStr = elH + ' tim ' + elM + ' min';
            else if (elH > 0) elStr = elH + ' tim';
            else elStr = elM + ' min';
            answers.push(elStr);
            const m1Str = m1 < 10 ? '0' + m1 : m1;
            const m2Str = m2 < 10 ? '0' + m2 : m2;
            const div = document.createElement('div');
            div.className = 'flex flex-col';
            div.style.cssText = 'gap:6px;padding:8px;border:1px solid #e5e7eb;border-radius:10px;min-height:160px;justify-content:space-between;';
            div.innerHTML =
                '<div style="display:flex;align-items:center;gap:6px;justify-content:center;">' +
                '<div style="display:flex;flex-direction:column;align-items:center;gap:2px;"><span style="font-size:8.5px;font-weight:700;color:#555;">Klocka A</span>' + makeClockSVG(h1, m1, true, 62) + '</div>' +
                '<span style="font-size:1.4rem;color:#bbb;margin-top:-8px;">→</span>' +
                '<div style="display:flex;flex-direction:column;align-items:center;gap:2px;"><span style="font-size:8.5px;font-weight:700;color:#555;">Klocka B</span>' + makeClockSVG(h2, m2, true, 62) + '</div></div>' +
                '<div style="display:flex;align-items:center;gap:4px;font-size:8.5px;margin-top:auto;padding-top:18px;"><span style="color:#444;white-space:nowrap;font-weight:600;">Hur lång tid?</span><div style="flex:1;border-bottom:1.5px solid #999;"></div></div>';
            container.appendChild(div);
        }
    }
}
