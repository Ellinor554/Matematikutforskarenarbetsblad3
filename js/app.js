import * as rakning    from './areas/rakning.js';
import * as decimaltal from './areas/decimaltal.js';
import * as klockan    from './areas/klockan.js';
import * as brak       from './areas/brak.js';
import * as tallinjer  from './areas/tallinjer.js';
import * as volym      from './areas/volym.js';
import * as skala      from './areas/skala.js';
import * as geometri   from './areas/geometri.js';
import * as koordinater from './areas/koordinater.js';
import * as algebra     from './areas/algebra.js';
import * as huvudrakning from './areas/huvudrakning.js';

const areas = {
    'räkning':        rakning,
    'decimaltal':     decimaltal,
    'klockan':        klockan,
    'bråk':           brak,
    'tallinjer':      tallinjer,
    'volym':          volym,
    'skala':          skala,
    'geometri_objekt': geometri,
    'koordinater':    koordinater,
    'algebra':        algebra,
    'huvudräkning':   huvudrakning,
};

const AREA_NAMES = {
    'räkning': 'Uppställning', 'decimaltal': 'Decimaltal', 'klockan': 'Klockan',
    'bråk': 'Bråk och procent', 'tallinjer': 'Tallinjer', 'volym': 'Volym',
    'skala': 'Skala och längd', 'geometri_objekt': 'Geometri', 'koordinater': 'Koordinatsystem',
    'algebra': 'Algebra',
    'huvudräkning': 'Huvudräkning',
};

const AREA_CATEGORIES = {
    'räkning': 'de-fyra', 'tallinjer': 'taluppf', 'klockan': 'tid',
    'geometri_objekt': 'geometri', 'volym': 'volym-skala', 'skala': 'volym-skala',
    'bråk': 'brak-dec', 'decimaltal': 'brak-dec', 'koordinater': 'algebra',
    'algebra': 'algebra',
    'huvudräkning': 'taluppf'
};

// ── State ────────────────────────────────────────────────────────────────────
let currentArea = 'räkning';
let bookletPages = [];
let pageCounter = 0;
let bookletPrintMode = false;
let currentAnswers = [];
let coverPageEnabled = false;
let coverPageTitle = '';
let draftSections = [];
let taskCount = 6;
let worksheetTitle = '';
let currentSectionZoom = 1.0;
let halvarkMode = false;
const MAX_TASKS_PER_PAGE = 20;

const AREA_DEFAULT_COUNTS = {
    'räkning': 12, 'decimaltal': 12, 'bråk': 8, 'tallinjer': 6,
    'volym': 6, 'skala': 4, 'geometri_objekt': 6, 'klockan': 4, 'koordinater': 2, 'algebra': 8, 'huvudräkning': 30,
};

// ── Category navigation ──────────────────────────────────────────────────────
function showToast(text) {
    let toast = document.getElementById('mk-toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'mk-toast';
        toast.className = 'no-print';
        toast.style.cssText = 'position:fixed;bottom:72px;left:50%;transform:translateX(-50%) translateY(10px);background:#1a2e22;color:#f0ede6;padding:10px 22px;border-radius:2px;font-size:0.75rem;letter-spacing:0.04em;z-index:9999;opacity:0;transition:opacity 0.18s,transform 0.18s;pointer-events:none;white-space:nowrap;font-family:Inter,sans-serif;';
        document.body.appendChild(toast);
    }
    toast.textContent = text;
    toast.style.opacity = '1';
    toast.style.transform = 'translateX(-50%) translateY(0)';
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(-50%) translateY(10px)';
    }, 2500);
}

function toggleCategory(id) {
    const items = document.getElementById('cat-' + id);
    const chev = document.getElementById('chev-' + id);
    if (!items) return;
    const isOpen = items.classList.contains('open');
    items.classList.toggle('open', !isOpen);
    if (chev) chev.classList.toggle('open', !isOpen);
}

function openCategory(id) {
    const items = document.getElementById('cat-' + id);
    const chev = document.getElementById('chev-' + id);
    if (items) items.classList.add('open');
    if (chev) chev.classList.add('open');
}

// ── Cover page ───────────────────────────────────────────────────────────────
function toggleCoverPage() {
    coverPageEnabled = !coverPageEnabled;
    const btn = document.getElementById('cover-toggle-btn');
    const knob = document.getElementById('cover-toggle-knob');
    const row = document.getElementById('cover-title-row');
    if (btn) { btn.setAttribute('aria-checked', coverPageEnabled ? 'true' : 'false'); btn.style.background = coverPageEnabled ? '#c4a46b' : 'rgba(255,255,255,0.12)'; }
    if (knob) { knob.style.left = coverPageEnabled ? '19px' : '3px'; knob.style.background = coverPageEnabled ? 'white' : 'rgba(240,237,230,0.5)'; }
    if (row) row.style.display = coverPageEnabled ? 'block' : 'none';
    renderPreview(); applyZoom();
}

