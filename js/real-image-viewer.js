(function (window, document) {
    'use strict';
    function copyButtons() {
        document.querySelectorAll('.copy-code').forEach(function (button) {
            button.addEventListener('click', function () {
                var code = button.parentElement.querySelector('code');
                if (!code || !navigator.clipboard) return;
                navigator.clipboard.writeText(code.textContent).then(function () {
                    var original = button.textContent;
                    button.textContent = 'Copied';
                    window.setTimeout(function () { button.textContent = original; }, 1200);
                });
            });
        });
    }
    function initLightbox() {
        var dialog = document.createElement('dialog');
        dialog.className = 'portfolio-lightbox';
        dialog.innerHTML = '<div class="portfolio-lightbox-inner"><button type="button" class="btn btn-outline btn-sm portfolio-lightbox-close" aria-label="Close image viewer">Close</button><img alt=""><a class="btn btn-outline btn-sm portfolio-lightbox-open" target="_blank" rel="noopener noreferrer">Open full size</a></div>';
        document.body.appendChild(dialog);
        var image = dialog.querySelector('img');
        var close = dialog.querySelector('.portfolio-lightbox-close');
        var open = dialog.querySelector('.portfolio-lightbox-open');
        var lastFocus = null;
        function hide() { if (dialog.open) dialog.close(); if (lastFocus) lastFocus.focus(); }
        close.addEventListener('click', hide);
        dialog.addEventListener('click', function (event) { if (event.target === dialog) hide(); });
        document.querySelectorAll('.dashboard-showcase-frame img[data-dashboard-screenshot], .dashboard-showcase-frame img:not([data-no-lightbox])').forEach(function (source) {
            source.tabIndex = 0; source.setAttribute('role', 'button'); source.setAttribute('aria-label', 'Open larger image: ' + (source.alt || 'dashboard screenshot'));
            function show() { lastFocus = source; image.src = source.currentSrc || source.src; image.alt = source.alt || 'Dashboard screenshot'; open.href = source.src; if (dialog.showModal) dialog.showModal(); else dialog.setAttribute('open', ''); close.focus(); }
            source.addEventListener('click', show); source.addEventListener('keydown', function (event) { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); show(); } });
        });
    }
    function init() {
        document.querySelectorAll('[data-fullscreen-target]').forEach(function (button) {
            button.addEventListener('click', function () {
                var target = document.getElementById(button.getAttribute('data-fullscreen-target'));
                if (!target) return;
                if (target.requestFullscreen) target.requestFullscreen();
                else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
            });
        });
        initLightbox();
        document.querySelectorAll('.image-tabs').forEach(function (tabs) {
            var buttons = tabs.querySelectorAll('.image-tab');
            buttons.forEach(function (button) {
                button.addEventListener('click', function () {
                    var group = button.getAttribute('data-tab-group');
                    var target = button.getAttribute('data-target');
                    buttons.forEach(function (item) { item.classList.toggle('active', item === button); });
                    document.querySelectorAll('[data-tab-panel="' + group + '"]').forEach(function (panel) { panel.hidden = panel.id !== target; });
                });
            });
        });
        copyButtons();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}(window, document));

