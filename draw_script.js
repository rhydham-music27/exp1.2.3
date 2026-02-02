document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('drawingCanvas');
    const colorPicker = document.getElementById('colorPicker');
    const shapeButtons = document.querySelectorAll('.tool-btn[data-shape]');
    const undoBtn = document.getElementById('undoBtn');
    const clearBtn = document.getElementById('clearBtn');
    const coordsDisplay = document.getElementById('coords');
    const toolDisplay = document.getElementById('currentTool');

    // State
    const state = {
        isDrawing: false,
        shape: 'rect', // 'rect' | 'circle' | 'line'
        color: '#2563eb',
        startPos: { x: 0, y: 0 },
        currentElement: null,
        history: [] // We can implement redo or just track for undo
    };

    // --- Helpers ---

    // Get mouse position relative to the SVG canvas
    function getMousePos(evt) {
        const CTM = canvas.getScreenCTM();
        if (!CTM) return { x: 0, y: 0 };
        return {
            x: (evt.clientX - CTM.e) / CTM.a,
            y: (evt.clientY - CTM.f) / CTM.d
        };
    }

    // Create SVG Element
    function createSVGElement(type) {
        const el = document.createElementNS('http://www.w3.org/2000/svg', type);
        el.setAttribute('stroke', state.color);
        el.setAttribute('stroke-width', '2');
        el.setAttribute('fill', 'transparent'); // Or 'none'
        return el;
    }

    // --- Event Listeners ---

    // 1. Tool Selection
    shapeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update UI
            document.querySelector('.tool-btn.active').classList.remove('active');
            btn.classList.add('active');

            // Update State
            state.shape = btn.dataset.shape;
            toolDisplay.textContent = `Tool: ${state.shape.charAt(0).toUpperCase() + state.shape.slice(1)}`;
        });
    });

    // 2. Color Selection
    colorPicker.addEventListener('input', (e) => {
        state.color = e.target.value;
    });

    // 3. Drawing Events (Mouse)
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', endDrawing);
    canvas.addEventListener('mouseleave', endDrawing);

    // 4. Undo / Clear
    undoBtn.addEventListener('click', undo);
    clearBtn.addEventListener('click', clearCanvas);

    // --- Drawing Logic ---

    function startDrawing(e) {
        state.isDrawing = true;
        state.startPos = getMousePos(e);

        // Create the element immediately
        state.currentElement = createSVGElement(state.shape);

        // Initial attributes based on shape
        if (state.shape === 'rect') {
            state.currentElement.setAttribute('x', state.startPos.x);
            state.currentElement.setAttribute('y', state.startPos.y);
            state.currentElement.setAttribute('width', 0);
            state.currentElement.setAttribute('height', 0);
        } else if (state.shape === 'circle') {
            state.currentElement.setAttribute('cx', state.startPos.x);
            state.currentElement.setAttribute('cy', state.startPos.y);
            state.currentElement.setAttribute('r', 0);
        } else if (state.shape === 'line') {
            state.currentElement.setAttribute('x1', state.startPos.x);
            state.currentElement.setAttribute('y1', state.startPos.y);
            state.currentElement.setAttribute('x2', state.startPos.x);
            state.currentElement.setAttribute('y2', state.startPos.y);
        }

        canvas.appendChild(state.currentElement);
    }

    function draw(e) {
        const pos = getMousePos(e);

        // Update coordinates display
        coordsDisplay.textContent = `X: ${Math.round(pos.x)}, Y: ${Math.round(pos.y)}`;

        if (!state.isDrawing || !state.currentElement) return;

        if (state.shape === 'rect') {
            const x = Math.min(pos.x, state.startPos.x);
            const y = Math.min(pos.y, state.startPos.y);
            const width = Math.abs(pos.x - state.startPos.x);
            const height = Math.abs(pos.y - state.startPos.y);

            state.currentElement.setAttribute('x', x);
            state.currentElement.setAttribute('y', y);
            state.currentElement.setAttribute('width', width);
            state.currentElement.setAttribute('height', height);

        } else if (state.shape === 'circle') {
            const dx = pos.x - state.startPos.x;
            const dy = pos.y - state.startPos.y;
            const r = Math.sqrt(dx * dx + dy * dy);

            state.currentElement.setAttribute('r', r);

        } else if (state.shape === 'line') {
            state.currentElement.setAttribute('x2', pos.x);
            state.currentElement.setAttribute('y2', pos.y);
        }
    }

    function endDrawing() {
        if (state.isDrawing) {
            state.isDrawing = false;
            state.currentElement = null;
            // Optionally push to history array here if building redo
        }
    }

    function undo() {
        const lastElement = canvas.lastElementChild;
        // Don't remove the grid definition (defs) or the grid rect
        // Identify drawable elements. For now, simple logic:
        if (lastElement.tagName !== 'defs' && lastElement.getAttribute('fill') !== 'url(#grid)') {
            canvas.removeChild(lastElement);
        }
    }

    function clearCanvas() {
        // Keep defs and background rect
        const children = Array.from(canvas.children);
        children.forEach(child => {
            if (child.tagName !== 'defs' && child.getAttribute('fill') !== 'url(#grid)') {
                canvas.removeChild(child);
            }
        });
    }
});