function renderCoverPage() {
    const today = new Date().toLocaleDateString('sv-SE');
    const title = (coverPageTitle || '').trim() || 'Mitt Matematikhäfte';
    return `<div class="a4-page" style="justify-content:space-between;">
        <div style="display:flex;flex-direction:column;align-items:center;justify-content:center;flex:1;text-align:center;padding:0 10mm;">
            <p style="font-size:0.6rem;text-transform:uppercase;letter-spacing:0.35em;font-weight:700;color:#8c8d92;margin-bottom:18px;">MATEMATIKUTFORSKAREN</p>
            <h1 style="font-family:'Crimson Pro',serif;font-size:2.8rem;font-weight:900;color:#4a4b50;line-height:1.15;margin-bottom:32px;">${title}</h1>
            <div style="display:flex;flex-direction:column;gap:18px;width:100%;max-width:260px;">
                <div style="display:flex;align-items:flex-end;gap:8px;justify-content:flex-start;">
                    <span style="font-size:0.75rem;font-weight:700;color:#4a4b50;white-space:nowrap;margin-bottom:2px;">Namn:</span>
                    <div style="flex:1;border-bottom:1.5px solid #b0b0b0;height:18px;"></div>
                </div>
                <div style="display:flex;align-items:flex-end;gap:8px;justify-content:flex-start;">
                    <span style="font-size:0.75rem;font-weight:700;color:#4a4b50;white-space:nowrap;margin-bottom:2px;">Datum:</span>
                    <div style="width:120px;border-bottom:1.5px solid #b0b0b0;height:18px;"></div>
                </div>
            </div>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.5rem;color:#d1d5db;text-transform:uppercase;letter-spacing:0.2em;border-top:1px solid #f3f4f6;padding-top:12px;flex-shrink:0;">
            <span>© Matematikutforskaren – Pedagogiskt material</span><span>${today}</span>
        </div>
    </div>`;
}

// ── Persistence ──────────────────────────────────────────────────────────────
let savedBooklets = [];

function persistDraft() {
    try {
        localStorage.setItem('mk_draft', JSON.stringify({ pages: bookletPages, pageCounter, sections: draftSections }));
    } catch (e) {}
}

function loadDraft() {
    // Always start fresh — saved booklets are accessed via "Mina häften"
}

function loadSavedBooklets() {
    try {
        savedBooklets = JSON.parse(localStorage.getItem('mk_saved') || '[]');
    } catch (e) { savedBooklets = []; }
}

function persistSavedBooklets() {
    try {
        localStorage.setItem('mk_saved', JSON.stringify(savedBooklets));
    } catch (e) {}
}

function archiveCurrentBooklet() {
    if (bookletPages.length === 0) return;
    const firstName = bookletPages[0]?.title || 'Häfte';
    const name = coverPageTitle?.trim() ||
        (bookletPages.length === 1 ? firstName : `${firstName} +${bookletPages.length - 1}`);
    savedBooklets.unshift({
        id: Date.now(), name,
        savedAt: new Date().toLocaleDateString('sv-SE'),
        pageCount: bookletPages.length,
        pages: bookletPages.map(p => ({ ...p }))
    });
    if (savedBooklets.length > 15) savedBooklets.length = 15;
    persistSavedBooklets();
    renderSavedBooklets();
}

function loadSavedBooklet(id) {
    const b = savedBooklets.find(x => x.id === id);
    if (!b) return;
    if (bookletPages.length > 0 && !confirm(`Ersätt nuvarande häfte med "${b.name}"?`)) return;
    bookletPages = b.pages.map(p => ({ ...p }));
    pageCounter = bookletPages.length > 0 ? Math.max(...bookletPages.map(p => p.id)) : 0;
    persistDraft();
    renderBookletSidebar(); renderSavedBooklets(); renderPreview(); generateWorksheet(); applyZoom();
}

function deleteSavedBooklet(id, event) {
    event.stopPropagation();
    savedBooklets = savedBooklets.filter(b => b.id !== id);
    persistSavedBooklets();
    renderSavedBooklets();
}

function openMittMaterial() {
    document.getElementById('mitt-material-drawer').style.transform = 'translateX(0)';
    const bd = document.getElementById('mitt-material-backdrop');
    bd.style.opacity = '1'; bd.style.pointerEvents = 'all';
}

function closeMittMaterial() {
    document.getElementById('mitt-material-drawer').style.transform = 'translateX(100%)';
    const bd = document.getElementById('mitt-material-backdrop');
    bd.style.opacity = '0'; bd.style.pointerEvents = 'none';
}

