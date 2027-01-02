import { applyAdaptiveGrid, makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Kategori</label>
            <select id="geo-category" onchange="updateGeometriSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="vinklar">Vinklar</option>
                <option value="omkrets">Omkrets</option>
                <option value="area">Area</option>
            </select>
        </div>
        <div id="geo-shapes-wrapper" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Figurer</label>
            <div class="space-y-2">
                <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="geo-kvadrat" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
                    <label for="geo-kvadrat" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Kvadrat</label>
                </div>
                <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="geo-rektangel" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
                    <label for="geo-rektangel" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Rektangel</label>
                </div>
                <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="geo-triangel" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
                    <label for="geo-triangel" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Triangel</label>
                </div>
                <div class="flex items-center gap-3 p-3 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="geo-cirkel" checked onchange="generateWorksheet()" style="width:24px;height:24px;cursor:pointer;" />
                    <label for="geo-cirkel" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Cirkel</label>
                </div>
            </div>
        </div>`;
}

export function initSettings() {
    updateGeometriSettings();
}

export function getTitle() {
    const cat = document.getElementById('geo-category')?.value ?? 'vinklar';
    const names = { vinklar: 'Vinklar', omkrets: 'Omkrets', area: 'Area' };
    return 'Geometri: ' + (names[cat] || cat);
}

export function updateGeometriSettings() {
    const cat = document.getElementById('geo-category')?.value ?? 'vinklar';
    const title = document.getElementById('paper-title');
    if (title) {
        const names = { vinklar: 'Vinklar', omkrets: 'Omkrets', area: 'Area' };
        title.innerText = 'Geometri: ' + (names[cat] || cat);
    }
    const shapesWrapper = document.getElementById('geo-shapes-wrapper');
    if (shapesWrapper) shapesWrapper.style.display = (cat === 'vinklar') ? 'none' : 'block';
}

function drawAngleSVG(angle) {
    const cx = 75, cy = 85, len = 70, arcR = 20;
    const rad = (angle * Math.PI) / 180;
    const x1 = cx + len, y1 = cy;
    const x2 = +(cx + len * Math.cos(rad)).toFixed(1);
    const y2 = +(cy - len * Math.sin(rad)).toFixed(1);
    const arcX1 = cx + arcR, arcY1 = cy;
    const arcX2 = +(cx + arcR * Math.cos(rad)).toFixed(1);
    const arcY2 = +(cy - arcR * Math.sin(rad)).toFixed(1);
    return `<svg width="150" height="100" viewBox="0 0 150 100" preserveAspectRatio="xMidYMid meet" style="max-width:250px;max-height:250px;"><line x1="${cx}" y1="${cy}" x2="${x1}" y2="${y1}" stroke="black" stroke-width="2" stroke-linecap="round"/><line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="black" stroke-width="2" stroke-linecap="round"/><path d="M ${arcX1} ${arcY1} A ${arcR} ${arcR} 0 0 0 ${arcX2} ${arcY2}" fill="none" stroke="black" stroke-width="1.5"/></svg>`;
}

function drawShapeOmkrets(shape) {
    let svg, answer;
    if (shape === 'kvadrat') {
        const s = Math.floor(Math.random() * 8) + 3;
        answer = `${4 * s} cm`;
        svg = `<svg width="160" height="155" viewBox="0 0 160 155" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <rect x="25" y="22" width="100" height="100" fill="none" stroke="black" stroke-width="2"/>
          <text x="75" y="14" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${s} cm</text>
          <text x="75" y="140" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${s} cm</text>
          <text x="14" y="72" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(-90,14,72)">${s} cm</text>
          <text x="141" y="72" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(90,141,72)">${s} cm</text>
        </svg>`;
    } else if (shape === 'rektangel') {
        const w = Math.floor(Math.random() * 7) + 4, h = Math.floor(Math.random() * 5) + 2;
        answer = `${2 * (w + h)} cm`;
        svg = `<svg width="170" height="120" viewBox="0 0 170 120" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <rect x="22" y="20" width="126" height="72" fill="none" stroke="black" stroke-width="2"/>
          <text x="85" y="13" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${w} cm</text>
          <text x="85" y="109" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${w} cm</text>
          <text x="13" y="56" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(-90,13,56)">${h} cm</text>
          <text x="157" y="56" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(90,157,56)">${h} cm</text>
        </svg>`;
    } else if (shape === 'triangel') {
        const a = Math.floor(Math.random() * 7) + 4, b = Math.floor(Math.random() * 7) + 4, c = Math.floor(Math.random() * 7) + 4;
        answer = `${a + b + c} cm`;
        svg = `<svg width="160" height="140" viewBox="0 0 160 140" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <polygon points="80,16 14,108 146,108" fill="none" stroke="black" stroke-width="2"/>
          <text x="80" y="126" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${a} cm</text>
          <text x="38" y="68" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${b} cm</text>
          <text x="122" y="68" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${c} cm</text>
        </svg>`;
    } else {
        const r = Math.floor(Math.random() * 5) + 3;
        answer = `${(2 * Math.PI * r).toFixed(1).replace('.', ',')} cm`;
        svg = `<svg width="160" height="140" viewBox="0 0 160 140" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <circle cx="80" cy="68" r="52" fill="none" stroke="black" stroke-width="2"/>
          <line x1="80" y1="68" x2="132" y2="68" stroke="black" stroke-width="2"/>
          <text x="106" y="60" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">r = ${r} cm</text>
        </svg>`;
    }
    return { svg, answer };
}

function drawShapeArea(shape) {
    let svg, answer;
    if (shape === 'kvadrat') {
        const s = Math.floor(Math.random() * 8) + 3;
        answer = `${s * s} cm²`;
        svg = `<svg width="160" height="155" viewBox="0 0 160 155" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <rect x="25" y="22" width="100" height="100" fill="none" stroke="black" stroke-width="2"/>
          <text x="75" y="14" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${s} cm</text>
          <text x="14" y="72" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(-90,14,72)">${s} cm</text>
        </svg>`;
    } else if (shape === 'rektangel') {
        const w = Math.floor(Math.random() * 7) + 4, h = Math.floor(Math.random() * 5) + 2;
        answer = `${w * h} cm²`;
        svg = `<svg width="170" height="120" viewBox="0 0 170 120" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <rect x="22" y="20" width="126" height="72" fill="none" stroke="black" stroke-width="2"/>
          <text x="85" y="13" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">${w} cm</text>
          <text x="13" y="56" text-anchor="middle" font-size="12" font-family="Inter,sans-serif" transform="rotate(-90,13,56)">${h} cm</text>
        </svg>`;
    } else if (shape === 'triangel') {
        const b = Math.floor(Math.random() * 8) + 4, h = Math.floor(Math.random() * 6) + 3;
        const areaVal = 0.5 * b * h;
        answer = `${Number.isInteger(areaVal) ? areaVal : areaVal.toFixed(1).replace('.', ',')} cm²`;
        svg = `<svg width="170" height="145" viewBox="0 0 170 145" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <polygon points="85,16 14,112 156,112" fill="none" stroke="black" stroke-width="2"/>
          <line x1="85" y1="16" x2="85" y2="112" stroke="black" stroke-width="1.5" stroke-dasharray="5,3"/>
          <text x="85" y="132" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">b = ${b} cm</text>
          <text x="98" y="62" text-anchor="start" font-size="12" font-family="Inter,sans-serif">h = ${h} cm</text>
        </svg>`;
    } else {
        const r = Math.floor(Math.random() * 5) + 3;
        answer = `${(Math.PI * r * r).toFixed(1).replace('.', ',')} cm²`;
        svg = `<svg width="160" height="140" viewBox="0 0 160 140" preserveAspectRatio="xMidYMid meet" style="max-width:260px;max-height:260px;">
          <circle cx="80" cy="68" r="52" fill="none" stroke="black" stroke-width="2"/>
          <line x1="80" y1="68" x2="132" y2="68" stroke="black" stroke-width="2"/>
          <text x="106" y="60" text-anchor="middle" font-size="12" font-family="Inter,sans-serif">r = ${r} cm</text>
        </svg>`;
    }
    return { svg, answer };
}

export function generate(container, answers, count) {
    const geoCat = document.getElementById('geo-category')?.value ?? 'vinklar';

    if (geoCat === 'vinklar') {
        applyAdaptiveGrid(container, 3);
        container.appendChild(makeInstruction('Mät vinkeln med din gradskiva och skriv svaret.'));
        const angleCount = count || (Math.floor(Math.random() * 4) + 6);
        const seen = new Set();
        for (let i = 0; i < angleCount; i++) {
            let angle, dedupAttempts = 0;
            do { angle = Math.floor(Math.random() * 161) + 10; dedupAttempts++; }
            while (seen.has(angle) && dedupAttempts < 100);
            seen.add(angle);
            answers.push(`${angle}°`);
            const div = document.createElement('div');
            div.className = 'max-w-full h-auto flex flex-col items-center gap-4';
            div.innerHTML = `<span class="self-start text-xs font-bold text-gray-200">#${i+1}</span>${drawAngleSVG(angle)}<p class="text-base text-center mt-1">Mät vinkeln med din gradskiva.</p><p class="text-base mt-1">Svar: _______°</p>`;
            container.appendChild(div);
        }
    } else {
        const selectedShapes = [];
        if (document.getElementById('geo-kvadrat')?.checked) selectedShapes.push('kvadrat');
        if (document.getElementById('geo-rektangel')?.checked) selectedShapes.push('rektangel');
        if (document.getElementById('geo-triangel')?.checked) selectedShapes.push('triangel');
        if (document.getElementById('geo-cirkel')?.checked) selectedShapes.push('cirkel');
        if (selectedShapes.length === 0) selectedShapes.push('kvadrat');
        applyAdaptiveGrid(container, 2);
        container.appendChild(makeInstruction(geoCat === 'omkrets' ? 'Beräkna omkretsen av varje figur.' : 'Beräkna arean av varje figur.'));
        const seen = new Set();
        for (let i = 0; i < (count || 6); i++) {
            const shape = selectedShapes[i % selectedShapes.length];
            const div = document.createElement('div');
            div.className = 'max-w-full h-auto flex flex-col items-center gap-4';
            if (geoCat === 'omkrets') {
                let result, dedupAttempts = 0;
                do { result = drawShapeOmkrets(shape); dedupAttempts++; }
                while (seen.has(`${shape}:${result.answer}`) && dedupAttempts < 100);
                seen.add(`${shape}:${result.answer}`);
                answers.push(result.answer);
                div.innerHTML = `<span class="self-start text-xs font-bold text-gray-200">#${i+1}</span>${result.svg}<p class="text-base text-center mt-1">Räkna ut figurens omkrets.</p><p class="text-base mt-1">Svar: _________________</p>`;
            } else {
                let result, dedupAttempts = 0;
                do { result = drawShapeArea(shape); dedupAttempts++; }
                while (seen.has(`${shape}:${result.answer}`) && dedupAttempts < 100);
                seen.add(`${shape}:${result.answer}`);
                answers.push(result.answer);
                div.innerHTML = `<span class="self-start text-xs font-bold text-gray-200">#${i+1}</span>${result.svg}<p class="text-base text-center mt-1">Räkna ut figurens area.</p><p class="text-base mt-1">Svar: _________________</p>`;
            }
            container.appendChild(div);
        }
    }
}
