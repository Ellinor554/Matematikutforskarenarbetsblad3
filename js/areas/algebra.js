import { applyAdaptiveGrid, makeInstruction } from '../utils.js';

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];
const ok   = n  => Number.isInteger(n) && n >= 0 && n <= 200;

const CAT_NAMES = {
    numeriska:   'Numeriska uttryck',
    algebraiska: 'Algebraiska uttryck',
    forenkla:    'Förenkla',
    taljfoljder: 'Talföljder',
    ekvationer:  'Ekvationer',
};

const CAT_DEFAULTS = {
    numeriska: 14, algebraiska: 8, forenkla: 8, taljfoljder: 14, ekvationer: 8,
};

// ── Settings ──────────────────────────────────────────────────────────────────

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Kategori</label>
            <select id="algebra-category" onchange="updateAlgebraSettings(); generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="numeriska">Numeriska uttryck</option>
                <option value="algebraiska">Algebraiska uttryck</option>
                <option value="forenkla">Förenkla</option>
                <option value="taljfoljder">Talföljder</option>
                <option value="ekvationer">Ekvationer</option>
            </select>
        </div>
        <div id="algebra-numeriska-wrap">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="alg-numeriska-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – addition & subtraktion</option>
                <option value="medel" selected>Medel – alla räknesätt</option>
                <option value="svar">Svår – parenteser, stora tal</option>
            </select>
        </div>
        <div id="algebra-algebraiska-wrap" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="alg-algebraiska-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – enkel linjär, en variabel</option>
                <option value="medel" selected>Medel – parenteser, en variabel</option>
                <option value="svar">Svår – två variabler, negativa värden</option>
            </select>
        </div>
        <div id="algebra-forenkla-wrap" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="alg-forenkla-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – en variabel, addition</option>
                <option value="medel" selected>Medel – en variabel, +/−</option>
                <option value="svar">Svår – två variabler, tre termer</option>
            </select>
        </div>
        <div id="algebra-ekvationer-wrap" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="alg-ekvationer-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – ett steg (x + a = b)</option>
                <option value="medel" selected>Medel – två steg (kx + a = b)</option>
                <option value="svar">Svår – variabel på båda sidor</option>
            </select>
        </div>
        <div id="algebra-taljfoljder-wrap" style="display:none;">
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="alg-taljfoljder-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – enkla aritmetiska</option>
                <option value="medel" selected>Medel – geometriska, kvadrat</option>
                <option value="svar">Svår – decimaltal, negativa tal</option>
            </select>
        </div>`;
}

export function initSettings() {
    updateAlgebraSettings();
}

export function updateAlgebraSettings() {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    const titleEl = document.getElementById('paper-title');
    if (titleEl) titleEl.innerText = CAT_NAMES[cat] || 'Algebra';

    ['numeriska','algebraiska','forenkla','ekvationer','taljfoljder'].forEach(w => {
        const el = document.getElementById(`algebra-${w}-wrap`);
        if (el) el.style.display = cat === w ? '' : 'none';
    });

    const newCount = CAT_DEFAULTS[cat] || 8;
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = newCount;
    if (window.setTaskCount) window.setTaskCount(newCount);
}

export function getTitle() {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    return CAT_NAMES[cat] || 'Algebra';
}

export function generate(container, answers, count) {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    const countFromInput = parseInt(document.getElementById('task-count-input')?.value);
    const n = count ?? (Number.isFinite(countFromInput) ? countFromInput : CAT_DEFAULTS[cat] ?? 8);
    switch (cat) {
        case 'numeriska':   genNumeriska(container, answers, n);   break;
        case 'algebraiska': genAlgebraiska(container, answers, n); break;
        case 'forenkla':    genForenkla(container, answers, n);    break;
        case 'taljfoljder': genTalföljder(container, answers, n);  break;
        case 'ekvationer':  genEkvationer(container, answers, n);  break;
        default:            genNumeriska(container, answers, n);
    }
}

// ── 1. Numeriska uttryck — enkel lista ────────────────────────────────────────

function readNumOps() {
    const level = document.getElementById('alg-numeriska-level')?.value ?? 'medel';
    if (level === 'latt') return { hasAdd: true, hasSub: true, hasMul: false, hasDiv: false, hasParens: false };
    if (level === 'svar') return { hasAdd: true, hasSub: true, hasMul: true,  hasDiv: true,  hasParens: true  };
    return                       { hasAdd: true, hasSub: true, hasMul: true,  hasDiv: true,  hasParens: false };
}

function buildNumPatterns(hasAdd, hasSub, hasMul, hasDiv, hasParens) {
    const p = [];

    // ── En operator ──────────────────────────────────────────
    if (hasAdd)             p.push(() => { const a=rand(2,30),b=rand(2,20); return {e:`${a} + ${b}`,a:a+b}; });
    if (hasSub)             p.push(() => { const a=rand(5,30),b=rand(2,a); return {e:`${a} − ${b}`,a:a-b}; });
    if (hasMul)             p.push(() => { const a=rand(2,12),b=rand(2,12); return {e:`${a} · ${b}`,a:a*b}; });
    if (hasDiv)             p.push(() => { const d=rand(2,9),q=rand(2,12); return {e:`${d*q} / ${d}`,a:q}; });

    // ── Två operatorer ────────────────────────────────────────
    if (hasAdd && hasSub)   p.push(() => { const a=rand(5,20),b=rand(2,12),c=rand(1,a+b-1); const v=a+b-c; return ok(v)?{e:`${a} + ${b} − ${c}`,a:v}:null; });
    if (hasAdd && hasSub)   p.push(() => { const a=rand(5,20),b=rand(2,10),c=rand(1,a); return ok(a-b+c)?{e:`${a} − ${b} + ${c}`,a:a-b+c}:null; });

    if (hasAdd && hasMul)   p.push(() => { const a=rand(1,15),b=rand(2,9),c=rand(2,9); return {e:`${a} + ${b} · ${c}`,a:a+b*c}; });
    if (hasAdd && hasMul)   p.push(() => { const a=rand(2,9),b=rand(2,9),c=rand(1,15); return {e:`${a} · ${b} + ${c}`,a:a*b+c}; });
    if (hasAdd && hasMul)   p.push(() => { const a=rand(2,5),b=rand(2,5),c=rand(2,4); return {e:`${a} · ${b} + ${a} · ${c}`,a:a*b+a*c}; });

    if (hasSub && hasMul)   p.push(() => { const b=rand(2,6),c=rand(2,6),a=rand(b*c,b*c+20); return {e:`${a} − ${b} · ${c}`,a:a-b*c}; });
    if (hasSub && hasMul)   p.push(() => { const a=rand(2,9),b=rand(2,9),c=rand(1,20); const v=a*b-c; return ok(v)?{e:`${a} · ${b} − ${c}`,a:v}:null; });

    if (hasAdd && hasDiv)   p.push(() => { const d=rand(2,8),q=rand(2,9),a=rand(1,15); return {e:`${a} + ${d*q} / ${d}`,a:a+q}; });
    if (hasAdd && hasDiv)   p.push(() => { const d=rand(2,8),q=rand(2,9),c=rand(1,10); return {e:`${d*q} / ${d} + ${c}`,a:q+c}; });

    if (hasSub && hasDiv)   p.push(() => { const d=rand(2,6),q=rand(3,9),c=rand(1,q-1); return {e:`${d*q} / ${d} − ${c}`,a:q-c}; });
    if (hasSub && hasDiv)   p.push(() => { const d=rand(2,6),q=rand(2,8),a=rand(q+1,q+20); return {e:`${a} − ${d*q} / ${d}`,a:a-q}; });

    if (hasMul && hasDiv)   p.push(() => { const a=rand(2,6),b=rand(2,6),c=rand(2,6); return {e:`${a} · ${b*c} / ${c}`,a:a*b}; });
    if (hasMul && hasDiv)   p.push(() => { const d=rand(2,6),q=rand(2,6),c=rand(2,6); return {e:`${d*q} / ${d} · ${c}`,a:q*c}; });

    // ── Tre operatorer ────────────────────────────────────────
    if (hasAdd && hasSub && hasMul) {
        p.push(() => { const a=rand(1,10),b=rand(2,6),c=rand(2,6),d=rand(1,10); const v=a+b*c-d; return ok(v)?{e:`${a} + ${b} · ${c} − ${d}`,a:v}:null; });
        p.push(() => { const d=rand(1,8),b=rand(2,5),c=rand(2,5),a=rand(b*c+1,b*c+15); return {e:`${a} − ${b} · ${c} + ${d}`,a:a-b*c+d}; });
        p.push(() => { const a=rand(1,5),b=rand(2,5),c=rand(2,5),d=rand(2,5),e=rand(2,5); return {e:`${a} · ${b} + ${c} · ${d}`,a:a*b+c*d}; });
    }
    if (hasAdd && hasMul && hasDiv) {
        p.push(() => { const a=rand(2,6),b=rand(2,6),d=rand(2,6),q=rand(2,6); return {e:`${a} · ${b} + ${d*q} / ${d}`,a:a*b+q}; });
    }
    if (hasSub && hasMul && hasDiv) {
        p.push(() => { const a=rand(2,6),b=rand(2,6),d=rand(2,6),q=rand(2,6); const v=a*b-q; return ok(v)?{e:`${a} · ${b} − ${d*q} / ${d}`,a:v}:null; });
    }
    if (hasAdd && hasSub && hasDiv) {
        p.push(() => { const d=rand(2,6),q=rand(2,8),a=rand(1,10),c=rand(1,10); const v=a+q-c; return ok(v)?{e:`${a} + ${d*q} / ${d} − ${c}`,a:v}:null; });
    }

    // ── Med parenteser ────────────────────────────────────────
    if (hasParens) {
        if (hasAdd && hasMul) {
            p.push(() => { const a=rand(2,8),b=rand(2,8),c=rand(2,6); return {e:`(${a} + ${b}) · ${c}`,a:(a+b)*c}; });
            p.push(() => { const a=rand(2,6),b=rand(2,6),c=rand(2,6); return {e:`${a} · (${b} + ${c})`,a:a*(b+c)}; });
            p.push(() => { const a=rand(1,5),b=rand(1,5),c=rand(1,5),d=rand(1,5); return {e:`(${a} + ${b}) · (${c} + ${d})`,a:(a+b)*(c+d)}; });
        }
        if (hasSub && hasMul) {
            p.push(() => { const c=rand(1,6),b=rand(c+2,c+9),a=rand(2,7); return {e:`(${b} − ${c}) · ${a}`,a:(b-c)*a}; });
            p.push(() => { const a=rand(2,6),c=rand(1,6),b=rand(c+2,c+8); return {e:`${a} · (${b} − ${c})`,a:a*(b-c)}; });
        }
        if (hasAdd && hasSub && hasMul) {
            p.push(() => { const a=rand(2,6),b=rand(2,6),c=rand(2,5),d=rand(1,10); const v=(a+b)*c-d; return ok(v)?{e:`(${a} + ${b}) · ${c} − ${d}`,a:v}:null; });
            p.push(() => { const a=rand(1,8),b=rand(2,5),c=rand(1,5),d=rand(1,5); return {e:`${a} + ${b} · (${c} + ${d})`,a:a+b*(c+d)}; });
            p.push(() => { const a=rand(2,6),b=rand(2,5),c=rand(2,5),d=rand(1,c-1); if(c<=1)return null; return {e:`${a} − ${b} · (${c} − ${d})`,a:a-b*(c-d)}; });
        }
        if (hasAdd && hasDiv) {
            p.push(() => {
                const c=rand(2,5),q=rand(2,8),b=rand(1,q*c-1);
                const sum=q*c, a=sum-b;
                return a>0?{e:`(${a} + ${b}) / ${c}`,a:q}:null;
            });
        }
        if (hasAdd && hasMul && hasDiv) {
            p.push(() => {
                const d=rand(2,5),q=rand(2,6),b=rand(1,q*d-1);
                const sum=q*d, a_v=sum-b, factor=rand(2,5);
                return a_v>0?{e:`${factor} · (${a_v} + ${b}) / ${d}`,a:factor*q}:null;
            });
        }
    }

    return p;
}

function genNumeriska(container, answers, count) {
    const { hasAdd, hasSub, hasMul, hasDiv, hasParens } = readNumOps();
    const patterns = buildNumPatterns(hasAdd, hasSub, hasMul, hasDiv, hasParens);

    const seenNum = new Set();
    function makeExpr() {
        for (let attempt = 0; attempt < 80; attempt++) {
            try {
                const result = pick(patterns)();
                if (result && ok(result.a) && !seenNum.has(result.e)) {
                    seenNum.add(result.e);
                    return { expr: result.e, ans: result.a };
                }
            } catch (_) {}
        }
        return { expr: '5 + 3 · 2', ans: 11 };
    }

    container.className = '';
    container.style.cssText = 'display:flex;flex-direction:column;gap:20px;padding:4px 4px;';
    container.appendChild(makeInstruction('Beräkna värdet av varje uttryck. Tänk på räkneordningen.'));

    for (let i = 0; i < count; i++) {
        const { expr, ans } = makeExpr();
        answers.push(String(ans));

        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:flex-end;gap:8px;';
        row.innerHTML = `
            <span style="font-weight:700;width:18px;text-align:right;font-size:0.85rem;color:#4a4b50;flex-shrink:0;line-height:1.8;">${i + 1}</span>
            <span style="font-family:'Crimson Pro',serif;font-size:1.12rem;color:#1c2219;white-space:nowrap;flex-shrink:0;line-height:1.8;">${expr} =</span>
            <div style="flex:1;border-bottom:1.5px solid #b0aba3;min-width:40px;"></div>`;
        container.appendChild(row);
    }
}

// ── Shared helpers ────────────────────────────────────────────────────────────

function taskCard(content) {
    const div = document.createElement('div');
    div.style.cssText = 'display:flex;flex-direction:column;justify-content:center;padding:10px 12px;border:1px solid #f0ede6;border-radius:6px;gap:7px;';
    div.innerHTML = content;
    return div;
}

function answerLine() {
    return `<div style="display:flex;align-items:center;gap:6px;">
        <span style="font-size:0.68rem;color:#9c9890;font-weight:600;letter-spacing:0.06em;">Svar:</span>
        <div style="flex:1;border-bottom:1.5px solid #c8c3bb;height:18px;"></div>
    </div>`;
}

function numLabel(i) {
    return `<span style="font-size:0.58rem;font-weight:700;color:#c4a46b;letter-spacing:0.1em;">#${i + 1}</span>`;
}

