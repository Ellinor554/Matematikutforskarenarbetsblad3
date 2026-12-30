import { applyAdaptiveGrid } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Kategori</label>
            <select id="volym-category" onchange="updateVolymSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="omvandling">Volymomvandling</option>
                <option value="berakna">Beräkna Volym (3D)</option>
            </select>
        </div>
        <div id="volym-sub-settings"></div>`;
}

export function initSettings() {
    updateVolymSettings();
}

export function updateVolymSettings() {
    const cat = document.getElementById('volym-category')?.value || 'omvandling';
    const sub = document.getElementById('volym-sub-settings');
    if (!sub) return;
    const titleEl = document.getElementById('paper-title');
    const settingsTitle = document.getElementById('settings-title');

    if (cat === 'omvandling') {
        if (titleEl) titleEl.innerText = 'Volym: Volymomvandling';
        if (settingsTitle) settingsTitle.textContent = 'Inställningar: Volymomvandling';
        sub.innerHTML = `<div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Enheter (välj minst 2)</label>
            <div class="space-y-1">
                ${['l','dl','cl','ml'].map(u => `
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="vunit-${u}" ${['l','dl','ml'].includes(u) ? 'checked' : ''} onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="vunit-${u}" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">${u}</label>
                </div>`).join('')}
            </div>
        </div>`;
    } else {
        if (titleEl) titleEl.innerText = 'Volym: Beräkna Volym';
        if (settingsTitle) settingsTitle.textContent = 'Inställningar: Beräkna Volym';
        sub.innerHTML = `<div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">3D-figurer</label>
            <div class="space-y-1">
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="vshape-ratblock" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="vshape-ratblock" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Rätblock</label>
                </div>
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="vshape-cylinder" onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="vshape-cylinder" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Cylinder</label>
                </div>
            </div>
        </div>`;
    }
}

function drawRatblock() {
    const l = Math.floor(Math.random() * 8) + 2;
    const w = Math.floor(Math.random() * 6) + 2;
    const h = Math.floor(Math.random() * 6) + 2;
    const vol = l * w * h;
    const answer = `${vol} cm³`;
    const key = `${l}x${w}x${h}`;
    const scX = 11, scY = 11, skX = 6, skY = 3.5;
    const fw = l * scX, fh = h * scY, dx = w * skX, dy = w * skY;
    const PAD_LEFT = 30, PAD_TOP = 30, PAD_RIGHT = 60, PAD_BOT = 28;
    const ox = PAD_LEFT, oy = PAD_TOP + dy + fh;
    const totalW = PAD_LEFT + fw + dx + PAD_RIGHT;
    const totalH = PAD_TOP + dy + fh + PAD_BOT;
    const pt = (x, y) => `${x.toFixed(1)},${y.toFixed(1)}`;
    const f_bl = pt(ox, oy), f_br = pt(ox+fw, oy), f_tr = pt(ox+fw, oy-fh), f_tl = pt(ox, oy-fh);
    const b_bl = pt(ox+dx, oy-dy), b_br = pt(ox+fw+dx, oy-dy), b_tr = pt(ox+fw+dx, oy-fh-dy), b_tl = pt(ox+dx, oy-fh-dy);
    const lblLenX = ox + fw/2, lblLenY = oy + 20;
    const lblWidX = ox+fw+dx/2+6, lblWidY = oy - dy/2 + 5;
    const lblHeiX = ox - 8, lblHeiY = oy - fh/2;
    const svg = `<svg width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" preserveAspectRatio="xMidYMid meet" style="max-width:240px;max-height:210px;display:block;">
      <line x1="${(ox+dx).toFixed(1)}" y1="${(oy-dy).toFixed(1)}" x2="${(ox+fw+dx).toFixed(1)}" y2="${(oy-dy).toFixed(1)}" stroke="#aaa" stroke-width="1.2" stroke-dasharray="4,3"/>
      <line x1="${(ox+dx).toFixed(1)}" y1="${(oy-fh-dy).toFixed(1)}" x2="${(ox+fw+dx).toFixed(1)}" y2="${(oy-fh-dy).toFixed(1)}" stroke="#aaa" stroke-width="1.2" stroke-dasharray="4,3"/>
      <line x1="${(ox+dx).toFixed(1)}" y1="${(oy-dy).toFixed(1)}" x2="${(ox+dx).toFixed(1)}" y2="${(oy-fh-dy).toFixed(1)}" stroke="#aaa" stroke-width="1.2" stroke-dasharray="4,3"/>
      <polygon points="${f_tl} ${f_tr} ${b_tr} ${b_tl}" fill="#eef2f7" stroke="black" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="${f_br} ${b_br} ${b_tr} ${f_tr}" fill="#dde4ed" stroke="black" stroke-width="1.8" stroke-linejoin="round"/>
      <polygon points="${f_bl} ${f_br} ${f_tr} ${f_tl}" fill="white" stroke="black" stroke-width="1.8" stroke-linejoin="round"/>
      <text x="${lblLenX.toFixed(1)}" y="${lblLenY.toFixed(1)}" text-anchor="middle" dominant-baseline="hanging" font-size="12" font-family="Inter,sans-serif" font-weight="600" fill="#333">${l} cm</text>
      <text x="${lblWidX.toFixed(1)}" y="${lblWidY.toFixed(1)}" text-anchor="start" dominant-baseline="middle" font-size="12" font-family="Inter,sans-serif" font-weight="600" fill="#333">${w} cm</text>
      <text x="${lblHeiX.toFixed(1)}" y="${lblHeiY.toFixed(1)}" text-anchor="middle" dominant-baseline="middle" font-size="12" font-family="Inter,sans-serif" font-weight="600" fill="#333" transform="rotate(-90,${lblHeiX.toFixed(1)},${lblHeiY.toFixed(1)})">${h} cm</text>
    </svg>`;
    return { svg, answer, key };
}

function drawCylinder() {
    const r = Math.floor(Math.random() * 4) + 2;
    const h = Math.floor(Math.random() * 7) + 3;
    const vol = (Math.PI * r * r * h).toFixed(1);
    const answer = `${vol} cm³`;
    const key = `cyl${r}x${h}`;
    const ew = 56, eh = 18, cylH = Math.min(h * 11, 110);
    const PAD = 20, LBL_RIGHT = 55;
    const cx = PAD + ew / 2, topY = PAD + eh / 2, botY = topY + cylH;
    const totalW = PAD + ew + LBL_RIGHT, totalH = botY + eh / 2 + PAD;
    const svg = `<svg width="${totalW}" height="${totalH}" viewBox="0 0 ${totalW} ${totalH}" preserveAspectRatio="xMidYMid meet" style="max-width:210px;max-height:200px;display:block;">
      <ellipse cx="${cx}" cy="${botY}" rx="${ew/2}" ry="${eh/2}" fill="#dde4ed" stroke="black" stroke-width="1.8"/>
      <rect x="${cx - ew/2}" y="${topY}" width="${ew}" height="${cylH}" fill="white" stroke="none"/>
      <line x1="${cx - ew/2}" y1="${topY}" x2="${cx - ew/2}" y2="${botY}" stroke="black" stroke-width="1.8"/>
      <line x1="${cx + ew/2}" y1="${topY}" x2="${cx + ew/2}" y2="${botY}" stroke="black" stroke-width="1.8"/>
      <ellipse cx="${cx}" cy="${topY}" rx="${ew/2}" ry="${eh/2}" fill="#eef2f7" stroke="black" stroke-width="1.8"/>
      <line x1="${cx}" y1="${topY}" x2="${cx + ew/2}" y2="${topY}" stroke="black" stroke-width="1.5" stroke-dasharray="3,2"/>
      <text x="${cx + ew/2 + 8}" y="${topY - 4}" text-anchor="start" dominant-baseline="auto" font-size="12" font-family="Inter,sans-serif" font-weight="600" fill="#333">r = ${r} cm</text>
      <text x="${cx + ew/2 + 8}" y="${(topY + botY)/2 + 4}" text-anchor="start" dominant-baseline="middle" font-size="12" font-family="Inter,sans-serif" font-weight="600" fill="#333">h = ${h} cm</text>
    </svg>`;
    return { svg, answer, key };
}

export function generate(container, answers) {
    const volymCat = document.getElementById('volym-category')?.value || 'omvandling';

    if (volymCat === 'omvandling') {
        const VOL_FACTORS = { l: 1000, dl: 100, cl: 10, ml: 1 };
        const VOL_ORDER = ['l', 'dl', 'cl', 'ml'];
        const selectedVol = VOL_ORDER.filter(u => { const el = document.getElementById('vunit-' + u); return el && el.checked; });
        if (selectedVol.length < 2) {
            container.className = 'flex items-center justify-center';
            container.style.cssText = '';
            container.innerHTML = '<p class="text-gray-400 italic text-xl mt-16 text-center">Välj minst 2 enheter ovan.</p>';
            return;
        }
        applyAdaptiveGrid(container, 2);
        const seen = new Set();
        for (let i = 0; i < 18; i++) {
            let fromUnit, toUnit, amount, answerNum, dedupAttempts = 0;
            do {
                const idx1 = Math.floor(Math.random() * selectedVol.length);
                let idx2;
                do { idx2 = Math.floor(Math.random() * selectedVol.length); } while (idx2 === idx1);
                fromUnit = selectedVol[idx1]; toUnit = selectedVol[idx2];
                const fromFactor = VOL_FACTORS[fromUnit], toFactor = VOL_FACTORS[toUnit];
                if (fromFactor > toFactor) {
                    const choices = [0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 0.25, 0.75, 1.25];
                    amount = choices[Math.floor(Math.random() * choices.length)];
                    answerNum = amount * (fromFactor / toFactor);
                } else {
                    const conv = toFactor / fromFactor;
                    const k = Math.floor(Math.random() * 15) + 1;
                    amount = k * conv; answerNum = k;
                }
                dedupAttempts++;
            } while (seen.has(`${amount}${fromUnit}>${toUnit}`) && dedupAttempts < 100);
            seen.add(`${amount}${fromUnit}>${toUnit}`);
            const fmtNum = n => Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, '').replace('.', ',');
            answers.push(`${fmtNum(answerNum)} ${toUnit}`);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;width:100%;';
            div.innerHTML =
                `<span style="font-size:9px;font-weight:700;color:#d1d5db;width:18px;flex-shrink:0;line-height:1;">${i+1}</span>` +
                `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;white-space:nowrap;">${fmtNum(amount)} ${fromUnit} =</span>` +
                `<span style="border-bottom:1.5px solid #222;width:80px;flex-shrink:0;margin-left:8px;display:inline-block;"></span>` +
                `<span style="font-size:1.05rem;font-weight:700;font-family:'Crimson Pro',serif;margin-left:6px;flex-shrink:0;">${toUnit}</span>`;
            container.appendChild(div);
        }
    } else {
        const useRatblock = document.getElementById('vshape-ratblock')?.checked ?? true;
        const useCylinder = document.getElementById('vshape-cylinder')?.checked ?? false;
        const shapes = [];
        if (useRatblock) shapes.push('ratblock');
        if (useCylinder) shapes.push('cylinder');
        if (shapes.length === 0) shapes.push('ratblock');
        applyAdaptiveGrid(container, 2);
        const seen = new Set();
        for (let i = 0; i < 6; i++) {
            const shape = shapes[i % shapes.length];
            let result, dedupAttempts = 0;
            do { result = shape === 'ratblock' ? drawRatblock() : drawCylinder(); dedupAttempts++; }
            while (seen.has(result.key) && dedupAttempts < 100);
            seen.add(result.key);
            answers.push(result.answer);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;flex-direction:column;align-items:center;padding:12px 8px;border:1px solid #f0f0f0;border-radius:12px;';
            div.innerHTML = `
                <span style="align-self:flex-start;font-size:8px;font-weight:700;color:#d1d5db;text-transform:uppercase;margin-bottom:6px;">#${i+1}</span>
                <div style="flex:1;width:100%;display:flex;justify-content:center;align-items:center;min-height:0;overflow:hidden;">${result.svg}</div>
                <p style="font-size:0.82rem;font-weight:600;color:#6b7280;text-align:center;margin-top:6px;margin-bottom:2px;">Beräkna volymen.</p>
                <p style="font-size:0.82rem;margin-top:2px;">Svar: _________________</p>`;
            container.appendChild(div);
        }
    }
}
