export function makeInstruction(text) {
    const div = document.createElement('div');
    div.style.cssText = 'grid-column:1/-1;width:100%;font-size:0.78rem;color:#374151;font-style:italic;margin-bottom:2px;padding-bottom:6px;border-bottom:1px solid #e5e7eb;';
    div.textContent = text;
    return div;
}

export function applyAdaptiveGrid(container, cols) {
    container.className = '';
    container.style.cssText =
        'display:grid;' +
        'grid-template-columns:repeat(' + cols + ',1fr);' +
        'gap:12px;';
}

export function applyAdaptiveFlex(container, extraStyle) {
    container.className = '';
    container.style.cssText =
        'display:flex;' +
        'flex-direction:column;' +
        (extraStyle || '');
}
