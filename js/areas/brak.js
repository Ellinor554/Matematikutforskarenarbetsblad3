import { makeInstruction } from '../utils.js';

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Uppgiftstyp</label>
            <select id="frac-task-type" onchange="updateBråkSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="visual">Skriv bråket (Cirklar/Rektanglar)</option>
                <option value="addsub">Addition och subtraktion (samma nämnare)</option>
                <option value="fracpct">Bråk till procent</option>
                <option value="compare">Jämföra bråk</option>
                <option value="mixed">Bråkform och Blandad form</option>
                <option value="simplify">Förkorta och förlänga bråk</option>
                <option value="triple">Trippelkopplingen (Bråk, Decimal, Procent)</option>
            </select>
        </div>
        <div id="frac-sub-settings"></div>`;
}

export function initSettings() {
    updateBråkSettings();
}

export function getTitle() {
    const taskType = document.getElementById('frac-task-type')?.value || 'visual';
    const names = {
        visual: 'Bråk & Procent: Skriv bråket', addsub: 'Bråk & Procent: Addition och subtraktion',
        fracpct: 'Bråk & Procent: Bråk till procent', compare: 'Bråk & Procent: Jämföra bråk',
        mixed: 'Bråk & Procent: Bråkform och Blandad form', simplify: 'Bråk & Procent: Förkorta och förlänga',
        triple: 'Bråk & Procent: Trippelkopplingen'
    };
    return names[taskType] || 'Bråk & Procent';
}

export function updateBråkSettings() {
    const taskType = document.getElementById('frac-task-type')?.value || 'visual';
    const title = document.getElementById('paper-title');
    const settingsTitle = document.getElementById('settings-title');
    const subSettings = document.getElementById('frac-sub-settings');
    const names = {
        visual: 'Bråk & Procent: Skriv bråket', addsub: 'Bråk & Procent: Addition och subtraktion',
        fracpct: 'Bråk & Procent: Bråk till procent', compare: 'Bråk & Procent: Jämföra bråk',
        mixed: 'Bråk & Procent: Bråkform och Blandad form', simplify: 'Bråk & Procent: Förkorta och förlänga',
        triple: 'Bråk & Procent: Trippelkopplingen'
    };
    if (title) title.innerText = names[taskType] || 'Bråk & Procent';
    if (settingsTitle) settingsTitle.textContent = (names[taskType] || 'Bråk & Procent');
    if (!subSettings) return;
    let subHTML = '';
    if (taskType === 'visual') {
        subHTML += `<div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Figur</label>
            <select id="frac-style" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="circle">Cirkel</option><option value="rect">Rektangel</option>
            </select>
        </div>`;
    }
    if (['visual', 'addsub', 'compare', 'triple'].includes(taskType)) {
        subHTML += `<div style="margin-top:12px;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:8px;">Val av nämnare</label>
            <div class="space-y-2">
                ${[2,3,4,5,6,8,10,12].map(d => `
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="frac-den-${d}" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;" />
                    <label for="frac-den-${d}" class="font-bold text-soft-text cursor-pointer" style="font-size:0.85rem;">Nämnare ${d}</label>
                </div>`).join('')}
            </div>
        </div>`;
    }
    subSettings.innerHTML = subHTML;
}

function fracSVG(num, den, fontSize) {
    const fs = fontSize || 14;
    const w = Math.max(fs * 1.6, 30), h = fs * 2.8;
    return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="vertical-align:middle;display:inline-block;">` +
        `<text x="${w/2}" y="${fs}" text-anchor="middle" font-size="${fs}" font-family="Inter,sans-serif" font-weight="700">${num}</text>` +
        `<line x1="2" y1="${h/2}" x2="${w-2}" y2="${h/2}" stroke="#333" stroke-width="1.5"/>` +
        `<text x="${w/2}" y="${h-2}" text-anchor="middle" font-size="${fs}" font-family="Inter,sans-serif" font-weight="700">${den}</text></svg>`;
}

