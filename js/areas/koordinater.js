import { makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Systemtyp</label>
            <select id="koord-system" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="first_quadrant">Första kvadranten (0 till 10)</option>
                <option value="four_quadrants">Fyra kvadranter (-10 till 10)</option>
            </select>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Uppgiftstyp</label>
            <select id="koord-task" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="satt_ut">Sätt ut punkter</option>
                <option value="las_av">Läs av punkter</option>
            </select>
        </div>`;
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Koordinatsystem';
}

function buildKoordSVG(systemType, points, taskType) {
    const isFirst = systemType === 'first_quadrant';
    const CELL = isFirst ? 21 : 15;
    const UNITS = isFirst ? 10 : 20;
    const HALF = UNITS / 2;
    const PL = 30, PT = 20, PR = 24, PB = 26;
    const GRID = CELL * UNITS;
    const W = PL + GRID + PR, H = PT + GRID + PB;
    const OX = isFirst ? PL : PL + GRID / 2;
    const OY = isFirst ? PT + GRID : PT + GRID / 2;
    const px = x => OX + x * CELL;
    const py = y => OY - y * CELL;
    const xMin = isFirst ? 0 : -HALF, xMax = isFirst ? UNITS : HALF;
    const yMin = isFirst ? 0 : -HALF, yMax = isFirst ? UNITS : HALF;

    let gridLines = '';
    for (let i = xMin; i <= xMax; i++) {
        const isMajor = isFirst ? true : (i % 5 === 0);
        gridLines += `<line x1="${px(i).toFixed(1)}" y1="${py(yMin).toFixed(1)}" x2="${px(i).toFixed(1)}" y2="${py(yMax).toFixed(1)}" stroke="${isMajor ? '#ccc' : '#e8e8e8'}" stroke-width="${isMajor ? '0.7' : '0.4'}"/>`;
    }
    for (let j = yMin; j <= yMax; j++) {
        const isMajor = isFirst ? true : (j % 5 === 0);
        gridLines += `<line x1="${px(xMin).toFixed(1)}" y1="${py(j).toFixed(1)}" x2="${px(xMax).toFixed(1)}" y2="${py(j).toFixed(1)}" stroke="${isMajor ? '#ccc' : '#e8e8e8'}" stroke-width="${isMajor ? '0.7' : '0.4'}"/>`;
    }

    let axes = '';
    const xAxisY = py(0).toFixed(1), yAxisX = px(0).toFixed(1);
    const xEnd = (px(xMax) + 10).toFixed(1), yEnd = (py(yMax) - 10).toFixed(1);
    const xStart = (px(xMin) - 4).toFixed(1), yStart = (py(yMin) + 4).toFixed(1);
    axes += `<line x1="${xStart}" y1="${xAxisY}" x2="${xEnd}" y2="${xAxisY}" stroke="#222" stroke-width="1.8"/>`;
    axes += `<line x1="${yAxisX}" y1="${yStart}" x2="${yAxisX}" y2="${yEnd}" stroke="#222" stroke-width="1.8"/>`;
    const axE = parseFloat(xEnd), ayE = parseFloat(xAxisY);
    axes += `<polygon points="${axE},${ayE} ${axE-6},${ayE-3} ${axE-6},${ayE+3}" fill="#222"/>`;
    const bxE = parseFloat(yAxisX), byE = parseFloat(yEnd);
    axes += `<polygon points="${bxE},${byE} ${bxE-3},${byE+6} ${bxE+3},${byE+6}" fill="#222"/>`;
    axes += `<text x="${(axE+5).toFixed(1)}" y="${(ayE+4).toFixed(1)}" font-size="13" font-weight="700" font-style="italic" fill="#222" font-family="Inter,sans-serif">x</text>`;
    axes += `<text x="${(bxE+5).toFixed(1)}" y="${(byE+1).toFixed(1)}" font-size="13" font-weight="700" font-style="italic" fill="#222" font-family="Inter,sans-serif">y</text>`;

    let labels = '';
    const numFS = isFirst ? 9 : 7, step = isFirst ? 1 : 2, tickLen = 3;
    for (let i = xMin; i <= xMax; i++) {
        if (i === 0 || i % step !== 0) continue;
        const tx = px(i).toFixed(1), ty = py(0).toFixed(1);
        axes += `<line x1="${tx}" y1="${(parseFloat(ty)-tickLen).toFixed(1)}" x2="${tx}" y2="${(parseFloat(ty)+tickLen).toFixed(1)}" stroke="#222" stroke-width="1"/>`;
        labels += `<text x="${tx}" y="${(parseFloat(ty)+16).toFixed(1)}" font-size="${numFS}" fill="#555" text-anchor="middle" font-family="Inter,sans-serif">${i}</text>`;
    }
    for (let j = yMin; j <= yMax; j++) {
        if (j === 0 || j % step !== 0) continue;
        const tx = px(0).toFixed(1), ty = py(j).toFixed(1);
        axes += `<line x1="${(parseFloat(tx)-tickLen).toFixed(1)}" y1="${ty}" x2="${(parseFloat(tx)+tickLen).toFixed(1)}" y2="${ty}" stroke="#222" stroke-width="1"/>`;
        labels += `<text x="${(parseFloat(tx)-6).toFixed(1)}" y="${(parseFloat(ty)+3).toFixed(1)}" font-size="${numFS}" fill="#555" text-anchor="end" font-family="Inter,sans-serif">${j}</text>`;
    }
    labels += `<text x="${(px(0)-6).toFixed(1)}" y="${(py(0)+14).toFixed(1)}" font-size="${numFS}" fill="#555" text-anchor="end" font-family="Inter,sans-serif">0</text>`;

    let plotted = '';
    if (taskType === 'las_av' && points) {
        points.forEach(pt => {
            const cx = parseFloat(px(pt.x).toFixed(1)), cy = parseFloat(py(pt.y).toFixed(1));
            plotted += `<circle cx="${cx}" cy="${cy}" r="${isFirst ? 4 : 3.5}" fill="#4f7c75" stroke="white" stroke-width="1.5"/>`;
            const lx = (cx + (pt.x <= xMax - (isFirst ? 1 : 2) ? 7 : -7)).toFixed(1);
            const ly = (cy - 7).toFixed(1);
            const anchor = pt.x <= xMax - (isFirst ? 1 : 2) ? 'start' : 'end';
            plotted += `<text x="${lx}" y="${ly}" font-size="11" font-weight="700" fill="#4f7c75" text-anchor="${anchor}" font-family="Inter,sans-serif">${pt.label}</text>`;
        });
    }
    return `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" style="display:block;flex-shrink:0;" xmlns="http://www.w3.org/2000/svg">${gridLines}${axes}${labels}${plotted}</svg>`;
}

