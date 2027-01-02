import { makeInstruction } from '../utils.js';

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

export function settings() {
    return `
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;">Räknesätt</label>
            <div class="space-y-1">
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="hr-add" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="hr-add" style="font-size:0.85rem;font-weight:600;">Addition (+)</label>
                </div>
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="hr-sub" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="hr-sub" style="font-size:0.85rem;font-weight:600;">Subtraktion (−)</label>
                </div>
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="hr-mul" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="hr-mul" style="font-size:0.85rem;font-weight:600;">Multiplikation (×)</label>
                </div>
                <div class="flex items-center gap-3 p-2 bg-soft-bg rounded-xl">
                    <input type="checkbox" id="hr-div" checked onchange="generateWorksheet()" style="width:20px;height:20px;cursor:pointer;"/>
                    <label for="hr-div" style="font-size:0.85rem;font-weight:600;">Division (÷)</label>
                </div>
            </div>
        </div>
        <div>
            <label class="block font-bold text-soft-text uppercase tracking-widest" style="font-size:0.75rem;margin-bottom:4px;margin-top:2px;">Svårighetsgrad</label>
            <select id="hr-level" onchange="generateWorksheet()" class="w-full px-4 bg-soft-bg border-none rounded-xl" style="height:38px;font-size:0.85rem;">
                <option value="latt">Lätt – enkla tal inom 20</option>
                <option value="medel" selected>Medel – tvåsiffriga tal</option>
                <option value="svar">Svår – större tal, alla tabeller</option>
            </select>
        </div>`;
}

export function initSettings() {
    const title = document.getElementById('paper-title');
    if (title) title.innerText = 'Huvudräkning';
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = 30;
    if (window.setTaskCount) window.setTaskCount(30);
}

export function generate(container, answers, count) {
    container.className = '';

    const hasAdd = document.getElementById('hr-add')?.checked ?? true;
    const hasSub = document.getElementById('hr-sub')?.checked ?? true;
    const hasMul = document.getElementById('hr-mul')?.checked ?? true;
    const hasDiv = document.getElementById('hr-div')?.checked ?? true;
    const level  = document.getElementById('hr-level')?.value ?? 'medel';

    function makeAdd() {
        if (level === 'latt') {
            const a = rand(1, 10), b = rand(1, 10);
            return { expr: `${a} + ${b}`, ans: a + b };
        } else if (level === 'medel') {
            const types = [
                () => { const a=rand(11,50),b=rand(1,9); return {expr:`${a} + ${b}`,ans:a+b}; },
                () => { const a=rand(11,50),b=rand(10,40); return {expr:`${a} + ${b}`,ans:a+b}; },
                () => { const a=rand(5,15),b=rand(5,15); return {expr:`${a} + ${b}`,ans:a+b}; },
            ];
            return types[rand(0,2)]();
        } else {
            const types = [
                () => { const a=rand(25,95),b=rand(15,75); return {expr:`${a} + ${b}`,ans:a+b}; },
                () => { const a=rand(100,500),b=rand(10,99); return {expr:`${a} + ${b}`,ans:a+b}; },
                () => { const a=rand(50,150),b=rand(50,150); return {expr:`${a} + ${b}`,ans:a+b}; },
            ];
            return types[rand(0,2)]();
        }
    }

    function makeSub() {
        if (level === 'latt') {
            const b = rand(1, 9), a = rand(b + 1, 18);
            return { expr: `${a} − ${b}`, ans: a - b };
        } else if (level === 'medel') {
            const types = [
                () => { const b=rand(1,9),a=rand(b+10,50); return {expr:`${a} − ${b}`,ans:a-b}; },
                () => { const b=rand(10,30),a=rand(b+5,80); return {expr:`${a} − ${b}`,ans:a-b}; },
                () => { const b=rand(5,15),a=rand(b+1,30); return {expr:`${a} − ${b}`,ans:a-b}; },
            ];
            return types[rand(0,2)]();
        } else {
            const types = [
                () => { const b=rand(15,60),a=rand(b+10,100); return {expr:`${a} − ${b}`,ans:a-b}; },
                () => { const b=rand(20,80),a=rand(b+5,150); return {expr:`${a} − ${b}`,ans:a-b}; },
                () => { const b=rand(50,200),a=rand(b+10,400); return {expr:`${a} − ${b}`,ans:a-b}; },
            ];
            return types[rand(0,2)]();
        }
    }

    function makeMul() {
        if (level === 'latt') {
            const tables = [2, 5, 10];
            const t = tables[rand(0, 2)], b = rand(1, 10);
            return { expr: `${t} × ${b}`, ans: t * b };
        } else if (level === 'medel') {
            const t = rand(2, 6), b = rand(2, 10);
            return { expr: `${t} × ${b}`, ans: t * b };
        } else {
            const types = [
                () => { const t=rand(2,9),b=rand(2,12); return {expr:`${t} × ${b}`,ans:t*b}; },
                () => { const t=rand(2,9),b=rand(10,20); return {expr:`${t} × ${b}`,ans:t*b}; },
            ];
            return types[rand(0,1)]();
        }
    }

    function makeDiv() {
        if (level === 'latt') {
            const tables = [2, 5, 10];
            const t = tables[rand(0, 2)], q = rand(1, 10);
            return { expr: `${t * q} ÷ ${t}`, ans: q };
        } else if (level === 'medel') {
            const t = rand(2, 6), q = rand(2, 10);
            return { expr: `${t * q} ÷ ${t}`, ans: q };
        } else {
            const t = rand(2, 9), q = rand(2, 12);
            return { expr: `${t * q} ÷ ${t}`, ans: q };
        }
    }

    const ops = [];
    if (hasAdd) ops.push(makeAdd);
    if (hasSub) ops.push(makeSub);
    if (hasMul) ops.push(makeMul);
    if (hasDiv) ops.push(makeDiv);
    if (ops.length === 0) ops.push(makeAdd);

    const seen = new Set();
    const n = count || 30;
    container.style.cssText = 'display:flex;flex-direction:column;';
    container.appendChild(makeInstruction('Räkna i huvudet och skriv svaret.'));

    const grid = document.createElement('div');
    grid.style.cssText = `display:grid;grid-template-columns:1fr 1fr 1fr;grid-template-rows:repeat(${Math.ceil(n/3)},1fr);grid-auto-flow:column;gap:0;flex:1;`;
    container.appendChild(grid);

    for (let i = 0; i < n; i++) {
        let task;
        for (let attempt = 0; attempt < 60; attempt++) {
            const fn = ops[rand(0, ops.length - 1)];
            task = fn();
            if (!seen.has(task.expr)) { seen.add(task.expr); break; }
        }
        answers.push(String(task.ans));

        const div = document.createElement('div');
        div.style.cssText = 'display:flex;align-items:center;gap:8px;padding:9px 8px;';
        div.innerHTML =
            `<span style="font-size:0.8rem;font-weight:700;color:#9ca3af;flex-shrink:0;min-width:20px;">${i + 1}.</span>` +
            `<span style="font-family:'Crimson Pro',serif;font-size:1.1rem;color:#1c2219;white-space:nowrap;">${task.expr} =</span>` +
            `<div style="flex:1;border-bottom:1.5px solid #b0aba3;min-width:30px;"></div>`;
        grid.appendChild(div);
    }
}