function ansBox(w) {
    const bw = w || 60;
    return `<svg width="${bw}" height="32" viewBox="0 0 ${bw} 32" style="vertical-align:middle;display:inline-block;"><rect x="1" y="1" width="${bw-2}" height="30" rx="4" fill="white" stroke="#555" stroke-width="1.5"/></svg>`;
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }

function getCheckedDenominators() {
    const all = [2, 3, 4, 5, 6, 8, 10, 12];
    const checked = all.filter(d => { const cb = document.getElementById('frac-den-' + d); return cb ? cb.checked : true; });
    return checked.length > 0 ? checked : all;
}

function createFractionCircle(den, num, size) {
    let paths = '';
    const center = 50, radius = 45;
    for (let i = 0; i < den; i++) {
        const s = (i * 360 / den) - 90, e = ((i + 1) * 360 / den) - 90;
        const x1 = center + radius * Math.cos(Math.PI * s / 180), y1 = center + radius * Math.sin(Math.PI * s / 180);
        const x2 = center + radius * Math.cos(Math.PI * e / 180), y2 = center + radius * Math.sin(Math.PI * e / 180);
        paths += `<path d="M ${center} ${center} L ${x1} ${y1} A ${radius} ${radius} 0 0 1 ${x2} ${y2} Z" fill="${i < num ? '#555555' : 'none'}" stroke="black" stroke-width="1" />`;
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 100 100">${paths}</svg>`;
}

function createFractionRect(den, num, size) {
    let rects = '';
    const totalW = 120, w = totalW / den;
    for (let i = 0; i < den; i++) rects += `<rect x="${i*w}" y="0" width="${w}" height="30" fill="${i < num ? '#555555' : 'none'}" stroke="black" stroke-width="1" />`;
    return `<svg width="${size}" height="30" viewBox="0 0 ${totalW} 30">${rects}</svg>`;
}

export function generate(container, answers, count) {
    const fracTaskType = document.getElementById('frac-task-type')?.value || 'visual';

    if (fracTaskType === 'visual') {
        const style = document.getElementById('frac-style')?.value || 'circle';
        container.className = '';
        container.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:12px;';
        container.appendChild(makeInstruction('Skriv bråket som visar den skuggade delen.'));
        const seen = new Set();
        for (let i = 0; i < (count || 15); i++) {
            let den, num, dedupAttempts = 0;
            const allowedDens = getCheckedDenominators();
            do {
                den = allowedDens[Math.floor(Math.random() * allowedDens.length)];
                num = Math.floor(Math.random() * (den - 1)) + 1;
                dedupAttempts++;
            } while (seen.has(`${num}/${den}`) && dedupAttempts < 100);
            seen.add(`${num}/${den}`);
            answers.push(`${num}/${den}`);
            const div = document.createElement('div');
            div.className = 'flex flex-col items-center gap-2 p-3 border border-gray-50 rounded-xl';
            const svg = style === 'circle' ? createFractionCircle(den, num, 75) : createFractionRect(den, num, 120);
            div.innerHTML = `<span class="self-start text-[8px] font-bold text-gray-200">#${i+1}</span>${svg}<div class="text-[10px] italic text-gray-400 mt-1">Svar: _______</div>`;
            container.appendChild(div);
        }

    } else if (fracTaskType === 'addsub') {
        container.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:14px 20px;';
        container.appendChild(makeInstruction('Beräkna och skriv svaret som ett bråk.'));
        const dens = getCheckedDenominators();
        const seenAdd = new Set();
        for (let i = 0; i < (count || 12); i++) {
            let isAdd, den, a, b;
            for (let attempt = 0; attempt < 60; attempt++) {
                isAdd = Math.random() < 0.5;
                den = dens[Math.floor(Math.random() * dens.length)];
                if (isAdd) { a = Math.floor(Math.random() * (den - 1)) + 1; b = Math.floor(Math.random() * (den - a)) + 1; }
                else { b = Math.floor(Math.random() * (den - 1)) + 1; a = Math.floor(Math.random() * (den - b)) + 1 + b; }
                if (!seenAdd.has(`${isAdd}:${a}:${b}:${den}`)) { seenAdd.add(`${isAdd}:${a}:${b}:${den}`); break; }
            }
            const resNum = isAdd ? a + b : a - b;
            const g = gcd(resNum, den);
            const simplNum = resNum / g, simplDen = den / g;
            const answerStr = simplDen === 1 ? `${simplNum}` : `${simplNum}/${simplDen}`;
            answers.push(answerStr);
            const op = isAdd ? '+' : '−';
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;min-height:56px;';
            div.innerHTML = `<span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span>` + fracSVG(a, den, 15) + `<span style="font-size:16px;font-weight:700;margin:0 2px;">${op}</span>` + fracSVG(b, den, 15) + `<span style="font-size:16px;font-weight:700;margin:0 2px;">=</span>` + ansBox(64);
            container.appendChild(div);
        }

    } else if (fracTaskType === 'fracpct') {
        container.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:14px 20px;';
        container.appendChild(makeInstruction('Skriv om varje bråk till procent.'));
        const pairs = [
            {num:1,den:2,pct:50},{num:1,den:4,pct:25},{num:3,den:4,pct:75},{num:1,den:5,pct:20},
            {num:2,den:5,pct:40},{num:3,den:5,pct:60},{num:4,den:5,pct:80},{num:1,den:10,pct:10},
            {num:3,den:10,pct:30},{num:7,den:10,pct:70},{num:1,den:8,pct:12.5},{num:3,den:8,pct:37.5},
            {num:5,den:8,pct:62.5},{num:1,den:20,pct:5},{num:1,den:25,pct:4}
        ];
        const shuffled = [...pairs];
        for (let s = shuffled.length - 1; s > 0; s--) {
            const j = Math.floor(Math.random() * (s + 1));
            [shuffled[s], shuffled[j]] = [shuffled[j], shuffled[s]];
        }
        shuffled.splice(count || 12);
        shuffled.forEach((p, i) => {
            answers.push(`${p.pct}%`);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;min-height:56px;';
            div.innerHTML = `<span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span>` + fracSVG(p.num, p.den, 15) + `<span style="font-size:16px;font-weight:700;margin:0 6px;">=</span>` + ansBox(68) + `<span style="font-size:14px;font-weight:700;margin-left:2px;">%</span>`;
            container.appendChild(div);
        });

    } else if (fracTaskType === 'compare') {
        container.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:14px 20px;';
        container.appendChild(makeInstruction('Jämför bråken och skriv < , > eller = i rutan.'));
        const denList = getCheckedDenominators();
        const allDens = [2, 3, 4, 5, 6, 8, 10, 12];
        const seenCmp = new Set();
        for (let i = 0; i < (count || 10); i++) {
            let den1, den2, num1, num2;
            for (let attempt = 0; attempt < 60; attempt++) {
                den1 = denList[Math.floor(Math.random() * denList.length)];
                const pool2 = (denList.length > 1 ? denList : allDens).filter(d => d !== den1);
                den2 = pool2[Math.floor(Math.random() * pool2.length)];
                num1 = Math.floor(Math.random() * (den1 - 1)) + 1;
                num2 = Math.floor(Math.random() * (den2 - 1)) + 1;
                if (!seenCmp.has(`${num1}/${den1}:${num2}/${den2}`)) { seenCmp.add(`${num1}/${den1}:${num2}/${den2}`); break; }
            }
            const val1 = num1 / den1, val2 = num2 / den2;
            const ans = val1 > val2 ? '>' : val1 < val2 ? '<' : '=';
            answers.push(ans);
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:6px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;min-height:56px;';
            div.innerHTML = `<span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span>` + fracSVG(num1, den1, 15) + ansBox(44) + fracSVG(num2, den2, 15);
            container.appendChild(div);
        }

    } else if (fracTaskType === 'mixed') {
        container.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:18px 24px;';
        container.appendChild(makeInstruction('Skriv om till blandad form eller bråkform enligt anvisning.'));
        const dens2 = [2, 3, 4, 5, 6, 8, 10];
        const seenMix = new Set();
        for (let i = 0; i < (count || 10); i++) {
            const isToImproper = i % 2 === 0;
            let den, whole, part;
            for (let attempt = 0; attempt < 60; attempt++) {
                den = dens2[Math.floor(Math.random() * dens2.length)];
                whole = Math.floor(Math.random() * 4) + 1;
                part = Math.floor(Math.random() * (den - 1)) + 1;
                if (!seenMix.has(`${isToImproper}:${whole}:${part}:${den}`)) { seenMix.add(`${isToImproper}:${whole}:${part}:${den}`); break; }
            }
            const improperNum = whole * den + part;
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:14px 16px;border:1px solid #e5e7eb;border-radius:10px;min-height:80px;';
            if (isToImproper) {
                answers.push(`${improperNum}/${den}`);
                div.innerHTML = `<span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span><span style="font-size:17px;font-weight:700;">${whole}</span>` + fracSVG(part, den, 15) + `<span style="font-size:17px;font-weight:700;margin:0 4px;">=</span>` + ansBox(72) + `<span style="font-size:11px;color:#5b80a5;font-weight:700;margin-left:6px;">(Bråkform)</span>`;
            } else {
                const w2 = Math.floor(improperNum / den), r2 = improperNum % den;
                const ansStr = r2 === 0 ? `${w2}` : `${w2} ${r2}/${den}`;
                answers.push(ansStr);
                div.innerHTML = `<span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span>` + fracSVG(improperNum, den, 15) + `<span style="font-size:17px;font-weight:700;margin:0 4px;">=</span>` + ansBox(72) + `<span style="font-size:11px;color:#4f7c75;font-weight:700;margin-left:6px;">(Blandad form)</span>`;
            }
            container.appendChild(div);
        }

    } else if (fracTaskType === 'simplify') {
        container.style.cssText = 'display:grid;grid-template-columns:repeat(2,1fr);gap:16px 20px;';
        container.appendChild(makeInstruction('Förkorta eller förläng bråken enligt anvisning.'));
        const factors = [2, 3, 4, 5, 6];
        const baseNumers = [1, 2, 3, 4, 5, 6];
        const baseDens = [2, 3, 4, 5, 6, 7, 8, 10];
        const seenSimp = new Set();
        for (let i = 0; i < (count || 12); i++) {
            const isSimplify = i % 2 === 0;
            let factor, sNum, sDen;
            for (let attempt = 0; attempt < 60; attempt++) {
                factor = factors[Math.floor(Math.random() * factors.length)];
                sNum = baseNumers[Math.floor(Math.random() * baseNumers.length)];
                const validDens = baseDens.filter(d => d > sNum);
                sDen = validDens[Math.floor(Math.random() * validDens.length)] || (sNum + 2);
                if (!seenSimp.has(`${isSimplify}:${sNum}:${sDen}:${factor}`)) { seenSimp.add(`${isSimplify}:${sNum}:${sDen}:${factor}`); break; }
            }
            const bigNum = sNum * factor, bigDen = sDen * factor;
            const div = document.createElement('div');
            div.style.cssText = 'display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid #e5e7eb;border-radius:10px;min-height:72px;';
            if (isSimplify) {
                answers.push(`${sNum}/${sDen}`);
                div.innerHTML = `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span><span style="font-size:11px;font-weight:700;color:#5b80a5;background:#f0f4f9;padding:2px 7px;border-radius:6px;">Förkorta med ${factor}</span></div><div style="display:flex;align-items:center;gap:8px;">` + fracSVG(bigNum, bigDen, 15) + `<span style="font-size:16px;font-weight:700;margin:0 4px;">=</span>` + ansBox(60) + `</div>`;
            } else {
                answers.push(`${bigNum}/${bigDen}`);
                div.innerHTML = `<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;"><span style="font-size:10px;font-weight:700;color:#bbb;min-width:18px;">${i+1}.</span><span style="font-size:11px;font-weight:700;color:#4f7c75;background:#f0f7f4;padding:2px 7px;border-radius:6px;">Förläng med ${factor}</span></div><div style="display:flex;align-items:center;gap:8px;">` + fracSVG(sNum, sDen, 15) + `<span style="font-size:16px;font-weight:700;margin:0 4px;">=</span>` + ansBox(60) + `</div>`;
            }
            container.appendChild(div);
        }

    } else if (fracTaskType === 'triple') {
        container.appendChild(makeInstruction('Fyll i de tomma rutorna – varje rad ska visa samma värde som bråk, decimal och procent.'));
        const allTriples = [
            {f:'1/2',den:2,d:'0,5',p:'50%'},{f:'1/4',den:4,d:'0,25',p:'25%'},{f:'3/4',den:4,d:'0,75',p:'75%'},
            {f:'1/5',den:5,d:'0,2',p:'20%'},{f:'2/5',den:5,d:'0,4',p:'40%'},{f:'3/5',den:5,d:'0,6',p:'60%'},
            {f:'4/5',den:5,d:'0,8',p:'80%'},{f:'1/10',den:10,d:'0,1',p:'10%'},{f:'3/10',den:10,d:'0,3',p:'30%'},
            {f:'7/10',den:10,d:'0,7',p:'70%'},{f:'1/8',den:8,d:'0,125',p:'12,5%'},{f:'3/8',den:8,d:'0,375',p:'37,5%'},
            {f:'1/3',den:3,d:'0,333...',p:'33,3%'},{f:'2/3',den:3,d:'0,667...',p:'66,7%'}
        ];
        const checkedDens = getCheckedDenominators();
        const filtered = allTriples.filter(t => checkedDens.includes(t.den));
        const pool = filtered.length > 0 ? [...filtered] : [...allTriples];
        for (let s = pool.length - 1; s > 0; s--) {
            const j = Math.floor(Math.random() * (s + 1));
            [pool[s], pool[j]] = [pool[j], pool[s]];
        }
        const rows = pool.slice(0, 12);
        const tableDiv = document.createElement('div');
        tableDiv.style.cssText = 'width:100%;margin:0 auto;';
        let tableHTML = `<table style="width:100%;border-collapse:collapse;font-family:'Inter',sans-serif;">
            <thead><tr style="background:#f4f3ef;">
                <th style="padding:12px 10px;text-align:center;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;border:2px solid #d6d4d0;width:8%;">#</th>
                <th style="padding:12px 10px;text-align:center;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;border:2px solid #d6d4d0;width:30%;">Bråkform</th>
                <th style="padding:12px 10px;text-align:center;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;border:2px solid #d6d4d0;width:31%;">Decimaltal</th>
                <th style="padding:12px 10px;text-align:center;font-size:14px;font-weight:800;text-transform:uppercase;letter-spacing:0.08em;border:2px solid #d6d4d0;width:31%;">Procent</th>
            </tr></thead><tbody>`;
        const giveOptions = ['frac', 'dec', 'pct'];
        rows.forEach((row, i) => {
            const given = giveOptions[i % 3];
            const cellStyle = 'padding:20px 10px;text-align:center;border:2px solid #d6d4d0;font-size:16px;';
            const blankCell = `<td style="${cellStyle}"><div style="border-bottom:2px solid #999;width:85%;margin:0 auto;height:28px;"></div></td>`;
            let fracCell, decCell, pctCell;
            if (given === 'frac') {
                fracCell = `<td style="${cellStyle};font-weight:700;">${row.f}</td>`;
                decCell = blankCell; pctCell = blankCell;
                answers.push(`${row.d} | ${row.p}`);
            } else if (given === 'dec') {
                decCell = `<td style="${cellStyle};font-weight:700;">${row.d}</td>`;
                fracCell = blankCell; pctCell = blankCell;
                answers.push(`${row.f} | ${row.p}`);
            } else {
                pctCell = `<td style="${cellStyle};font-weight:700;">${row.p}</td>`;
                fracCell = blankCell; decCell = blankCell;
                answers.push(`${row.f} | ${row.d}`);
            }
            tableHTML += `<tr style="background:${i % 2 === 0 ? 'white' : '#fafaf9'};">
                <td style="${cellStyle};font-weight:700;color:#bbb;">${i+1}</td>
                ${fracCell}${decCell}${pctCell}</tr>`;
        });
        tableHTML += `</tbody></table>`;
        tableDiv.innerHTML = tableHTML;
        container.style.cssText = 'display:block;';
        container.appendChild(tableDiv);
    }
}