function renderSavedBooklets() {
    const el = document.getElementById('saved-booklets-list');
    if (!el) return;
    if (savedBooklets.length === 0) {
        el.innerHTML = '<p style="font-size:0.85rem;color:#9c9890;font-style:italic;">Inga sparade häften ännu.</p>';
        return;
    }
    el.innerHTML = savedBooklets.map(b => `
        <div style="border-bottom:1px solid #ddd8cf;padding:18px 0;display:flex;flex-direction:column;gap:8px;">
            <div style="display:flex;align-items:flex-start;justify-content:space-between;gap:12px;">
                <div style="flex:1;min-width:0;">
                    <div style="font-family:'Crimson Pro',serif;font-size:1.1rem;font-weight:400;color:#1c2219;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${b.name}</div>
                    <div style="font-size:0.65rem;color:#9c9890;margin-top:3px;letter-spacing:0.04em;text-transform:uppercase;">${b.savedAt} &middot; ${b.pageCount} ${b.pageCount === 1 ? 'sida' : 'sidor'}</div>
                </div>
                <button onclick="deleteSavedBooklet(${b.id}, event)"
                        style="border:none;background:transparent;cursor:pointer;color:#c8c4bc;font-size:0.8rem;padding:0;line-height:1;flex-shrink:0;margin-top:3px;transition:color 0.15s;"
                        onmouseover="this.style.color='#b04040'" onmouseout="this.style.color='#c8c4bc'"
                        title="Ta bort">&#x2715;</button>
            </div>
            <button onclick="loadSavedBooklet(${b.id})"
                    style="align-self:flex-start;background:transparent;border:1px solid #ddd8cf;border-radius:2px;padding:6px 16px;font-size:0.7rem;font-weight:600;letter-spacing:0.1em;text-transform:uppercase;color:#6b6a66;cursor:pointer;transition:all 0.15s;"
                    onmouseover="this.style.background='#1a2e22';this.style.color='#f0ede6';this.style.borderColor='#1a2e22'"
                    onmouseout="this.style.background='transparent';this.style.color='#6b6a66';this.style.borderColor='#ddd8cf'">
                Ladda häfte
            </button>
        </div>`).join('');
}

// ── Booklet ──────────────────────────────────────────────────────────────────
function fitSectionsToPage() {
    const wrapper = document.getElementById('sections-scale-wrapper');
    const container = document.getElementById('sections-flex-container');
    if (!wrapper || !container) return;
    wrapper.style.zoom = '1';
    const available = container.clientHeight;
    const natural = wrapper.scrollHeight;
    const tightMsg = document.getElementById('section-tight-msg');
    if (natural > available && available > 0) {
        const ratio = available / natural;
        wrapper.style.zoom = String(ratio.toFixed(4));
        currentSectionZoom = ratio;
        if (tightMsg) tightMsg.style.display = ratio < 0.90 ? 'block' : 'none';
    } else {
        currentSectionZoom = 1.0;
        if (tightMsg) tightMsg.style.display = 'none';
    }
    updateSectionBtn();
}

function totalDraftTasks() {
    return draftSections.reduce((sum, s) => sum + (s.answers?.length || 0), 0);
}

function updateSectionBtn() {
    const btn = document.getElementById('add-section-btn');
    const msg = document.getElementById('section-limit-msg');
    if (!btn) return;
    const tasksFull = totalDraftTasks() >= MAX_TASKS_PER_PAGE;
    const tooTight = currentSectionZoom < 0.85;
    const full = tasksFull || tooTight;
    const hovering = btn.dataset.hover === '1';
    btn.disabled = full;
    btn.style.opacity = full ? '0.35' : '1';
    btn.style.cursor = full ? 'not-allowed' : 'pointer';
    btn.style.background = full ? '#888' : (hovering ? '#243d2e' : '#1a2e22');
    if (msg) {
        msg.style.display = full ? 'block' : 'none';
        if (full) msg.textContent = tooTight
            ? 'För trångt — lägg till i häfte och börja ny sida.'
            : 'Sidan är full — lägg till i häfte och börja ny sida.';
    }
}

function updateBookletCounter() {
    const el = document.getElementById('booklet-counter');
    if (el) { const n = bookletPages.length; el.textContent = `${n} ${n === 1 ? 'sida' : 'sidor'}`; }
    const btn = document.getElementById('add-to-booklet-btn');
    if (btn) {
        const n = draftSections.length;
        btn.textContent = n > 0 ? `Lägg till i häfte (${n} ${n === 1 ? 'sektion' : 'sektioner'})` : 'Lägg till i häfte';
        btn.style.opacity = '1';
        btn.style.cursor = 'pointer';
    }
}