export function generate(container, answers, count) {
    const systemType = document.getElementById('koord-system')?.value || 'first_quadrant';
    const taskType = document.getElementById('koord-task')?.value || 'satt_ut';
    const LETTERS = 'ABCDEFGH';

    container.className = '';
    container.style.cssText = 'display:flex;flex-direction:column;gap:20px;';
    container.appendChild(makeInstruction(taskType === 'satt_ut' ? 'Sätt ut punkterna i koordinatsystemet.' : 'Läs av och skriv koordinaterna för varje punkt.'));

    function genKoordPoints(sysType) {
        const isFirst = sysType === 'first_quadrant';
        const count = Math.floor(Math.random() * 4) + 5;
        const seen = new Set();
        const pts = [];
        let attempts = 0;
        while (pts.length < count && attempts < 300) {
            attempts++;
            const x = isFirst ? (Math.floor(Math.random() * 9) + 1) : (Math.floor(Math.random() * 19) - 9);
            const y = isFirst ? (Math.floor(Math.random() * 9) + 1) : (Math.floor(Math.random() * 19) - 9);
            const key = `${x},${y}`;
            if (!seen.has(key)) { seen.add(key); pts.push({ x, y, label: LETTERS[pts.length] }); }
        }
        return pts;
    }

    for (let t = 0; t < (count || 2); t++) {
        const points = genKoordPoints(systemType);
        const taskDiv = document.createElement('div');
        taskDiv.style.cssText = 'display:flex;align-items:flex-start;flex:1;min-height:0;gap:24px;border:1px solid #f0f0f0;border-radius:14px;padding:14px 18px;';
        const svgStr = buildKoordSVG(systemType, points, taskType);
        let rightHTML = '';
        if (taskType === 'satt_ut') {
            points.forEach(p => answers.push(`${p.label}: (${p.x}, ${p.y})`));
            rightHTML = `
                <p style="font-size:0.78rem;font-weight:700;color:#4a4b50;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px;">Uppgift ${t + 1} — Sätt ut punkterna i koordinatsystemet</p>
                <div style="display:flex;flex-direction:column;gap:7px;">
                    ${points.map(p => `<div style="font-size:1rem;font-weight:600;font-family:'Crimson Pro',serif;">${p.label}:&ensp;(${p.x},&thinsp;${p.y})</div>`).join('')}
                </div>`;
        } else {
            points.forEach(p => answers.push(`${p.label}: (${p.x}, ${p.y})`));
            rightHTML = `
                <p style="font-size:0.78rem;font-weight:700;color:#4a4b50;text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px;">Uppgift ${t + 1} — Läs av koordinaterna för varje punkt</p>
                <div style="display:flex;flex-direction:column;gap:9px;">
                    ${points.map(p => `<div style="font-size:1rem;font-weight:600;font-family:'Crimson Pro',serif;">${p.label}:&ensp;(<span style="display:inline-block;width:32px;border-bottom:1.5px solid #333;">&nbsp;</span>,&ensp;<span style="display:inline-block;width:32px;border-bottom:1.5px solid #333;">&nbsp;</span>)</div>`).join('')}
                </div>`;
        }
        taskDiv.innerHTML = `<div style="flex-shrink:0;">${svgStr}</div><div style="flex:1;display:flex;flex-direction:column;">${rightHTML}</div>`;
        container.appendChild(taskDiv);
    }
}