function exprText(str) {
    return `<div style="font-family:'Crimson Pro',serif;font-size:1.3rem;font-weight:400;color:#1c2219;line-height:1.3;">${str}</div>`;
}

// ── Work grid shared helper ───────────────────────────────────────────────────

function workGrid() {
    const id = 'wg' + Math.random().toString(36).slice(2, 8);
    return `<svg width="100%" height="130" xmlns="http://www.w3.org/2000/svg"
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

// ── 2. Algebraiska uttryck ────────────────────────────────────────────────────

function genAlgebraiska(container, answers, count) {
    container.className = '';
    const level = document.getElementById('alg-algebraiska-level')?.value ?? 'medel';

    function makeExpr() {
        const v = pick(['a', 'b', 'x', 'n']);
        const val = rand(2, 9);

        const typesLatt = [
            () => { const k=rand(2,5),c=rand(1,10); return {expr:`${k}${v} + ${c}`,varDef:`${v} = ${val}`,ans:k*val+c}; },
            () => { const k=rand(2,5),c=rand(1,5); const r=k*val-c; if(r<0)return null; return {expr:`${k}${v} − ${c}`,varDef:`${v} = ${val}`,ans:r}; },
            () => { const c=rand(2,15); return {expr:`${v} + ${c}`,varDef:`${v} = ${val}`,ans:val+c}; },
            () => { const c=rand(2,10); const r=val-c; if(r<0)return null; return {expr:`${v} − ${c}`,varDef:`${v} = ${val}`,ans:r}; },
            () => { const k=rand(2,6); return {expr:`${k} · ${v}`,varDef:`${v} = ${val}`,ans:k*val}; },
        ];

        const typesMedel = [
            ...typesLatt,
            () => { const k1=rand(1,3),k2=rand(1,3),c=rand(1,8); return {expr:`${k1}${v} + ${k2}${v} + ${c}`,varDef:`${v} = ${val}`,ans:(k1+k2)*val+c}; },
            () => { const c1=rand(1,5),c2=rand(1,5); return {expr:`${v} + ${c1} + ${c2}`,varDef:`${v} = ${val}`,ans:val+c1+c2}; },
            () => { const k=rand(2,4),c=rand(1,5); return {expr:`${k}(${v} + ${c})`,varDef:`${v} = ${val}`,ans:k*(val+c)}; },
            () => { const k=rand(2,4),c=rand(1,val-1); if(c>=val)return null; return {expr:`${k}(${v} − ${c})`,varDef:`${v} = ${val}`,ans:k*(val-c)}; },
        ];

        const v2 = pick(['a','b','x','n','m'].filter(u=>u!==v));
        const val2 = rand(2, 9);
        const typesSvar = [
            ...typesMedel,
            () => { const k=rand(2,4),j=rand(2,4),c=rand(1,8); return {expr:`${k}${v} + ${j}${v2} + ${c}`,varDef:`${v} = ${val}, ${v2} = ${val2}`,ans:k*val+j*val2+c}; },
            () => { const k=rand(2,4),j=rand(2,4); return {expr:`${k}${v} − ${j}${v2}`,varDef:`${v} = ${val}, ${v2} = ${val2}`,ans:k*val-j*val2}; },
            () => { const k=rand(2,3),c=rand(1,4); const neg=-rand(1,5); const r=k*neg+c; return {expr:`${k}${v} + ${c}`,varDef:`${v} = ${neg}`,ans:r}; },
            () => { const k=rand(2,4),j=rand(1,3),c=rand(1,6); return {expr:`${k}(${v} + ${j}${v2})`,varDef:`${v} = ${val}, ${v2} = ${val2}`,ans:k*(val+j*val2)}; },
        ];

        const pool = level === 'latt' ? typesLatt : level === 'svar' ? typesSvar : typesMedel;
        for (let i = 0; i < 40; i++) { const r = pick(pool)(); if (r) return r; }
        return { expr: '2a + 3', varDef: 'a = 4', ans: 11 };
    }

    container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px;';
    container.appendChild(makeInstruction('Beräkna värdet av varje algebraiskt uttryck.'));

    const seenAlg = new Set();
    for (let i = 0; i < count; i++) {
        let r = makeExpr();
        for (let attempt = 0; attempt < 60; attempt++) {
            const key = r.expr + '|' + r.varDef;
            if (!seenAlg.has(key)) { seenAlg.add(key); break; }
            r = makeExpr();
        }
        const { expr, varDef, ans } = r;
        answers.push(String(ans));
        const div = document.createElement('div');
        div.innerHTML = `
            <div style="display:flex;align-items:baseline;gap:10px;">
                <span style="font-weight:700;font-size:0.88rem;color:#1c2219;flex-shrink:0;">${i + 1}</span>
                <span style="font-size:0.75rem;color:#5b80a5;font-weight:600;flex-shrink:0;">${varDef}</span>
                <span style="font-family:'Crimson Pro',serif;font-size:1.1rem;color:#1c2219;">${expr} =</span>
            </div>
            ${workGrid()}`;
        container.appendChild(div);
    }
}

// ── 3. Förenkla ───────────────────────────────────────────────────────────────

function genForenkla(container, answers, count) {
    container.className = '';
    const level = document.getElementById('alg-forenkla-level')?.value ?? 'medel';

    function coefStr(n, v) { return n === 1 ? v : `${n}${v}`; }

    function makeExpr() {
        const allVars = ['x', 'y', 'a', 'b', 'n'];
        const v  = pick(allVars);
        const v2 = pick(allVars.filter(u => u !== v));

        const typesLatt = [
            () => { const k=rand(2,7),m=rand(1,5); return {expr:`${k}${v} + ${m}${v}`,ans:`${k+m}${v}`}; },
            () => { const k=rand(2,6),m=rand(1,5); return {expr:`${k}${v} + ${m}${v} + ${v}`,ans:`${k+m+1}${v}`}; },
            () => { const k=rand(3,9),m=rand(1,5); return {expr:`${k}${v} + ${m}${v} + ${m}${v}`,ans:`${k+m+m}${v}`}; },
            () => { const c=rand(1,8),k=rand(2,5); return {expr:`${k}${v} + ${c} + ${v}`,ans:`${k+1}${v} + ${c}`}; },
        ];

        const typesMedel = [
            ...typesLatt,
            () => { const k=rand(3,8),m=rand(1,k-1); return {expr:`${k}${v} − ${m}${v}`,ans:coefStr(k-m,v)}; },
            () => { const k=rand(2,5),m=rand(1,4),c=rand(1,8); return {expr:`${k}${v} + ${c} + ${m}${v}`,ans:`${k+m}${v} + ${c}`}; },
            () => { const k=rand(3,7),m=rand(1,k-1),c=rand(1,8); return {expr:`${k}${v} − ${m}${v} + ${c}`,ans:`${coefStr(k-m,v)} + ${c}`}; },
        ];

        const typesSvar = [
            ...typesMedel,
            () => { const k=rand(2,5),m=rand(1,4),j=rand(1,4); return {expr:`${k}${v} + ${j}${v2} + ${m}${v}`,ans:`${k+m}${v} + ${j}${v2}`}; },
            () => { const k=rand(2,4),j=rand(2,4),c1=rand(1,6),c2=rand(1,6); return {expr:`${k}${v} + ${c1} + ${j}${v2} + ${c2}`,ans:`${k}${v} + ${j}${v2} + ${c1+c2}`}; },
            () => { const k=rand(2,5),m=rand(1,4),j=rand(1,4); return {expr:`${k}${v} − ${j}${v2} + ${m}${v}`,ans:`${k+m}${v} − ${j}${v2}`}; },
            () => { const k=rand(3,6),m=rand(1,k-2),j=rand(2,4),l=rand(1,j-1); if(j<=1)return null; return {expr:`${k}${v} + ${j}${v2} − ${m}${v} − ${l}${v2}`,ans:`${coefStr(k-m,v)} + ${coefStr(j-l,v2)}`}; },
        ];

        const pool = level === 'latt' ? typesLatt : level === 'svar' ? typesSvar : typesMedel;
        for (let i = 0; i < 40; i++) { const r = pick(pool)(); if (r) return r; }
        return { expr: `3${v} + 2${v}`, ans: `5${v}` };
    }

    container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px;';
    container.appendChild(makeInstruction('Förenkla uttrycken så långt det går.'));

    const seenFor = new Set();
    for (let i = 0; i < count; i++) {
        let task = makeExpr();
        for (let attempt = 0; attempt < 60; attempt++) {
            if (!seenFor.has(task.expr)) { seenFor.add(task.expr); break; }
            task = makeExpr();
        }
        answers.push(task.ans);
        const div = document.createElement('div');
        div.innerHTML = `
            <div style="display:flex;align-items:baseline;gap:10px;">
                <span style="font-weight:700;font-size:0.88rem;color:#1c2219;flex-shrink:0;">${i + 1}</span>
                <span style="font-size:0.72rem;color:#9c9890;flex-shrink:0;">Förenkla</span>
                <span style="font-family:'Crimson Pro',serif;font-size:1.1rem;color:#1c2219;">${task.expr} =</span>
            </div>
            ${workGrid()}`;
        container.appendChild(div);
    }
}

// ── 4. Talföljder ─────────────────────────────────────────────────────────────

function genTalföljder(container, answers, count) {
    container.className = '';
    container.style.cssText = 'display:flex;flex-direction:column;gap:0;';
    container.appendChild(makeInstruction('Fortsätt talföljden och skriv de tre nästa talen.'));

    const level = document.getElementById('alg-taljfoljder-level')?.value ?? 'medel';

    const typesLatt = [
        () => { const s=rand(2,8),a=rand(1,10); return {all:Array.from({length:6},(_,i)=>a+i*s),blanks:[4,5]}; },
        () => { const s=rand(2,5),a=rand(s*4+2,s*4+15); const all=Array.from({length:6},(_,i)=>a-i*s); return all[5]<0?null:{all,blanks:[4,5]}; },
        () => { const s=rand(3,9),a=rand(1,8); return {all:Array.from({length:5},(_,i)=>a+i*s),blanks:[2]}; },
        () => { const s=rand(2,7),a=rand(1,8); return {all:Array.from({length:5},(_,i)=>a+i*s),blanks:[1,3]}; },
        () => { const s=rand(5,20),a=rand(1,5); return {all:Array.from({length:5},(_,i)=>a+i*s),blanks:[3,4]}; },
        () => { const s=rand(3,10),a=rand(50,100); const all=Array.from({length:5},(_,i)=>a-i*s); return all[4]<0?null:{all,blanks:[3,4]}; },
    ];

    const typesMedel = [
        ...typesLatt,
        () => { const a=rand(1,4); return {all:[a,a*2,a*4,a*8,a*16,a*32],blanks:[4,5]}; },
        () => { const a=rand(1,3); return {all:[a,a*3,a*9,a*27,a*81],blanks:[3,4]}; },
        () => { return {all:[1,4,9,16,25,36],blanks:[4,5]}; },
        () => { const a=rand(1,5); const all=[a]; for(let j=1;j<6;j++)all.push(all[j-1]+j); return {all,blanks:[4,5]}; },
        () => { const s=rand(2,5),a=rand(1,8); return {all:Array.from({length:6},(_,i)=>a+i*s),blanks:[1,3,5]}; },
        () => { const a=rand(2,6); return {all:[a*a,(a+1)*(a+1),(a+2)*(a+2),(a+3)*(a+3),(a+4)*(a+4)],blanks:[3,4]}; },
    ];

    const typesSvar = [
        ...typesMedel,
        // Decimaltal – ökande
        () => { const s=[0.5,0.25,0.1,0.2][rand(0,3)]; const a=parseFloat((rand(1,5)*s).toFixed(2)); const all=Array.from({length:6},(_,i)=>parseFloat((a+i*s).toFixed(2))); return {all,blanks:[4,5]}; },
        // Decimaltal – mitten-blank
        () => { const s=[0.5,0.25][rand(0,1)]; const a=parseFloat((rand(0,4)*s).toFixed(2)); const all=Array.from({length:5},(_,i)=>parseFloat((a+i*s).toFixed(2))); return {all,blanks:[2]}; },
        // Negativa tal – ökande mot noll
        () => { const s=rand(1,3),a=-rand(8,16); const all=Array.from({length:6},(_,i)=>a+i*s); return {all,blanks:[4,5]}; },
        // Negativa tal – mitten blanks
        () => { const s=rand(2,5),a=-rand(4,12); const all=Array.from({length:5},(_,i)=>a+i*s); return {all,blanks:[1,3]}; },
        // Negativa bakåt
        () => { const s=rand(1,4),a=rand(2,8); const all=Array.from({length:6},(_,i)=>a-i*s); return {all,blanks:[4,5]}; },
        // Växlande steg (Fibonacci-liknande)
        () => { const a=rand(1,5),b=rand(1,5); const all=[a,b]; for(let j=2;j<6;j++)all.push(all[j-2]+all[j-1]); return {all,blanks:[4,5]}; },
    ];

    const typePool = level === 'latt' ? typesLatt : level === 'svar' ? typesSvar : typesMedel;

    const seenSeq = new Set();
    function makeSeq() {
        for (let i = 0; i < 80; i++) {
            const r = pick(typePool)();
            if (!r) continue;
            const key = r.all.join(',');
            if (!seenSeq.has(key)) { seenSeq.add(key); return r; }
        }
        return { all: [2,4,6,8,10,12], blanks: [4,5] };
    }

    for (let i = 0; i < count; i++) {
        const { all, blanks } = makeSeq();
        const blankSet = new Set(blanks);
        answers.push(blanks.map(b => String(all[b]).replace('.', ',')).join(', '));

        const boxesHTML = all.map((n, idx) => {
            const blank = blankSet.has(idx);
            const s = blank
                ? 'width:36px;height:30px;border:2px solid #c8c3bb;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;'
                : `width:36px;height:30px;border:1.5px solid #e0dcd4;border-radius:4px;background:#f8f6f2;display:inline-flex;align-items:center;justify-content:center;font-family:'Crimson Pro',serif;font-size:1.1rem;font-weight:600;color:#1c2219;`;
            return `<div style="${s}">${blank ? '' : n}</div>`;
        }).join('<span style="display:inline-flex;align-items:center;color:#d0ccc6;font-size:0.75rem;padding:0 1px;">›</span>');

        const div = document.createElement('div');
        div.style.cssText = 'display:flex;align-items:center;gap:14px;padding:14px 4px;border-bottom:1px solid #ede9e3;';
        div.innerHTML =
            `<span style="font-size:0.85rem;font-weight:700;color:#9ca3af;flex-shrink:0;min-width:22px;">${i + 1}.</span>` +
            `<div style="display:flex;align-items:center;gap:3px;flex-wrap:wrap;">${boxesHTML}</div>`;
        container.appendChild(div);
    }
}

