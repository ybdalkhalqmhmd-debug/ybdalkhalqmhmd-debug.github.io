/* Optional screenshot slots for project detail pages. Real image files can be added later without changing page markup. */
(function (window, document) {
    'use strict';
    var candidates = {
        'call-center-excel': ['assets/project-images/call-center-excel.png', 'assets/project-images/call-center-excel.jpg', 'assets/project-images/call-center-excel.webp'],
        'ecommerce-excel': ['assets/project-images/ecommerce-excel.png', 'assets/project-images/ecommerce-excel.jpg', 'assets/project-images/ecommerce-excel.webp'],
        'hr-excel': ['assets/project-images/hr-excel.png', 'assets/project-images/hr-excel.jpg', 'assets/project-images/hr-excel.webp']
    };
    function init() {
        document.querySelectorAll('.project-image-viewer[data-project]').forEach(function (viewer) {
            var key = viewer.getAttribute('data-project');
            var image = viewer.querySelector('img');
            var paths = (viewer.getAttribute('data-candidates') || '').split(',').map(function (path) { return path.trim(); }).filter(Boolean);
            if (!image || !candidates[key]) return;
            viewer.classList.add('image-drop-slot');
            viewer.setAttribute('data-image-slot', paths.join('|') || candidates[key].join('|'));
            viewer.setAttribute('aria-label', 'Screenshot slot reserved for the ' + key + ' project');
            paths.some(function (path) {
                var probe = new Image();
                probe.onload = function () { image.src = path; image.alt = key.replace(/-/g, ' ') + ' dashboard screenshot'; viewer.classList.add('has-real-image'); };
                probe.src = path;
                return false;
            });
        });
    }
    window.PortfolioDashboardSources = { candidates: candidates, init: init };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}(window, document));