function clearBooklet() {
    if (bookletPages.length === 0 && draftSections.length === 0) return;
    if (!confirm('Rensa allt? Häftet sparas automatiskt i Mina häften.')) return;
    if (bookletPages.length > 0) archiveCurrentBooklet();
    bookletPages = []; pageCounter = 0; draftSections = [];
    worksheetTitle = '';
    currentSectionZoom = 1.0;
    const rubrikInput = document.getElementById('worksheet-title-input');
    if (rubrikInput) rubrikInput.value = '';
    localStorage.removeItem('mk_draft');
    renderBookletSidebar(); renderPreview(); generateWorksheet(); updateBookletCounter(); updateSectionBtn(); applyZoom();
}

function printBooklet() { bookletPrintMode = true; window.print(); }

window.addEventListener('beforeprint', function () {
    if (bookletPrintMode) document.body.classList.add('printing-booklet');
    const isSingleFacit = !bookletPrintMode && (document.getElementById('facit-single')?.checked ?? false);
    const isBookletFacit = bookletPrintMode && (document.getElementById('facit-booklet')?.checked ?? false);
    if (isSingleFacit) {
        const titleEl = document.getElementById('paper-title');
        const title = titleEl ? titleEl.innerText : 'Arbetsblad';
        updateFacitPage([{ title, answers: currentAnswers }]);
        document.getElementById('facit-page-container').classList.add('facit-active');
    } else if (isBookletFacit) {
        updateFacitPage(bookletPages);
        document.getElementById('facit-page-container').classList.add('facit-active');
    }
});

window.addEventListener('afterprint', function () {
    document.body.classList.remove('printing-booklet');
    bookletPrintMode = false;
    document.getElementById('facit-page-container').classList.remove('facit-active');
});

function updateFacitPage(pages) {
    const today = new Date().toLocaleDateString('sv-SE');
    const PAGES_PER_FACIT = 5;
    const facitEl = document.getElementById('facit-page-container');
    const headerHtml = `<div style="border-bottom:2px solid #4a4b50;padding-bottom:12px;margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;flex-shrink:0;"><div><h2 style="font-size:1.5rem;font-weight:900;color:#4a4b50;font-family:'Crimson Pro',serif;">FACIT – LÄRARDEL</h2><p style="font-size:0.6rem;text-transform:uppercase;letter-spacing:0.2em;font-weight:700;color:#8c8d92;margin-top:4px;">Matematikutforskaren</p></div><span style="font-size:0.6rem;color:#8c8d92;">${today}</span></div>`;
    let totalFacitPages = 0;
    for (let i = 0; i < pages.length; i += PAGES_PER_FACIT) {
        if (pages.slice(i, i + PAGES_PER_FACIT).some(p => p.answers && p.answers.length > 0)) totalFacitPages++;
    }
    let allPagesHtml = '', facitPageNum = 0;
    for (let i = 0; i < pages.length; i += PAGES_PER_FACIT) {
        const chunk = pages.slice(i, i + PAGES_PER_FACIT);
        let bodyHtml = '';
        chunk.forEach(function(page, chunkIndex) {
            if (!page.answers || page.answers.length === 0) return;
            const pageNumber = i + chunkIndex + 1;
            const answerItems = page.answers.map((ans, j) => `<span style="font-size:0.75rem;color:#4a4b50;"><strong>#${j+1}:</strong> ${ans}</span>`).join('');
            bodyHtml += `<div style="margin-bottom:16px;"><div style="font-weight:700;font-size:0.75rem;text-transform:uppercase;letter-spacing:0.1em;color:#4a4b50;border-bottom:1px solid #e5e4e0;padding-bottom:4px;margin-bottom:8px;">SIDA ${pageNumber}: ${page.title}</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:4px 12px;">${answerItems}</div></div>`;
        });
        if (bodyHtml) {
            facitPageNum++;
            const footerHtml = `<div style="margin-top:auto;padding-top:8px;flex-shrink:0;display:flex;justify-content:space-between;font-size:0.5rem;color:#d1d5db;text-transform:uppercase;letter-spacing:0.2em;border-top:1px solid #f3f4f6;"><span>© Matematikutforskaren – Pedagogiskt material</span><span>Facit: Sida ${facitPageNum} av ${totalFacitPages}</span><span>${today}</span></div>`;
            allPagesHtml += `<div class="a4-page">${headerHtml}<div style="flex:1;">${bodyHtml}</div>${footerHtml}</div>`;
        }
    }
    facitEl.innerHTML = allPagesHtml;
}