// ── 5. Ekvationer ─────────────────────────────────────────────────────────────

function genEkvationer(container, answers, count) {
    container.className = '';
    const level = document.getElementById('alg-ekvationer-level')?.value ?? 'medel';

    function makeEq() {
        const v = pick(['x', 'y', 'a', 'n']);

        const typesLatt = [
            () => { const x=rand(3,20),a=rand(2,12); return {eq:`${v} + ${a} = ${x+a}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(5,20),a=rand(2,8); return {eq:`${v} − ${a} = ${x-a}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(2,12),k=rand(2,8); return {eq:`${k}${v} = ${k*x}`,ans:`${v} = ${x}`}; },
            () => { const q=rand(2,9),d=rand(2,6); return {eq:`${v} / ${d} = ${q}`,ans:`${v} = ${q*d}`}; },
            () => { const x=rand(3,15),a=rand(2,10); return {eq:`${a} + ${v} = ${a+x}`,ans:`${v} = ${x}`}; },
        ];

        const typesMedel = [
            ...typesLatt,
            () => { const x=rand(2,10),k=rand(2,5),a=rand(1,8); return {eq:`${k}${v} + ${a} = ${k*x+a}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(2,10),k=rand(2,5),a=rand(1,8); return {eq:`${k}${v} − ${a} = ${k*x-a}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(2,12),a=rand(x+1,x+12); return {eq:`${a} − ${v} = ${a-x}`,ans:`${v} = ${x}`}; },
        ];

        const typesSvar = [
            ...typesMedel,
            // variabel på båda sidor: k1*v + a = k2*v + b
            () => { const x=rand(2,12),k1=rand(3,6),k2=rand(1,k1-1),a=rand(1,10),b=a+(k1-k2)*x; return {eq:`${k1}${v} + ${a} = ${k2}${v} + ${b}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(2,12),k1=rand(3,6),k2=rand(1,k1-1),a=rand(1,10),b=(k1-k2)*x-a; if(b<0)return null; return {eq:`${k1}${v} − ${a} = ${k2}${v} + ${b}`,ans:`${v} = ${x}`}; },
            () => { const x=rand(2,10),k1=rand(2,5),k2=rand(1,k1-1),c=(k1-k2)*x; return {eq:`${k1}${v} = ${k2}${v} + ${c}`,ans:`${v} = ${x}`}; },
            // negativa lösningar
            () => { const x=rand(1,8),a=rand(2,12); return {eq:`${v} + ${a} = ${a-x}`,ans:`${v} = −${x}`}; },
            () => { const x=rand(1,8),k=rand(2,5),a=rand(1,6); return {eq:`${k}${v} + ${a} = ${a-k*x}`,ans:`${v} = −${x}`}; },
        ];

        const pool = level === 'latt' ? typesLatt : level === 'svar' ? typesSvar : typesMedel;
        for (let i = 0; i < 40; i++) { const r = pick(pool)(); if (r) return r; }
        return { eq: `${v} + 5 = 12`, ans: `${v} = 7` };
    }

    container.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:20px;';
    container.appendChild(makeInstruction('Lös ekvationerna. Visa dina uträkningar.'));

    const seenEkv = new Set();
    for (let i = 0; i < count; i++) {
        let r = makeEq();
        for (let attempt = 0; attempt < 60; attempt++) {
            if (!seenEkv.has(r.eq)) { seenEkv.add(r.eq); break; }
            r = makeEq();
        }
        const { eq, ans } = r;
        answers.push(ans);
        const div = document.createElement('div');
        div.innerHTML = `
            <div style="display:flex;align-items:baseline;gap:10px;">
                <span style="font-weight:700;font-size:0.88rem;color:#1c2219;flex-shrink:0;">${i + 1}</span>
                <span style="font-family:'Crimson Pro',serif;font-size:1.1rem;color:#1c2219;">${eq}</span>
            </div>
            ${workGrid()}`;
        container.appendChild(div);
    }
}
