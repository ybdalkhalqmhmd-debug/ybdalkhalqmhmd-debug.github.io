/* Screenshot, local replica, and optional live Power BI viewer. */
(function (window, document) {
    'use strict';
    var config = window.EMBEDS || {};
    var timeoutMs = 15000;
    function validEmbedUrl(value) {
        try { var url = new URL(value, window.location.href); return (url.protocol === 'https:' || url.protocol === 'http:') && !!url.hostname; } catch (error) { return false; }
    }
    function fullscreen(target) { if (target && target.requestFullscreen) target.requestFullscreen(); else if (target && target.webkitRequestFullscreen) target.webkitRequestFullscreen(); }
    function makeButton(label, className) { var b = document.createElement('button'); b.type = 'button'; b.className = className || 'dashboard-tab'; b.textContent = label; return b; }
    function createViewer(root) {
        var key = root.getAttribute('data-project-key'), url = String(config[key] || '').trim();
        var shot = root.querySelector('[data-screenshot-panel]'), interactive = root.querySelector('[data-interactive-panel]');
        var replicaKey = root.getAttribute('data-replica-key') || interactive.getAttribute('data-replica-key');
        if (!interactive || (!shot && !replicaKey)) return;
        if (!shot) { shot = document.createElement('div'); shot.className = 'dashboard-showcase-frame source-pending'; shot.setAttribute('data-screenshot-panel', ''); shot.innerHTML = '<h2>Original screenshot pending</h2><p>This project has no source screenshot or PDF in the repository. The interactive view below is a labelled calibrated demo, not source evidence.</p>'; root.insertBefore(shot, interactive); }
        var live = validEmbedUrl(url), tabs = document.createElement('div');
        tabs.className = 'dashboard-tabs embed-tabs'; tabs.setAttribute('role', 'tablist'); root.insertBefore(tabs, root.firstChild);
        var panels = [shot, interactive], buttons = [];
        function addTab(label, panel, mode) { var b = makeButton(label, 'dashboard-tab'); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', panel.id || ('dashboard-panel-' + key + '-' + mode)); panel.id = panel.id || ('dashboard-panel-' + key + '-' + mode); b.addEventListener('click', function () { select(mode); }); tabs.appendChild(b); buttons.push({ button: b, mode: mode }); }
        addTab('Original Screenshot', shot, 'screenshot'); addTab('Interactive Dashboard', interactive, 'replica'); if (live) addTab('Live Power BI', document.createElement('div'), 'live');
        var status = document.createElement('p'); status.className = 'embed-status'; status.setAttribute('role', 'status'); status.setAttribute('aria-live', 'polite'); interactive.appendChild(status);
        var replicaReady = false, livePanel = null, liveLoaded = false;
        function select(mode) {
            shot.hidden = mode !== 'screenshot'; interactive.hidden = mode !== 'replica'; if (livePanel) livePanel.hidden = mode !== 'live';
            buttons.forEach(function (item) { var active = item.mode === mode; item.button.classList.toggle('active', active); item.button.setAttribute('aria-selected', String(active)); });
            if (mode === 'replica' && !replicaReady) { replicaReady = true; var stage = document.createElement('div'); stage.className = 'dashboard-replica-stage'; stage.setAttribute('data-dashboard-replica', ''); stage.setAttribute('data-replica-key', replicaKey); interactive.insertBefore(stage, status); if (window.PortfolioDashboardReplica && window.PortfolioDashboardReplica.mount) window.PortfolioDashboardReplica.mount(stage); status.textContent = 'Local interactive replica loaded. Calibrated demo data is labelled above.'; }
            if (mode === 'live' && !liveLoaded) loadLive();
        }
        function loadLive() {
            liveLoaded = true; livePanel = document.createElement('div'); livePanel.className = 'dashboard-showcase-frame'; livePanel.setAttribute('data-live-panel', ''); livePanel.innerHTML = '<div class="dashboard-embed-frame-wrap"><iframe class="dashboard-embed-frame" loading="lazy" allowfullscreen allow="fullscreen" title="' + (root.getAttribute('data-dashboard-title') || 'Live Power BI dashboard') + '"></iframe></div>'; root.appendChild(livePanel); var frame = livePanel.querySelector('iframe'); frame.src = url; var actions = document.createElement('div'); actions.className = 'showcase-actions'; var open = document.createElement('a'); open.className = 'btn btn-outline btn-sm'; open.href = url; open.target = '_blank'; open.rel = 'noopener noreferrer'; open.textContent = 'Open in new tab'; var full = makeButton('Fullscreen', 'btn btn-outline btn-sm'); full.addEventListener('click', function () { fullscreen(livePanel); }); actions.appendChild(open); actions.appendChild(full); livePanel.appendChild(actions); frame.addEventListener('load', function () { status.textContent = 'Live Power BI report loaded.'; }); window.setTimeout(function () { if (status.textContent === '') status.textContent = 'Live report loading may be blocked by browser or Power BI settings.'; }, timeoutMs); }
        select('screenshot');
    }
    function init() { document.querySelectorAll('[data-dashboard-embed]').forEach(createViewer); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
}(window, document));

