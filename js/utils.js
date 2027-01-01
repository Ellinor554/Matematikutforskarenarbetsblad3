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
