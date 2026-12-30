export function applyAdaptiveGrid(container, cols) {
    container.className = '';
    container.style.cssText =
        'display:grid;' +
        'grid-template-columns:repeat(' + cols + ',1fr);' +
        'grid-auto-rows:1fr;' +
        'align-content:stretch;' +
        'height:100%;' +
        'min-height:0;' +
        'gap:6px 12px;';
}

export function applyAdaptiveFlex(container, extraStyle) {
    container.className = '';
    container.style.cssText =
        'display:flex;' +
        'flex-direction:column;' +
        'height:100%;' +
        'min-height:0;' +
        (extraStyle || '');
}