// ── Preview ──────────────────────────────────────────────────────────────────
function renderPreview() {
    const container = document.getElementById('preview-container');
    const today = new Date().toLocaleDateString('sv-SE');
    const PAGE_HEADER = `
        <div class="flex justify-between items-start border-b-2 border-gray-100 pb-4 mb-6">
            <div>
                <h2 class="text-3xl font-black text-gray-800 tracking-tighter" style="font-family: 'Crimson Pro', serif;">__TITLE__</h2>
                <p class="text-[10px] text-soft-muted uppercase tracking-[0.2em] mt-1 font-bold">Matematikutforskaren</p>
            </div>
            <div class="flex items-end gap-2 text-sm text-gray-400">
                <span class="font-bold uppercase text-[8px] mb-1">Namn:</span>
                <div class="w-40 border-b border-gray-300 h-5"></div>
            </div>
        </div>`;
    const makePageFooter = (pageNum, total) => `
        <div class="absolute bottom-6 left-12 right-12 flex justify-between items-center text-[8px] text-gray-300 uppercase tracking-widest border-t pt-3">
            <span>© Matematikutforskaren - Pedagogiskt material</span>
            <span>Sida ${pageNum} av ${total}</span>
            <span>${today}</span>
        </div>`;

    const totalBookletPages = bookletPages.length;
    let html = coverPageEnabled ? renderCoverPage() : '';
    html += bookletPages.map((page, i) => `
        <div class="a4-page">
            ${PAGE_HEADER.replace('__TITLE__', page.title)}
            <div class="${page.contentClass}" style="${page.contentStyle ? page.contentStyle + ';' : ''}flex:1;">${page.contentHTML}</div>
            ${makePageFooter(i + 1, totalBookletPages)}
        </div>`).join('');

    const draftBodyHTML = draftSections.length === 0
        ? `<div id="content-area" style="flex:1;min-height:0;"></div>`
        : `<div id="sections-flex-container" style="flex:1;min-height:0;overflow:hidden;">` +
          `<div id="sections-scale-wrapper">` +
          draftSections.map((s, i) => `
            <div style="position:relative;${i > 0 ? 'margin-top:14px;padding-top:14px;border-top:1.5px solid #e8e3db;' : ''}">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
                    <span style="font-size:0.5rem;letter-spacing:0.25em;color:#c4a46b;text-transform:uppercase;font-weight:600;">${s.title}</span>
                    <button onclick="removeSectionFromDraft(${s.id})" style="border:none;background:transparent;cursor:pointer;color:#bbb;font-size:0.65rem;padding:0;line-height:1;transition:color 0.15s;" onmouseover="this.style.color='#b04040'" onmouseout="this.style.color='#bbb'" title="Ta bort">&#x2715;</button>
                </div>
                <div class="${s.contentClass}" style="${s.contentStyle}">${s.contentHTML}</div>
            </div>`).join('') + `</div></div>`;

    const autoTitle = draftSections.length === 0
        ? 'Arbetsblad'
        : [...new Set(draftSections.map(s => s.title))].join(' + ');
    const draftTitle = worksheetTitle.trim() || autoTitle;

    // In halvark mode: prefer the live paper-title text (set by initSettings) over generic fallback
    const livePaperTitle = document.getElementById('paper-title')?.innerText?.trim();
    const halvarkDisplayTitle = worksheetTitle.trim() || livePaperTitle || AREA_NAMES[currentArea] || 'Arbetsblad';

    const halfHeader = (idSuffix) => `
        <div style="display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid #e5e7eb;padding-bottom:8px;margin-bottom:14px;">
            <div>
                <h2 id="paper-title${idSuffix}" style="font-family:'Crimson Pro',serif;font-size:1.6rem;font-weight:900;color:#1c2219;margin:0;line-height:1;">${halvarkDisplayTitle}</h2>
                <p style="font-size:0.55rem;color:#9ca3af;text-transform:uppercase;letter-spacing:0.2em;font-weight:700;margin:3px 0 0;">Matematikutforskaren</p>
            </div>
            <div style="display:flex;align-items:flex-end;gap:6px;font-size:0.75rem;color:#9ca3af;">
                <span style="font-weight:700;font-size:0.55rem;text-transform:uppercase;margin-bottom:2px;">Namn:</span>
                <div style="width:120px;border-bottom:1px solid #d1d5db;height:18px;"></div>
            </div>
        </div>`;

    if (halvarkMode) {
        html += `
            <div class="a4-page draft-page halvark-page">
                <div class="halvark-half">
                    ${halfHeader('')}
                    <div id="content-area" style="flex:1;min-height:0;overflow:hidden;"></div>
                </div>
                <div class="halvark-cut"></div>
                <div class="halvark-half">
                    ${halfHeader('-bottom')}
                    <div id="content-area-bottom" style="flex:1;min-height:0;overflow:hidden;"></div>
                </div>
            </div>`;
    } else {
        html += `
            <div class="a4-page draft-page">
                <div class="flex justify-between items-start border-b-2 border-gray-100 pb-4 mb-6">
                    <div>
                        <h2 id="paper-title" class="text-3xl font-black text-gray-800 tracking-tighter" style="font-family: 'Crimson Pro', serif;">${draftTitle}</h2>
                        <p class="text-[10px] text-soft-muted uppercase tracking-[0.2em] mt-1 font-bold">Matematikutforskaren</p>
                    </div>
                    <div class="flex items-end gap-2 text-sm text-gray-400">
                        <span class="font-bold uppercase text-[8px] mb-1">Namn:</span>
                        <div class="w-40 border-b border-gray-300 h-5"></div>
                    </div>
                </div>
                ${draftBodyHTML}
                <div class="absolute bottom-6 left-12 right-12 flex justify-between items-center text-[8px] text-gray-300 uppercase tracking-widest border-t pt-3">
                    <span>© Matematikutforskaren - Pedagogiskt material</span>
                    <span>Sida ${bookletPages.length + 1} av ${bookletPages.length + 1}</span>
                    <span id="page-date">${today}</span>
                </div>
            </div>`;
    }

    container.innerHTML = html;
}

