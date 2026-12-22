/* Twilight analytics ambient surface: WebGL2 ribbons, network nodes, grid and architectural shapes. */
(function () {
    'use strict';
    var canvas = document.getElementById('webgl-bg');
    if (!canvas) { canvas = document.createElement('canvas'); canvas.id = 'webgl-bg'; canvas.setAttribute('aria-hidden', 'true'); document.body.prepend(canvas); }
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var weak = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || (navigator.deviceMemory && navigator.deviceMemory <= 2);
    function fallback() {
        canvas.classList.add('webgl-unavailable');
        if (!document.querySelector('.analytics-fallback')) { var layer = document.createElement('div'); layer.className = 'analytics-fallback'; layer.setAttribute('aria-hidden', 'true'); document.body.prepend(layer); }
    }
    if (reduced || weak) { fallback(); return; }
    var gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
    if (!gl) { fallback(); return; }
    var vertexSource = '#version 300 es\nprecision mediump float; in vec2 a_position; in vec4 a_color; in float a_size; out vec4 v_color; void main(){ gl_Position=vec4(a_position,0.0,1.0); gl_PointSize=a_size; v_color=a_color; }';
    var fragmentSource = '#version 300 es\nprecision mediump float; in vec4 v_color; out vec4 outColor; void main(){ if(v_color.a<=0.0) discard; outColor=v_color; }';
    function shader(type, source) { var s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; }
    var vs = shader(gl.VERTEX_SHADER, vertexSource), fs = shader(gl.FRAGMENT_SHADER, fragmentSource);
    if (!vs || !fs) { fallback(); return; }
    var program = gl.createProgram(); gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { fallback(); return; }
    var vao = gl.createVertexArray(), positionBuffer = gl.createBuffer(), colorBuffer = gl.createBuffer(), sizeBuffer = gl.createBuffer();
    gl.bindVertexArray(vao);
    function attribute(buffer, name, size) { gl.bindBuffer(gl.ARRAY_BUFFER, buffer); var loc = gl.getAttribLocation(program, name); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0); }
    attribute(positionBuffer, 'a_position', 2); attribute(colorBuffer, 'a_color', 4); attribute(sizeBuffer, 'a_size', 1);
    var width = 1, height = 1, dpr = 1, mouseX = .5, mouseY = .5, mouseVX = 0, mouseVY = 0, lastMouseX = .5, lastMouseY = .5, scrollVelocity = 0, lastScroll = window.scrollY || 0, lastScrollTime = performance.now(), running = false, raf = 0;
    function resize() { dpr = Math.min(window.devicePixelRatio || 1, 1.75); width = Math.max(1, window.innerWidth); height = Math.max(1, window.innerHeight); canvas.width = Math.floor(width * dpr); canvas.height = Math.floor(height * dpr); canvas.style.width = width + 'px'; canvas.style.height = height + 'px'; gl.viewport(0, 0, canvas.width, canvas.height); }
    function pointer(event) { var x = event.clientX / width, y = 1 - event.clientY / height; mouseVX = x - lastMouseX; mouseVY = y - lastMouseY; mouseX = x; mouseY = y; lastMouseX = x; lastMouseY = y; }
    function scroll() { var now = performance.now(), delta = window.scrollY - lastScroll; scrollVelocity = Math.max(-2, Math.min(2, delta / Math.max(16, now - lastScrollTime))); lastScroll = window.scrollY; lastScrollTime = now; }
    window.addEventListener('resize', resize, { passive: true }); window.addEventListener('mousemove', pointer, { passive: true }); window.addEventListener('scroll', scroll, { passive: true });
    function rgba(hex, alpha) { var n = parseInt(hex.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255, alpha]; }
    function addVertex(pos, colors, sizes, x, y, color, size) { pos.push(x * 2 - 1, y * 2 - 1); colors.push(color[0], color[1], color[2], color[3]); sizes.push(size || 1); }
    function render(time) {
        if (!running || document.visibilityState === 'hidden') return;
        var t = time * .001, themeLight = document.documentElement.getAttribute('data-theme') === 'light';
        mouseX += mouseVX * .12; mouseY += mouseVY * .12; mouseVX *= .82; mouseVY *= .82; scrollVelocity *= .9;
        var pos = [], colors = [], sizes = [];
        var grid = rgba(themeLight ? '#1C1E3A' : '#F7E6C4', themeLight ? .05 : .03);
        var peach = rgba('#E89F6E', themeLight ? .14 : .08);
        var terracotta = rgba('#B85C4A', themeLight ? .16 : .10);
        var cream = rgba('#F7E6C4', themeLight ? .18 : .12);
        var burgundy = rgba('#6D324F', themeLight ? .12 : .08);
        var deepPeach = rgba('#7D3B32', .10), deepPlum = rgba('#4A233A', .12), deepMidnight = rgba('#2B1A33', .14);
        var x, y, i, j, wave;
        for (i = 1; i < 12; i += 1) { x = i / 12; addVertex(pos, colors, sizes, x, 0, grid, 1); addVertex(pos, colors, sizes, x, 1, grid, 1); }
        for (i = 1; i < 9; i += 1) { y = i / 9; addVertex(pos, colors, sizes, 0, y, grid, 1); addVertex(pos, colors, sizes, 1, y, grid, 1); }
        var gridCount = pos.length / 2;
        for (wave = 0; wave < 3; wave += 1) {
            var previous = null, base = .34 + wave * .18;
            for (i = 0; i <= 48; i += 1) {
                x = .04 + i / 48 * .92;
                y = base + Math.sin(i * .23 + t * (.22 + wave * .06) + scrollVelocity * 2) * (.04 + wave * .01) + Math.sin(i * .071 + wave) * .03 + (mouseX - .5) * .015;
                var thickness = .012 + wave * .003;
                var color = wave === 0 ? deepMidnight : wave === 1 ? deepPlum : deepPeach;
                if (previous) {
                    addVertex(pos, colors, sizes, previous.x, previous.y - thickness, color, 1);
                    addVertex(pos, colors, sizes, x, y - thickness, color, 1);
                    addVertex(pos, colors, sizes, previous.x, previous.y + thickness, color, 1);
                    addVertex(pos, colors, sizes, x, y + thickness, color, 1);
                }
                previous = { x: x, y: y };
            }
        }
        var ribbonEnd = pos.length / 2;
        var nodes = [];
        for (i = 0; i < 15; i += 1) nodes.push({ x: .10 + ((i * 37) % 79) / 100 + (mouseX - .5) * .02, y: .18 + ((i * 53) % 58) / 100 + (mouseY - .5) * .02 });
        var constellationLine = rgba('#E89F6E', .12);
        for (i = 0; i < nodes.length; i += 1) {
            var a = nodes[i], b = nodes[(i + 1) % nodes.length];
            var dist = Math.hypot(a.x - b.x, a.y - b.y);
            if (dist < .25) {
                var lineAlpha = constellationLine[3] * (1 - dist / .25);
                var lineColor = [constellationLine[0], constellationLine[1], constellationLine[2], lineAlpha];
                addVertex(pos, colors, sizes, a.x, a.y, lineColor, 1);
                addVertex(pos, colors, sizes, b.x, b.y, lineColor, 1);
            }
        }
        var networkEnd = pos.length / 2;
        var shapes = [
            { x: .05, y: .5, type: 'arc' }, { x: .95, y: .3, type: 'diamond' },
            { x: .08, y: .2, type: 'cross' }, { x: .92, y: .8, type: 'arc' }
        ];
        shapes.forEach(function(s) {
            var sx = s.x + (mouseX - .5) * .03, sy = s.y + (mouseY - .5) * .03;
            if (s.type === 'arc') {
                for (j = 0; j < 8; j += 1) {
                    var ang = j * Math.PI / 4 + t * .2;
                    addVertex(pos, colors, sizes, sx + Math.cos(ang) * .02, sy + Math.sin(ang) * .02, grid, 1);
                    addVertex(pos, colors, sizes, sx + Math.cos(ang + .2) * .02, sy + Math.sin(ang + .2) * .02, grid, 1);
                }
            } else if (s.type === 'diamond') {
                addVertex(pos, colors, sizes, sx, sy - .03, grid, 1); addVertex(pos, colors, sizes, sx + .02, sy, grid, 1);
                addVertex(pos, colors, sizes, sx + .02, sy, grid, 1); addVertex(pos, colors, sizes, sx, sy + .03, grid, 1);
                addVertex(pos, colors, sizes, sx, sy + .03, grid, 1); addVertex(pos, colors, sizes, sx - .02, sy, grid, 1);
                addVertex(pos, colors, sizes, sx - .02, sy, grid, 1); addVertex(pos, colors, sizes, sx, sy - .03, grid, 1);
            } else if (s.type === 'cross') {
                addVertex(pos, colors, sizes, sx - .01, sy, grid, 1); addVertex(pos, colors, sizes, sx + .01, sy, grid, 1);
                addVertex(pos, colors, sizes, sx, sy - .01, grid, 1); addVertex(pos, colors, sizes, sx, sy + .01, grid, 1);
            }
        });
        var shapeEnd = pos.length / 2;
        var dotColor = rgba('#E89F6E', .20);
        nodes.forEach(function (node, index) {
            var near = Math.max(0, 1 - Math.hypot(node.x - mouseX, node.y - mouseY) * 5);
            addVertex(pos, colors, sizes, node.x, node.y, near > .1 ? rgba('#E89F6E', .3) : dotColor, 2 + near * 2);
        });
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(program); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, positionBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, colorBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(colors), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, sizeBuffer); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(sizes), gl.DYNAMIC_DRAW);
        gl.drawArrays(gl.LINES, 0, gridCount); gl.drawArrays(gl.TRIANGLE_STRIP, gridCount, ribbonEnd - gridCount); gl.drawArrays(gl.LINES, ribbonEnd, networkEnd - ribbonEnd); gl.drawArrays(gl.LINES, networkEnd, shapeEnd - networkEnd); gl.drawArrays(gl.POINTS, shapeEnd, pos.length / 2 - shapeEnd); raf = requestAnimationFrame(render);
    }
    function start() { if (running || document.visibilityState === 'hidden') return; running = true; raf = requestAnimationFrame(render); }
    function stop() { running = false; if (raf) cancelAnimationFrame(raf); }
    document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') stop(); else start(); });
    resize(); start();
}());

