/* Dashboard foundation: dependency-free DOM, theme, data and Chart.js helpers. */
(function (window, document) {
    'use strict';
    var root = window.Dashboard = window.Dashboard || {};
    var registry = window.DashboardModules = window.DashboardModules || {};

    function esc(value) {
        return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
            return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char];
        });
    }
    function el(tag, attrs, children) {
        var node = document.createElement(tag), key;
        attrs = attrs || {};
        for (key in attrs) if (Object.prototype.hasOwnProperty.call(attrs, key)) {
            if (key === 'className') node.className = attrs[key];
            else if (key === 'text') node.textContent = attrs[key];
            else if (key === 'html') node.innerHTML = attrs[key];
            else if (key.slice(0, 2) === 'on' && typeof attrs[key] === 'function') node.addEventListener(key.slice(2), attrs[key]);
            else if (attrs[key] != null) node.setAttribute(key, attrs[key]);
        }
        function appendChild(child) {
            if (child == null) return;
            if (Array.isArray(child)) { child.forEach(appendChild); return; }
            node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
        }
        appendChild(children);
        return node;
    }
    function q(rootNode, selector) { return (rootNode || document).querySelector(selector); }
    function qa(rootNode, selector) { return Array.prototype.slice.call((rootNode || document).querySelectorAll(selector)); }
    function on(rootNode, event, selector, handler) {
        rootNode.addEventListener(event, function (e) {
            var target = e.target.closest ? e.target.closest(selector) : null;
            if (target && rootNode.contains(target)) handler.call(target, e, target);
        });
    }
    function formatNumber(value, decimals) {
        var number = Number(value) || 0;
        return number.toLocaleString('en-US', { minimumFractionDigits: decimals || 0, maximumFractionDigits: decimals || 0 });
    }
    function formatCurrency(value, compact) {
        var number = Number(value) || 0;
        if (compact && Math.abs(number) >= 1000000) return '$' + (number / 1000000).toFixed(2) + 'M';
        if (compact && Math.abs(number) >= 1000) return '$' + (number / 1000).toFixed(1) + 'K';
        return '$' + formatNumber(number, 0);
    }
    function seeded(seed) {
        var state = seed || 42;
        return function () { state = (state * 1664525 + 1013904223) % 4294967296; return state / 4294967296; };
    }
    function range(count, maker) { var output = [], i; for (i = 0; i < count; i += 1) output.push(maker(i)); return output; }
    function sum(rows, field) { return rows.reduce(function (total, row) { return total + (Number(row[field]) || 0); }, 0); }
    function average(rows, field) { return rows.length ? sum(rows, field) / rows.length : 0; }
    function css(name, value) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || value; }
    function palette() {
        var dark = document.documentElement.getAttribute('data-theme') === 'dark';
        return {
            dark: dark, text: css('--ink', dark ? '#F7E6C4' : '#1C1E3A'), muted: css('--ink-muted', dark ? 'rgba(247,230,196,.78)' : '#40263A'), surface: css('--bg-elevated', dark ? '#28213D' : '#EFE0BE'), grid: dark ? 'rgba(247,230,196,.14)' : 'rgba(28,30,58,.14)', accent: css('--accent', '#E89F6E'), colors: ['#E89F6E', '#B85C4A', '#F7E6C4', '#6D324F', '#40263A']
        };
    }
    function chartOptions(extra) {
        var p = palette(), options = {
            responsive: true, maintainAspectRatio: false, animation: { duration: 350 },
            plugins: { legend: { labels: { color: p.text, usePointStyle: true, boxWidth: 8 } }, tooltip: { intersect: false, mode: 'index' } },
            scales: { x: { ticks: { color: p.muted }, grid: { color: p.grid } }, y: { ticks: { color: p.muted }, grid: { color: p.grid }, beginAtZero: true } }
        };
        if (extra) { for (var key in extra) options[key] = extra[key]; }
        return options;
    }
    function chart(canvas, type, labels, datasets, options) {
        if (!window.Chart || !canvas) return null;
        var chartOptionsValue = chartOptions(options);
        chartOptionsValue.plugins = chartOptionsValue.plugins || {};
        chartOptionsValue.plugins.legend = chartOptionsValue.plugins.legend || { labels: { color: palette().text } };
        return new window.Chart(canvas.getContext('2d'), { type: type, data: { labels: labels, datasets: datasets }, options: chartOptionsValue });
    }
    function refreshChartTheme(chartInstance) {
        if (!chartInstance) return;
        var p = palette(), scales = chartInstance.options.scales || {};
        Object.keys(scales).forEach(function (axis) {
            scales[axis].ticks = scales[axis].ticks || {};
            scales[axis].ticks.color = p.muted;
            scales[axis].grid = scales[axis].grid || {};
            scales[axis].grid.color = p.grid;
        });
        chartInstance.options.plugins = chartInstance.options.plugins || {};
        chartInstance.options.plugins.legend = chartInstance.options.plugins.legend || {};
        chartInstance.options.plugins.legend.labels = chartInstance.options.plugins.legend.labels || {};
        chartInstance.options.plugins.legend.labels.color = p.text;
        chartInstance.options.plugins.tooltip = chartInstance.options.plugins.tooltip || {};
        chartInstance.options.plugins.tooltip.titleColor = p.text;
        chartInstance.options.plugins.tooltip.bodyColor = p.text;
        chartInstance.options.plugins.tooltip.footerColor = p.muted;
        chartInstance.options.plugins.tooltip.backgroundColor = p.surface;
        chartInstance.options.plugins.tooltip.borderColor = p.grid;
        chartInstance.options.plugins.tooltip.borderWidth = 1;
        chartInstance.update();
    }
    function makeCanvas(className) { return el('canvas', { className: className || '' }); }
    function resetButton() { return el('button', { className: 'dash-button dash-reset', type: 'button', text: 'Reset filters' }); }
    function makeTable(columns, rows, options) {
        options = options || {};
        var wrap = el('div', { className: 'dash-table-card' });
        var head = el('div', { className: 'dash-table-head' }, [el('strong', { text: options.title || 'Detail table' }), el('input', { className: 'dash-input dash-search', type: 'search', placeholder: 'Search rows', 'aria-label': 'Search table' })]);
        var table = el('table', { className: 'dash-table' });
        var thead = el('thead'), tr = el('tr');
        columns.forEach(function (column, index) { tr.appendChild(el('th', { text: column.label || column, 'data-column': index, title: 'Sort by ' + (column.label || column) })); });
        thead.appendChild(tr); table.appendChild(thead); var tbody = el('tbody'); table.appendChild(tbody); wrap.appendChild(head); wrap.appendChild(el('div', { className: 'dash-table-scroll' }, table));
        var state = { sort: -1, direction: 1 };
        function render() {
            var term = (head.querySelector('input').value || '').toLowerCase();
            var visible = rows.filter(function (row) { return !term || row.join(' ').toLowerCase().indexOf(term) !== -1; }).slice();
            if (state.sort >= 0) visible.sort(function (a, b) { var av = parseFloat(String(a[state.sort]).replace(/[^0-9.-]/g, '')), bv = parseFloat(String(b[state.sort]).replace(/[^0-9.-]/g, '')); return (!isNaN(av) && !isNaN(bv) ? av - bv : String(a[state.sort]).localeCompare(String(b[state.sort]))) * state.direction; });
            tbody.innerHTML = ''; visible.forEach(function (row) { tbody.appendChild(el('tr', {}, row.map(function (value) { return el('td', { text: value }); }))); });
            var count = wrap.querySelector('.dash-table-count'); count.textContent = visible.length + ' rows';
        }
        head.querySelector('input').addEventListener('input', render); tr.querySelectorAll('th').forEach(function (th) { th.addEventListener('click', function () { var index = Number(th.getAttribute('data-column')); state.direction = state.sort === index ? state.direction * -1 : 1; state.sort = index; render(); }); });
        head.appendChild(el('small', { className: 'dash-table-count dash-muted', text: '0 rows' })); render(); return wrap;
    }
    function makeChartCard(title, canvas, note) {
        var head = el('div', { className: 'dash-chart-head' }, [el('strong', { text: title }), note ? el('span', { className: 'dash-note', text: note }) : null]);
        return el('section', { className: 'dash-chart-card' }, [head, el('div', { className: 'dash-chart-wrap' }, canvas)]);
    }
    function makeKpis(items) {
        return el('div', { className: 'dash-kpis' }, items.map(function (item) {
            return el('article', { className: 'dash-kpi' }, [el('span', { className: 'dash-kpi-label', text: item.label }), el('strong', { className: 'dash-kpi-value', text: item.value }), item.note ? el('small', { className: 'dash-kpi-note', text: item.note }) : null]);
        }));
    }
    function select(label, name, values, selected) {
        var selectNode = el('select', { className: 'dash-select', name: name, 'aria-label': label });
        values.forEach(function (value) { selectNode.appendChild(el('option', { value: value, text: value })); });
        selectNode.value = selected || values[0];
        return el('label', { className: 'dash-control' }, [el('span', { text: label }), selectNode]);
    }
    function stageFor(type) {
        var stage = document.querySelector('[data-dashboard="' + type + '"]') || document.querySelector('#dashboard-stage');
        if (!stage) return null;
        if (!stage.getAttribute('data-dashboard')) stage.setAttribute('data-dashboard', type);
        return stage;
    }
    function addStyles() {
        if (document.getElementById('dashboard-runtime-styles')) return;
        var style = document.createElement('style'); style.id = 'dashboard-runtime-styles';
        style.textContent = '.dashboard-stage{--dash-gap:16px;margin:24px auto;max-width:1180px;font-family:inherit;color:var(--text,#171717)}.dash-heading{display:flex;justify-content:space-between;gap:16px;align-items:end;margin-bottom:16px}.dash-heading h2{margin:0;font-size:clamp(1.3rem,3vw,2rem)}.dash-heading p{margin:5px 0 0;color:var(--text-muted,#68645f)}.dash-controls{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.dash-control{display:grid;gap:5px;color:var(--text-muted,#68645f);font-size:.72rem;text-transform:uppercase;letter-spacing:.08em}.dash-select,.dash-input,.dash-button{border:1px solid currentColor;border-radius:6px;background:var(--bg-card,#fff);color:inherit;padding:9px 11px;font:inherit}.dash-button{cursor:pointer;text-transform:none}.dash-button:hover{background:var(--accent,#e89f6e);color:#171717}.dash-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:var(--dash-gap);margin:16px 0}.dash-kpi,.dash-chart-card,.dash-table-card,.dash-inspector,.dash-code-card{background:var(--bg-card,#fff);border:1px solid color-mix(in srgb,currentColor 14%,transparent);border-radius:8px;padding:16px}.dash-kpi-label,.dash-kpi-note,.dash-note{display:block;color:var(--text-muted,#68645f);font-size:.78rem}.dash-kpi-value{display:block;font-size:1.4rem;margin:7px 0}.dash-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:var(--dash-gap)}.dash-chart-wrap{height:260px;position:relative}.dash-chart-head{display:flex;justify-content:space-between;gap:10px;margin-bottom:12px}.dash-table-card{overflow:auto}.dash-table{width:100%;border-collapse:collapse;font-size:.88rem}.dash-table th,.dash-table td{padding:10px 8px;text-align:left;border-bottom:1px solid color-mix(in srgb,currentColor 12%,transparent);white-space:nowrap}.dash-table th{cursor:pointer;color:var(--text-muted,#68645f);font-size:.72rem;text-transform:uppercase}.dash-search{width:100%;box-sizing:border-box;margin-bottom:10px}.dash-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0}.dash-tab{cursor:pointer}.dash-tab.active{background:var(--accent,#e89f6e);color:#171717}.dash-sql-layout,.dash-erd-layout{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(220px,.8fr);gap:var(--dash-gap)}.dash-code{white-space:pre-wrap;overflow:auto;margin:0;min-height:180px;font-family:monospace}.dash-result{margin-top:12px;max-height:220px;overflow:auto}.dash-erd-canvas{min-height:350px;position:relative;background:color-mix(in srgb,currentColor 3%,transparent);border-radius:8px;overflow:auto}.dash-entity{position:absolute;min-width:130px;padding:10px;border:1px solid var(--accent,#e89f6e);border-radius:6px;background:var(--bg-card,#fff);cursor:pointer}.dash-entity strong{display:block;margin-bottom:6px}.dash-entity span{display:block;color:var(--text-muted,#68645f);font:11px monospace}.dash-entity.selected{outline:2px solid var(--accent,#e89f6e);box-shadow:0 0 0 4px color-mix(in srgb,var(--accent,#e89f6e) 20%,transparent)}.dash-inspector h3{margin-top:0}.dash-muted{color:var(--text-muted,#68645f)}@media(max-width:720px){.dash-grid,.dash-sql-layout,.dash-erd-layout{grid-template-columns:1fr}.dash-heading{display:block}}';
        document.head.appendChild(style);
    }
    function watchTheme() {
        if (root._themeWatcher) return;
        root._themeWatcher = true;
        var last = document.documentElement.getAttribute('data-theme');
        new MutationObserver(function () { var next = document.documentElement.getAttribute('data-theme'); if (next !== last) { last = next; root.instances.forEach(function (instance) { if (instance && typeof instance.updateTheme === 'function') instance.updateTheme(); }); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    }
    root.instances = root.instances || [];
    root.register = function (type, factory) { registry[type] = factory; };
    root.init = function (type, stage) { var factory = registry[type]; if (!factory || !stage) return null; var instance = factory(stage, root); if (instance) root.instances.push(instance); return instance; };
    root.helpers = { el: el, esc: esc, q: q, qa: qa, on: on, formatNumber: formatNumber, formatCurrency: formatCurrency, seeded: seeded, range: range, sum: sum, average: average, palette: palette, chart: chart, chartOptions: chartOptions, refreshChartTheme: refreshChartTheme, makeCanvas: makeCanvas, makeChartCard: makeChartCard, makeKpis: makeKpis, makeTable: makeTable, resetButton: resetButton, select: select, stageFor: stageFor, addStyles: addStyles, watchTheme: watchTheme };
})(window, document);

