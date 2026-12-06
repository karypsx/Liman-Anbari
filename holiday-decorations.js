(() => {
    "use strict";

    if (window.__limanHolidayDecorationsReady) return;
    window.__limanHolidayDecorationsReady = true;

    const STORAGE_KEY = "liman-holiday-decoration-positions-v1";
    const editToggle = document.getElementById("holiday-decoration-toggle");
    const editorBar = document.getElementById("holiday-decoration-editor-bar");
    const saveButton = document.getElementById("holiday-decoration-save");
    const menuToggle = document.getElementById("menu-toggle");
    const label = editToggle?.querySelector("[data-holiday-decoration-label]");
    if (!editToggle || !editorBar || !saveButton) return;

    const defaults = {
        tree: { x: 0.11, y: 0.76 },
        hat: { x: 0.16, y: 0.105 }
    };
    let positions = readPositions();
    let editing = false;
    const decorations = {};

    function readPositions() {
        try {
            const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
            return Object.fromEntries(Object.entries(defaults).map(([key, fallback]) => {
                const saved = parsed[key];
                const valid = saved && Number.isFinite(saved.x) && Number.isFinite(saved.y);
                return [key, valid
                    ? { x: Math.min(.98, Math.max(.02, saved.x)), y: Math.min(.98, Math.max(.02, saved.y)) }
                    : { ...fallback }];
            }));
        } catch (_) {
            return { tree: { ...defaults.tree }, hat: { ...defaults.hat } };
        }
    }

    function savePositions() {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(positions)); } catch (_) { /* Keep the chosen positions for this session. */ }
    }

    function applyPosition(key) {
        const position = positions[key];
        const image = decorations[key];
        if (!position || !image) return;
        image.style.left = `${position.x * 100}%`;
        image.style.top = `${position.y * 100}%`;
    }

    function finishEditing() {
        editing = false;
        document.body.classList.remove("holiday-decoration-editing");
        editorBar.hidden = true;
        editToggle.setAttribute("aria-pressed", "false");
        editToggle.setAttribute("aria-label", "Bayram bəzəklərinin yerini dəyiş");
        if (label) label.textContent = "Papaq və yolkanın yerini dəyiş";
        savePositions();
    }

    function setVisibleForCurrentView() {
        const homeIsVisible = document.body.classList.contains("home-screen");
        Object.values(decorations).forEach(image => { image.hidden = !homeIsVisible; });
        editorBar.hidden = !editing || !homeIsVisible;
    }

    function startEditing() {
        editing = true;
        document.body.classList.add("holiday-decoration-editing");
        editorBar.hidden = !document.body.classList.contains("home-screen");
        editToggle.setAttribute("aria-pressed", "true");
        editToggle.setAttribute("aria-label", "Yerləşdirmə rejimi aktivdir");
        if (label) label.textContent = "Sürüşdür, sonra yadda saxla";
        if (menuToggle?.getAttribute("aria-expanded") === "true") menuToggle.click();
        setVisibleForCurrentView();
    }

    function attachDragging(image, key) {
        let drag = null;

        image.addEventListener("pointerdown", event => {
            if (!editing || image.hidden || (event.pointerType === "mouse" && event.button !== 0)) return;
            event.preventDefault();
            const bounds = image.getBoundingClientRect();
            drag = {
                pointerId: event.pointerId,
                offsetX: bounds.left + bounds.width / 2 - event.clientX,
                offsetY: bounds.top + bounds.height / 2 - event.clientY
            };
            image.setPointerCapture(event.pointerId);
        });

        image.addEventListener("pointermove", event => {
            if (!drag || drag.pointerId !== event.pointerId) return;
            const bounds = image.getBoundingClientRect();
            const halfWidth = bounds.width / 2;
            const halfHeight = bounds.height / 2;
            const centerX = Math.min(window.innerWidth - halfWidth, Math.max(halfWidth, event.clientX + drag.offsetX));
            const centerY = Math.min(window.innerHeight - halfHeight, Math.max(halfHeight, event.clientY + drag.offsetY));
            positions[key] = { x: centerX / window.innerWidth, y: centerY / window.innerHeight };
            applyPosition(key);
        });

        const endDrag = event => {
            if (!drag || drag.pointerId !== event.pointerId) return;
            drag = null;
            savePositions();
        };
        image.addEventListener("pointerup", endDrag);
        image.addEventListener("pointercancel", endDrag);
    }

    [
        { key: "tree", src: "images/holiday-christmas-tree.svg", className: "holiday-decoration-tree", alt: "Yeni il yolkası" },
        { key: "hat", src: "images/holiday-santa-hat.svg", className: "holiday-decoration-hat", alt: "Şaxta baba papağı" }
    ].forEach(item => {
        const image = document.createElement("img");
        image.className = `holiday-decoration ${item.className}`;
        image.src = item.src;
        image.alt = item.alt;
        image.draggable = false;
        image.hidden = true;
        image.addEventListener("error", () => { image.hidden = true; }, { once: true });
        document.body.append(image);
        decorations[item.key] = image;
        applyPosition(item.key);
        attachDragging(image, item.key);
    });

    editToggle.addEventListener("click", () => {
        if (editing) finishEditing();
        else startEditing();
    });
    saveButton.addEventListener("click", finishEditing);

    new MutationObserver(setVisibleForCurrentView).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"]
    });
    window.addEventListener("resize", () => Object.keys(decorations).forEach(applyPosition), { passive: true });
    setVisibleForCurrentView();
})();
