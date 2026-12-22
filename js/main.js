/**
 * Portfolio interactions: theme synchronization, reveal motion, navigation and filters.
 */
(function () {
    'use strict';

    var THEME_KEY = 'portfolio-theme-v2';

    function applyTheme(theme) {
        var next = theme === 'light' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', next);
        try { localStorage.setItem(THEME_KEY, next); } catch (error) { /* storage can be unavailable */ }
        var toggle = document.getElementById('theme-toggle');
        if (toggle) {
            toggle.setAttribute('aria-pressed', next === 'light' ? 'true' : 'false');
            toggle.setAttribute('aria-label', next === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
            var sun = toggle.querySelector('.sun-icon');
            var moon = toggle.querySelector('.moon-icon');
            if (sun) sun.style.display = next === 'dark' ? 'block' : 'none';
            if (moon) moon.style.display = next === 'light' ? 'block' : 'none';
        }
        document.dispatchEvent(new CustomEvent('portfolio:themechange', { detail: { theme: next } }));
    }

    function initTheme() {
        var current = document.documentElement.getAttribute('data-theme') || 'dark';
        applyTheme(current);
        var toggle = document.getElementById('theme-toggle');
        if (toggle) toggle.addEventListener('click', function () {
            applyTheme(document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light');
        });
    }

    function initNavigation() {
        var open = document.getElementById('nav-toggle');
        var close = document.getElementById('nav-close');
        var drawer = document.getElementById('mobile-drawer');
        if (!open || !drawer) return;
        function setOpen(value) {
            drawer.classList.toggle('is-open', value);
            open.setAttribute('aria-expanded', value ? 'true' : 'false');
            document.body.classList.toggle('drawer-open', value);
        }
        open.addEventListener('click', function () { setOpen(true); });
        if (close) close.addEventListener('click', function () { setOpen(false); });
        drawer.querySelectorAll('a').forEach(function (link) { link.addEventListener('click', function () { setOpen(false); }); });
        document.addEventListener('keydown', function (event) { if (event.key === 'Escape') setOpen(false); });
    }

    function initParallax() {
        var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var stage = document.querySelector('.hero-stage');
        var portrait = document.querySelector('.portrait-container');
        var left = document.querySelector('.hero-data.left');
        var right = document.querySelector('.hero-data.right');
        var fill = document.querySelector('.scroll-progress-fill');
        if (reduced) return;
        var targetX = 0, targetY = 0, currentX = 0, currentY = 0;
        window.addEventListener('mousemove', function (event) {
            targetX = event.clientX / Math.max(window.innerWidth, 1) - .5;
            targetY = event.clientY / Math.max(window.innerHeight, 1) - .5;
        }, { passive: true });
        function frame() {
            currentX += (targetX - currentX) * .08;
            currentY += (targetY - currentY) * .08;
            if (portrait) portrait.style.transform = 'translate3d(' + (currentX * 24) + 'px,' + (currentY * 24) + 'px,0) rotateY(' + (currentX * 4) + 'deg) rotateX(' + (-currentY * 4) + 'deg)';
            if (left) left.style.transform = 'translate3d(' + (-currentX * 34) + 'px,' + (-currentY * 14) + 'px,0)';
            if (right) right.style.transform = 'translate3d(' + (-currentX * 28) + 'px,' + (-currentY * 10) + 'px,0)';
            if (fill) {
                var max = document.documentElement.scrollHeight - window.innerHeight;
                fill.style.width = (max > 0 ? Math.min(100, window.scrollY / max * 100) : 0) + '%';
            }
            requestAnimationFrame(frame);
        }
        if (stage || fill) requestAnimationFrame(frame);
    }

    function initReveal() {
        var items = document.querySelectorAll('.reveal');
        if (!items.length) return;
        if (!('IntersectionObserver' in window)) { items.forEach(function (item) { item.classList.add('revealed'); }); return; }
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) { if (entry.isIntersecting) { entry.target.classList.add('revealed'); observer.unobserve(entry.target); } });
        }, { threshold: .05, rootMargin: '0px' });
        items.forEach(function (item) { observer.observe(item); });
    }

    function initProjectFilter() {
        var buttons = document.querySelectorAll('.filter-btn');
        var cards = document.querySelectorAll('.project-card');
        var status = document.getElementById('project-filter-status');
        var title = document.getElementById('projects-title');
        if (!buttons.length || !cards.length) return;
        var labels = { all: '', powerbi: 'Power BI', sql: 'SQL', excel: 'Excel', 'data-modeling': 'Data Modeling' };
        function setUrl(filter) {
            var url = new URL(window.location.href);
            if (filter && filter !== 'all') url.searchParams.set('skill', filter);
            else url.searchParams.delete('skill');
            url.hash = 'projects';
            window.history.replaceState({}, '', url.href);
        }
        function apply(filter, shouldUpdateUrl, shouldScroll) {
            filter = labels[filter] ? filter : 'all';
            var skillLabel = labels[filter];
            var visibleCount = 0;
            buttons.forEach(function (item) { item.classList.toggle('active', item.getAttribute('data-filter') === filter); });
            cards.forEach(function (card) {
                var skills = (card.getAttribute('data-skills') || '').split(/\s+/).filter(Boolean);
                var visible = filter === 'all' || skills.indexOf(filter) !== -1;
                card.hidden = !visible;
                if (visible) visibleCount += 1;
            });
            if (title) title.innerHTML = skillLabel ? 'Projects using <span class="bold">' + skillLabel + '</span>' : 'Selected <span class="bold">Projects</span>';
            if (status) status.textContent = skillLabel ? visibleCount + ' related project' + (visibleCount === 1 ? '' : 's') + ' found.' : '';
            if (shouldUpdateUrl) setUrl(filter);
            if (shouldScroll) {
                window.setTimeout(function () { var section = document.getElementById('projects'); if (section) section.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 40);
            }
        }
        buttons.forEach(function (button) {
            button.addEventListener('click', function () { apply(button.getAttribute('data-filter'), true, true); });
        });
        var skill = new URLSearchParams(window.location.search).get('skill');
        if (skill && labels[skill]) apply(skill, false, true);
    }

    document.addEventListener('DOMContentLoaded', function () {
        initTheme();
        initNavigation();
        initParallax();
        initReveal();
        initProjectFilter();
    });
}());



