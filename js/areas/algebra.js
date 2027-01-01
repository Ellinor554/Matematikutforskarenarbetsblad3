import { applyAdaptiveGrid } from '../utils.js';

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = arr => arr[Math.floor(Math.random() * arr.length)];

const CAT_NAMES = {
    numeriska:   'Numeriska uttryck',
    algebraiska: 'Algebraiska uttryck',
    forenkla:    'Förenkla',
    taljfoljder: 'Talföljder',
    ekvationer:  'Ekvationer',
};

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
        </div>`;
}

export function initSettings() {
    updateAlgebraSettings();
}

export function updateAlgebraSettings() {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    const title = document.getElementById('paper-title');
    if (title) title.innerText = CAT_NAMES[cat] || 'Algebra';
}

export function getTitle() {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    return CAT_NAMES[cat] || 'Algebra';
}

export function generate(container, answers, count) {
    const cat = document.getElementById('algebra-category')?.value ?? 'numeriska';
    const n = count || 8;
    switch (cat) {
        case 'numeriska':   genNumeriska(container, answers, n);   break;
        case 'algebraiska': genAlgebraiska(container, answers, n); break;
        case 'forenkla':    genForenkla(container, answers, n);    break;
        case 'taljfoljder': genTalföljder(container, answers, n);  break;
        case 'ekvationer':  genEkvationer(container, answers, n);  break;
        default:            genNumeriska(container, answers, n);
    }
}

// ── Shared card style ─────────────────────────────────────────────────────────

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

// ── 1. Numeriska uttryck ──────────────────────────────────────────────────────

function genNumeriska(container, answers, count) {
    applyAdaptiveGrid(container, 3);

    function makeExpr() {
        const types = [
            () => { const a = rand(2, 15), b = rand(2, 9), c = rand(2, 9);
                    return { expr: `${a} + ${b} × ${c}`, ans: a + b * c }; },
            () => { const a = rand(2, 9), b = rand(2, 9), c = rand(1, a * b - 1);
                    return { expr: `${a} × ${b} − ${c}`, ans: a * b - c }; },
            () => { const a = rand(2, 8), b = rand(2, 8), c = rand(2, 6);
                    return { expr: `(${a} + ${b}) × ${c}`, ans: (a + b) * c }; },
            () => { const a = rand(2, 8), b = rand(5, 12), c = rand(1, b - 1);
                    return { expr: `${a} × (${b} − ${c})`, ans: a * (b - c) }; },
            () => { const b = rand(2, 8), q = rand(2, 8), c = rand(1, 10);
                    return { expr: `${b * q} ÷ ${b} + ${c}`, ans: q + c }; },
            () => { const c = rand(2, 8), q = rand(2, 8), a = rand(1, 12);
                    return { expr: `${a} + ${c * q} ÷ ${c}`, ans: a + q }; },
            () => { const a = rand(1, 6), b = rand(1, 6), c = rand(1, 5), d = rand(1, 5);
                    return { expr: `(${a} + ${b}) × (${c} + ${d})`, ans: (a + b) * (c + d) }; },
            () => { const a = rand(2, 5), b = rand(2, 5), c = rand(2, 4);
                    return { expr: `${a} × ${b} + ${a} × ${c}`, ans: a * b + a * c }; },
            () => { const a = rand(1, 8), b = rand(2, 6), c = rand(2, 6);
                    const res = a - b * c; if (res < 0) return null;
                    return { expr: `${a} − ${b} × ${c}`, ans: res }; },
        ];
        for (let i = 0; i < 30; i++) {
            const r = pick(types)();
            if (r && r.ans >= 0 && r.ans <= 200) return r;
        }
        return { expr: '3 + 4 × 2', ans: 11 };
    }

    for (let i = 0; i < count; i++) {
        const { expr, ans } = makeExpr();
        answers.push(String(ans));
        container.appendChild(taskCard(
            numLabel(i) +
            exprText(expr + ' =') +
            answerLine()
        ));
    }
}

// ── 2. Algebraiska uttryck ────────────────────────────────────────────────────

function genAlgebraiska(container, answers, count) {
    applyAdaptiveGrid(container, 3);

    function makeExpr() {
        const v = pick(['a', 'b', 'x', 'n']);
        const val = rand(2, 9);
        const types = [
            () => { const k = rand(2, 5), c = rand(1, 10);
                    return { expr: `${k}${v} + ${c}`, varDef: `${v} = ${val}`, ans: k * val + c }; },
            () => { const k = rand(2, 5), c = rand(1, 5);
                    const r = k * val - c; if (r < 0) return null;
                    return { expr: `${k}${v} − ${c}`, varDef: `${v} = ${val}`, ans: r }; },
            () => { const k1 = rand(1, 3), k2 = rand(1, 3), c = rand(1, 8);
                    return { expr: `${k1}${v} + ${k2}${v} + ${c}`, varDef: `${v} = ${val}`, ans: (k1 + k2) * val + c }; },
            () => { const c1 = rand(1, 5), c2 = rand(1, 5);
                    return { expr: `${v} + ${c1} + ${c2}`, varDef: `${v} = ${val}`, ans: val + c1 + c2 }; },
            () => { const k = rand(2, 4), c = rand(1, 5);
                    return { expr: `${k}(${v} + ${c})`, varDef: `${v} = ${val}`, ans: k * (val + c) }; },
            () => { const k = rand(2, 5), c = rand(1, 8);
                    return { expr: `${k}${v} + ${c}`, varDef: `${v} = ${val}`, ans: k * val + c }; },
            () => { const k = rand(2, 4), c = rand(1, 5);
                    const r = k * val - c; if (r < 0) return null;
                    return { expr: `${k}(${v} − ${c})`, varDef: `${v} = ${val}`, ans: k * (val - c) }; },
            () => { const c = rand(2, 15);
                    return { expr: `${v} + ${c}`, varDef: `${v} = ${val}`, ans: val + c }; },
        ];
        for (let i = 0; i < 30; i++) {
            const r = pick(types)();
            if (r) return r;
        }
        return { expr: '2a + 3', varDef: 'a = 4', ans: 11 };
    }

    for (let i = 0; i < count; i++) {
        const { expr, varDef, ans } = makeExpr();
        answers.push(String(ans));
        container.appendChild(taskCard(
            `<div style="display:flex;justify-content:space-between;align-items:baseline;">
                ${numLabel(i)}
                <span style="font-size:0.68rem;font-weight:600;color:#5b80a5;font-family:'Crimson Pro',serif;font-size:1rem;">${varDef}</span>
            </div>` +
            exprText(expr + ' =') +
            answerLine()
        ));
    }
}

// ── 3. Förenkla ───────────────────────────────────────────────────────────────

function genForenkla(container, answers, count) {
    applyAdaptiveGrid(container, 3);

    function coefStr(n, v) {
        if (n === 0) return '0';
        return n === 1 ? v : `${n}${v}`;
    }

    function makeExpr() {
        const allVars = ['x', 'y', 'a', 'b', 'n'];
        const v  = pick(allVars);
        const v2 = pick(allVars.filter(u => u !== v));
        const types = [
            // kx + mx
            () => { const k = rand(2, 7), m = rand(1, 5);
                    return { expr: `${k}${v} + ${m}${v}`, ans: `${k + m}${v}` }; },
            // kx − mx
            () => { const k = rand(3, 8), m = rand(1, k - 1);
                    return { expr: `${k}${v} − ${m}${v}`, ans: coefStr(k - m, v) }; },
            // kx + c + mx
            () => { const k = rand(2, 5), m = rand(1, 4), c = rand(1, 8);
                    return { expr: `${k}${v} + ${c} + ${m}${v}`, ans: `${k + m}${v} + ${c}` }; },
            // kx − mx + c
            () => { const k = rand(3, 7), m = rand(1, k - 1), c = rand(1, 8);
                    return { expr: `${k}${v} − ${m}${v} + ${c}`, ans: `${coefStr(k - m, v)} + ${c}` }; },
            // kx + jv2 + mx  (two variables)
            () => { const k = rand(2, 5), m = rand(1, 4), j = rand(1, 4);
                    return { expr: `${k}${v} + ${j}${v2} + ${m}${v}`, ans: `${k + m}${v} + ${j}${v2}` }; },
            // kx + c1 + jv2 + c2
            () => { const k = rand(2, 4), j = rand(2, 4), c1 = rand(1, 6), c2 = rand(1, 6);
                    return { expr: `${k}${v} + ${c1} + ${j}${v2} + ${c2}`, ans: `${k}${v} + ${j}${v2} + ${c1 + c2}` }; },
            // kx − jv2 + mx
            () => { const k = rand(2, 5), m = rand(1, 4), j = rand(1, 4);
                    return { expr: `${k}${v} − ${j}${v2} + ${m}${v}`, ans: `${k + m}${v} − ${j}${v2}` }; },
        ];
        return pick(types)();
    }

    for (let i = 0; i < count; i++) {
        const task = makeExpr();
        answers.push(task.ans);
        container.appendChild(taskCard(
            `<div style="display:flex;align-items:baseline;gap:6px;">${numLabel(i)}
                <span style="font-size:0.6rem;color:#9c9890;letter-spacing:0.04em;">Förenkla</span>
            </div>` +
            exprText(task.expr + ' =') +
            answerLine()
        ));
    }
}

// ── 4. Talföljder ─────────────────────────────────────────────────────────────

function genTalföljder(container, answers, count) {
    applyAdaptiveGrid(container, 2);

    function makeSeq() {
        const types = [
            () => { const s = rand(2, 8), a = rand(1, 10);
                    const all = Array.from({ length: 6 }, (_, i) => a + i * s);
                    return { all, blanks: [4, 5] }; },
            () => { const s = rand(2, 5), a = rand(s * 4 + 2, s * 4 + 15);
                    const all = Array.from({ length: 6 }, (_, i) => a - i * s);
                    if (all[5] < 0) return null;
                    return { all, blanks: [4, 5] }; },
            () => { const a = rand(1, 4);
                    return { all: [a, a*2, a*4, a*8, a*16], blanks: [3, 4] }; },
            () => { const a = rand(1, 3);
                    return { all: [a, a*3, a*9, a*27, a*81], blanks: [3, 4] }; },
            () => { const s = rand(3, 9), a = rand(1, 8);
                    const all = Array.from({ length: 5 }, (_, i) => a + i * s);
                    return { all, blanks: [2] }; },
            () => { const s = rand(2, 7), a = rand(1, 8);
                    const all = Array.from({ length: 5 }, (_, i) => a + i * s);
                    return { all, blanks: [1, 3] }; },
            () => { const all = [1, 4, 9, 16, 25, 36]; return { all, blanks: [4, 5] }; },
            () => { const a = rand(1, 5);
                    const all = [a];
                    for (let j = 1; j < 6; j++) all.push(all[j - 1] + j);
                    return { all, blanks: [4, 5] }; },
        ];
        for (let i = 0; i < 30; i++) {
            const r = pick(types)();
            if (r) return r;
        }
        return { all: [2, 4, 6, 8, 10, 12], blanks: [4, 5] };
    }

    for (let i = 0; i < count; i++) {
        const { all, blanks } = makeSeq();
        const blankSet = new Set(blanks);
        answers.push(blanks.map(b => all[b]).join(', '));

        const boxesHTML = all.map((n, idx) => {
            const isBlank = blankSet.has(idx);
            const boxStyle = isBlank
                ? 'width:36px;height:30px;border:2px solid #c8c3bb;border-radius:4px;display:inline-flex;align-items:center;justify-content:center;'
                : 'width:36px;height:30px;border:1.5px solid #e0dcd4;border-radius:4px;background:#f8f6f2;display:inline-flex;align-items:center;justify-content:center;font-family:\'Crimson Pro\',serif;font-size:1.1rem;font-weight:600;color:#1c2219;';
            return `<div style="${boxStyle}">${isBlank ? '' : n}</div>`;
        }).join('<span style="display:inline-flex;align-items:center;color:#d0ccc6;font-size:0.75rem;padding:0 1px;">›</span>');

        const div = document.createElement('div');
        div.style.cssText = 'display:flex;flex-direction:column;justify-content:center;padding:11px 13px;border:1px solid #f0ede6;border-radius:6px;gap:8px;';
        div.innerHTML =
            `<div style="display:flex;align-items:baseline;gap:6px;">${numLabel(i)}
                <span style="font-size:0.6rem;color:#9c9890;letter-spacing:0.04em;">Fortsätt talföljden</span>
            </div>
            <div style="display:flex;align-items:center;gap:3px;flex-wrap:wrap;">${boxesHTML}</div>`;
        container.appendChild(div);
    }
}

// ── 5. Ekvationer ─────────────────────────────────────────────────────────────

function genEkvationer(container, answers, count) {
    applyAdaptiveGrid(container, 3);

    function makeEq() {
        const v = pick(['x', 'y', 'a', 'n']);
        const types = [
            // x + a = b
            () => { const x = rand(3, 20), a = rand(2, 12);
                    return { eq: `${v} + ${a} = ${x + a}`, ans: `${v} = ${x}` }; },
            // x − a = b
            () => { const x = rand(5, 20), a = rand(2, 8);
                    return { eq: `${v} − ${a} = ${x - a}`, ans: `${v} = ${x}` }; },
            // kx = b
            () => { const x = rand(2, 12), k = rand(2, 8);
                    return { eq: `${k}${v} = ${k * x}`, ans: `${v} = ${x}` }; },
            // x ÷ a = b
            () => { const q = rand(2, 9), a = rand(2, 6);
                    return { eq: `${v} ÷ ${a} = ${q}`, ans: `${v} = ${q * a}` }; },
            // kx + a = b (tvåstegs)
            () => { const x = rand(2, 10), k = rand(2, 5), a = rand(1, 8);
                    return { eq: `${k}${v} + ${a} = ${k * x + a}`, ans: `${v} = ${x}` }; },
            // kx − a = b (tvåstegs)
            () => { const x = rand(2, 10), k = rand(2, 5), a = rand(1, 8);
                    return { eq: `${k}${v} − ${a} = ${k * x - a}`, ans: `${v} = ${x}` }; },
            // a − x = b
            () => { const x = rand(2, 12), a = rand(x + 1, x + 12);
                    return { eq: `${a} − ${v} = ${a - x}`, ans: `${v} = ${x}` }; },
            // a + x = b
            () => { const x = rand(3, 15), a = rand(2, 10);
                    return { eq: `${a} + ${v} = ${a + x}`, ans: `${v} = ${x}` }; },
        ];
        return pick(types)();
    }

    for (let i = 0; i < count; i++) {
        const { eq, ans } = makeEq();
        answers.push(ans);
        container.appendChild(taskCard(
            numLabel(i) +
            exprText(eq) +
            `<div style="display:flex;align-items:center;gap:6px;">
                <span style="font-family:'Crimson Pro',serif;font-size:1rem;color:#4a4b50;">Lös:</span>
                <div style="flex:1;border-bottom:1.5px solid #c8c3bb;height:18px;"></div>
            </div>`
        ));
    }
}
