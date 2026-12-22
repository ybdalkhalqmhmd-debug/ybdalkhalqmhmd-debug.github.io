(function (window, document) {
    'use strict';
    function dashboardType(stage) {
        var bodyType = document.body && document.body.getAttribute('data-dashboard');
        return bodyType || (stage && stage.getAttribute('data-dashboard')) || '';
    }
    function boot() {
        if (!window.Dashboard || !window.Dashboard.helpers) return;
        window.Dashboard.helpers.addStyles();
        window.Dashboard.helpers.watchTheme();
        var stage = document.querySelector('[data-dashboard]') || document.querySelector('#dashboard-stage');
        if (!stage) return;
        var type = dashboardType(stage);
        if (!type || !window.DashboardModules[type]) return;
        window.Dashboard.init(type, stage);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window, document);