function renderBookletSidebar() {
    const list = document.getElementById('booklet-list');
    if (bookletPages.length === 0) {
        list.innerHTML = '<p style="font-size:0.75rem;color:rgba(240,237,230,0.3);font-style:italic;padding:2px 4px;">Inga sidor tillagda.</p>';
        updateBookletCounter(); return;
    }
    list.innerHTML = bookletPages.map((page, i) => `
        <div style="display:flex;align-items:center;justify-content:space-between;padding:5px 4px;border-radius:5px;"
             onmouseover="this.style.background='rgba(255,255,255,0.06)'"
             onmouseout="this.style.background='transparent'">
            <span style="font-size:0.75rem;color:rgba(240,237,230,0.6);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;">${i + 1}. ${page.title}</span>
            <div style="display:flex;gap:6px;flex-shrink:0;margin-left:6px;">
                ${page.sections?.length ? `<button onclick="editBookletPage(${page.id})"
                    style="border:none;background:transparent;cursor:pointer;color:rgba(240,237,230,0.25);font-size:0.72rem;padding:0;line-height:1;"
                    onmouseover="this.style.color='#c4a46b'" onmouseout="this.style.color='rgba(240,237,230,0.25)'"
                    title="Redigera">&#x270E;</button>` : ''}
                <button onclick="removeFromBooklet(${page.id})"
                    style="border:none;background:transparent;cursor:pointer;color:rgba(240,237,230,0.25);font-size:0.72rem;padding:0;line-height:1;"
                    onmouseover="this.style.color='#e57373'" onmouseout="this.style.color='rgba(240,237,230,0.25)'"
                    title="Ta bort">&#x2715;</button>
            </div>
        </div>`).join('');
    updateBookletCounter();
}

function addSectionToDraft() {
    if (!currentArea) return;
    const tmp = document.createElement('div');
    const sectionAnswers = [];
    areas[currentArea]?.generate(tmp, sectionAnswers, taskCount);
    // Remove full-page height constraints so section sizes naturally
    tmp.style.height = 'auto';
    tmp.style.minHeight = '0';
    if (tmp.style.alignContent === 'stretch') tmp.style.alignContent = 'start';
    if (tmp.style.gridAutoRows === '1fr') tmp.style.gridAutoRows = 'auto';
    const section = {
        id: Date.now(),
        title: areas[currentArea]?.getTitle?.() || AREA_NAMES[currentArea] || currentArea,
        contentClass: tmp.className,
        contentStyle: tmp.style.cssText,
        contentHTML: tmp.innerHTML,
        answers: sectionAnswers
    };
    draftSections.push(section);
    renderPreview(); applyZoom();
    requestAnimationFrame(() => {
        fitSectionsToPage();
        if (currentSectionZoom < 0.85) {
            draftSections.pop();
            currentSectionZoom = draftSections.length > 0 ? currentSectionZoom : 1.0;
            renderPreview(); applyZoom();
            if (draftSections.length === 0) generateWorksheet();
            requestAnimationFrame(fitSectionsToPage);
            showToast('För trångt — lägg till i häfte och börja ny sida.');
        } else {
            persistDraft();
        }
        updateBookletCounter(); updateSectionBtn();
    });
}

function removeSectionFromDraft(id) {
    draftSections = draftSections.filter(s => s.id !== id);
    persistDraft();
    renderPreview(); generateWorksheet(); updateBookletCounter(); updateSectionBtn(); applyZoom();
    if (draftSections.length > 0) requestAnimationFrame(fitSectionsToPage);
    else currentSectionZoom = 1.0;
}

function stripHeight(style) {
    return style.replace(/(^|;)\s*height\s*:\s*(?:100%|auto)\s*;?/g, '$1');
}

function addToBooklet() {
    if (draftSections.length === 0) {
        const previewEl = document.getElementById('content-area');
        if (!previewEl || !previewEl.innerHTML.trim()) return;
        draftSections.push({
            id: Date.now(),
            title: areas[currentArea]?.getTitle?.() || AREA_NAMES[currentArea] || currentArea,
            contentClass: previewEl.className,
            contentStyle: previewEl.style.cssText,
            contentHTML: previewEl.innerHTML,
            answers: [...currentAnswers]
        });
    }
    pageCounter++;
    const uniqueTitles = [...new Set(draftSections.map(s => s.title))];
    const isHeterogeneous = uniqueTitles.length > 1;
    const title = worksheetTitle.trim() || uniqueTitles.join(' + ');

    let contentClass, contentStyle, contentHTML;
    if (draftSections.length === 1) {
        const s = draftSections[0];
        contentClass = s.contentClass;
        contentStyle = stripHeight(s.contentStyle);
        contentHTML = s.contentHTML;
    } else {
        contentClass = '';
        contentStyle = '';
        contentHTML = draftSections.map((s, i) => `
            <div style="${i > 0 ? 'margin-top:14px;padding-top:14px;border-top:1px solid #e8e3db;' : ''}">
                ${isHeterogeneous ? `<div style="font-size:0.5rem;letter-spacing:0.25em;color:#9b8963;text-transform:uppercase;font-weight:600;margin-bottom:5px;">${s.title}</div>` : ''}
                <div class="${s.contentClass}" style="${s.contentStyle}">${s.contentHTML}</div>
            </div>`).join('');
    }
    const allAnswers = draftSections.flatMap(s => s.answers);
    bookletPages.push({ id: pageCounter, title, contentClass, contentStyle, contentHTML, answers: allAnswers, sections: draftSections.map(s => ({ ...s })) });
    draftSections = [];
    worksheetTitle = '';
    currentSectionZoom = 1.0;
    const rubrikInput = document.getElementById('worksheet-title-input');
    if (rubrikInput) rubrikInput.value = '';
    persistDraft();
    renderBookletSidebar(); renderPreview(); generateWorksheet(); updateBookletCounter(); updateSectionBtn(); applyZoom();
}

function removeFromBooklet(id) {
    bookletPages = bookletPages.filter(p => p.id !== id);
    persistDraft();
    renderBookletSidebar(); renderPreview(); applyZoom();
}

function editBookletPage(id) {
    const page = bookletPages.find(p => p.id === id);
    if (!page || !page.sections?.length) return;
    if (!confirm(`Vill du redigera "${page.title}"? Sidan tas bort ur häftet och öppnas som utkast.`)) return;
    bookletPages = bookletPages.filter(p => p.id !== id);
    draftSections = page.sections.map(s => ({
        ...s,
        contentStyle: 'height:auto;min-height:0;' + stripHeight(s.contentStyle)
    }));
    worksheetTitle = '';
    currentSectionZoom = 1.0;
    const rubrikInput = document.getElementById('worksheet-title-input');
    if (rubrikInput) rubrikInput.value = '';
    persistDraft();
    renderBookletSidebar(); renderPreview(); updateBookletCounter(); updateSectionBtn(); applyZoom();
    requestAnimationFrame(fitSectionsToPage);
}

// ── Area switching ───────────────────────────────────────────────────────────
function setArea(area) {
    currentArea = area;
    if (AREA_CATEGORIES[area]) openCategory(AREA_CATEGORIES[area]);
    document.querySelectorAll('.area-btn').forEach(btn => btn.classList.remove('area-active'));
    const activeBtn = document.getElementById('btn-' + area);
    if (activeBtn) activeBtn.classList.add('area-active');
    const panel = document.getElementById('settings-panel');
    if (panel) { panel.style.width = '280px'; panel.style.borderRightWidth = '1px'; }
    const defaultCount = AREA_DEFAULT_COUNTS[area] || 6;
    taskCount = defaultCount;
    const countInput = document.getElementById('task-count-input');
    if (countInput) countInput.value = defaultCount;
    updateSectionBtn();
    updateSettingsUI(area);
    generateWorksheet();
    applyZoom();
}

function updateSettingsUI(area) {
    const settingsEl = document.getElementById('area-settings');
    const settingsTitle = document.getElementById('settings-title');
    if (settingsTitle) settingsTitle.textContent = AREA_NAMES[area] || area;
    settingsEl.innerHTML = areas[area]?.settings() || '';
    areas[area]?.initSettings?.();
}

function generateWorksheet() {
    const container = document.getElementById('content-area');
    if (!container) return;
    container.innerHTML = '';
    currentAnswers = [];
    areas[currentArea]?.generate(container, currentAnswers, taskCount);

    if (halvarkMode) {
        const bottom = document.getElementById('content-area-bottom');
        if (bottom) {
            const baseStyle = container.style.cssText;
            // align-content:start prevents CSS grid from stretching rows to fill
            // the container height, which causes top/bottom to look different.
            // The halvark-half CSS class handles overflow clipping.
            const flexFill = ';flex:1;min-height:0;align-content:start;';
            container.style.cssText = baseStyle + flexFill;
            bottom.className = container.className;
            bottom.style.cssText = baseStyle + flexFill;
            bottom.innerHTML = container.innerHTML;
            // Sync title in case initSettings updated it after renderPreview
            const topTitle = document.getElementById('paper-title');
            const bottomTitle = document.getElementById('paper-title-bottom');
            if (topTitle && bottomTitle) bottomTitle.innerText = topTitle.innerText;
        }
    }
}

function setHalvark(enabled) {
    halvarkMode = enabled;
    if (enabled) {
        const areaDefault = AREA_DEFAULT_COUNTS[currentArea] || 6;
        const half = Math.max(4, Math.floor(areaDefault / 2));
        taskCount = half;
        const countInput = document.getElementById('task-count-input');
        if (countInput) countInput.value = half;
    } else {
        // Restore area default when turning off
        const areaDefault = AREA_DEFAULT_COUNTS[currentArea] || 6;
        taskCount = areaDefault;
        const countInput = document.getElementById('task-count-input');
        if (countInput) countInput.value = areaDefault;
    }
    renderPreview();
    generateWorksheet();
}

// ── Zoom ─────────────────────────────────────────────────────────────────────
let zoomLevel = 1.0;
const BASE_SCALE = 0.82;
const MIN_ZOOM = 0.5, MAX_ZOOM = 2.0;
const zoomContainer = document.getElementById('preview-container');
zoomContainer.style.transformOrigin = 'top center';

function roundToOneDecimal(n) { return Math.round(n * 10) / 10; }

function applyZoom() {
    const cssScale = BASE_SCALE * zoomLevel;
    zoomContainer.style.zoom = cssScale.toFixed(4);
    zoomContainer.style.transform = '';
    zoomContainer.style.marginBottom = '0';
    document.getElementById('zoom-label').textContent = Math.round(zoomLevel * 100) + '%';
}

function adjustZoom(delta) {
    zoomLevel = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, roundToOneDecimal(zoomLevel + delta)));
    applyZoom();
}

function resetZoom() { zoomLevel = 1.0; applyZoom(); }

document.querySelector('.print-container').addEventListener('wheel', function(e) {
    if (e.ctrlKey) { e.preventDefault(); adjustZoom(e.deltaY < 0 ? 0.1 : -0.1); }
}, { passive: false });

// ── Expose globals for HTML event handlers ───────────────────────────────────
window.toggleCategory          = toggleCategory;
window.setArea                 = setArea;
window.generateWorksheet       = generateWorksheet;
window.addSectionToDraft       = addSectionToDraft;
window.removeSectionFromDraft  = removeSectionFromDraft;
window.setTaskCount            = function(v) { taskCount = Math.max(1, parseInt(v) || 6); updateSectionBtn(); };
window.updateSectionBtn        = updateSectionBtn;
window.addToBooklet            = addToBooklet;
window.removeFromBooklet       = removeFromBooklet;
window.editBookletPage         = editBookletPage;
window.clearBooklet            = clearBooklet;
window.loadSavedBooklet        = loadSavedBooklet;
window.deleteSavedBooklet      = deleteSavedBooklet;
window.openMittMaterial        = openMittMaterial;
window.closeMittMaterial       = closeMittMaterial;
window.printBooklet            = printBooklet;
window.toggleCoverPage         = toggleCoverPage;
window.updateCoverTitle        = function(val) { coverPageTitle = val; renderPreview(); applyZoom(); };
window.setWorksheetTitle       = function(val) { worksheetTitle = val; renderPreview(); applyZoom(); };
window.setHalvark              = setHalvark;
window.adjustZoom              = adjustZoom;
window.resetZoom               = resetZoom;
// Area-specific callbacks used in dynamically injected settings HTML
window.updateOpSettings        = rakning.updateOpSettings;
window.updateMaxForDigits      = rakning.updateMaxForDigits;
window.toggleDecimalsSettings  = rakning.toggleDecimalsSettings;
window.updateDecimaltalSettings = decimaltal.updateDecimaltalSettings;
window.updateBråkSettings      = brak.updateBråkSettings;
window.updateVolymSettings     = volym.updateVolymSettings;
window.updateSkalaSettings     = skala.updateSkalaSettings;
window.updateSkalaScales       = skala.updateSkalaScales;
window.updateGeometriSettings  = geometri.updateGeometriSettings;
window.updateAlgebraSettings   = algebra.updateAlgebraSettings;

// ── Init ─────────────────────────────────────────────────────────────────────
loadSavedBooklets();
loadDraft();
renderPreview();
generateWorksheet();
updateBookletCounter();
renderBookletSidebar();
renderSavedBooklets();
applyZoom();
