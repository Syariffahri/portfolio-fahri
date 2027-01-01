/* Drawing demo: the same sampled points, joined by straight lines or by curves. */
(() => {
    const demo = document.getElementById('drawDemo');
    const surface = document.getElementById('drawSurface');
    if (!demo || !surface) return;

    const SPACING = 28; // px between samples, sparse enough to make the corners visible
    const sample = [[40, 190], [70, 120], [110, 75], [155, 90], [180, 150], [215, 205], [260, 195], [280, 130]];
    let strokes = [sample];
    let active = null;

    const addPath = className => {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('class', className);
        surface.append(path);
        return path;
    };
    const line = addPath('draw-line');
    const dots = addPath('draw-dots');

    const rawPath = points => 'M' + points.map(p => p.join(' ')).join('L');
    // Quadratic curves: each sample is a control point, each midpoint is an anchor.
    const smoothPath = points => {
        if (points.length < 3) return rawPath(points);
        let d = `M${points[0].join(' ')}`;
        for (let i = 1; i < points.length - 1; i++) {
            const [x, y] = points[i];
            const [nx, ny] = points[i + 1];
            const isLast = i === points.length - 2;
            d += `Q${x} ${y} ${isLast ? nx : (x + nx) / 2} ${isLast ? ny : (y + ny) / 2}`;
        }
        return d;
    };
    const render = () => {
        const smooth = demo.querySelector('input[name="drawMode"]:checked').value === 'smooth';
        line.setAttribute('d', strokes.map(smooth ? smoothPath : rawPath).join(''));
        dots.setAttribute('d', strokes.flat().map(([x, y]) => `M${x} ${y}h0`).join(''));
    };

    const position = e => {
        const box = surface.getBoundingClientRect();
        return [Math.round(e.clientX - box.left), Math.round(e.clientY - box.top)];
    };
    surface.addEventListener('pointerdown', e => {
        if (active || e.button !== 0) return;
        surface.setPointerCapture(e.pointerId);
        if (strokes[0] === sample) strokes = [];
        active = { id: e.pointerId, points: [position(e)] };
        strokes.push(active.points);
        render();
    });
    surface.addEventListener('pointermove', e => {
        if (active?.id !== e.pointerId) return;
        const [x, y] = position(e);
        const [px, py] = active.points.at(-1);
        if (Math.hypot(x - px, y - py) < SPACING) return;
        active.points.push([x, y]);
        render();
    });
    const end = e => { if (active?.id === e.pointerId) active = null; };
    surface.addEventListener('pointerup', end);
    surface.addEventListener('pointercancel', end);

    demo.addEventListener('change', render);
    document.getElementById('drawClear').addEventListener('click', () => { strokes = []; render(); });
    demo.hidden = false;
    render();
})();
