(() => {
    "use strict";

    const OPENING_AT = "2026-12-16T17:00";
    const MATERIALS = [
        { id: "diesel", type: "Yanacaq", name: "Dizel yanacağı", opening: 5089 },
        { id: "hydraulic-castrol-m46", type: "Yağ", name: "Hidravlik yağ Castrol M46", opening: 197 },
        { id: "art-oil-titan-sea-30", type: "Yağ", name: "Art Oil Titan Sea 30", opening: 16 },
        { id: "castrol-15w40", type: "Yağ", name: "Castrol 15W40", opening: 343 },
        { id: "m14b2", type: "Yağ", name: "M14B2", opening: 20 },
        { id: "transmax-80w90-castrol", type: "Yağ", name: "Transmax 80W90 Castrol", opening: 188 },
        { id: "super-atf", type: "Yağ", name: "Super ATF", opening: 20 },
        { id: "spedol-turbotex-15w40", type: "Yağ", name: "Spedol Turbotex 15W40", opening: 160 },
        { id: "hydraulic-spedol-vc46", type: "Yağ", name: "Hidravlik Spedol VC46", opening: 205 },
        { id: "engine-oil-castrol-5w40", type: "Yağ", name: "Mühərrik yağı 5W40 Castrol", opening: 3 },
        { id: "brake-fluid-dot4", type: "Yağ", name: "Əyləc mayesi DOT-4", opening: 1.165 }
    ];
    const TEMPLATE_PATH = "templates/fuel-oil-act-template.docx";
    const DEFAULT_TEMPLATE_BASE64 = [
        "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",
        "A8IGdWIDte1C7aGD+WSx8NlNajqLD+p/Z40Qgu2OgqmIY3YBIzTwsmgoYTaeh2Rc2AvbxAmoj6qIFEr2QqaRAnwvJCEFQgp1IgW13ULtIQV/NJ/Mx8LP3Qmk",
        "UP87a4QUpo7t2mxYxNy6ajRSaOBl8Y6NDmbjGXuBNcsL20QKqI+qiBRKtkKmkQJ8KyQhBUIKdSIFtc1C7SGF+o+51w8p1P/OGiGFsTu1bJGX7QJSaOBl8Y5n",
        "9TxvJu6FbSIF1EdVRAolOyHTSAG+E5KQAiGFWpGC0l6h9pBC/cdJ64cU6n9njZDCKHCmY/ZuFGaPC6ORQgMvi3dkYO2no+t5kLsiUijZCJlGCvCNkIQUCCnU",
        "iRTUtgq1hxTqP+JUP6RQ/ztrhBTs4cSZsn8WY25GMRopNPCyeOsUaj+xV8/DhRWRQsk+yDRSgO+DJKRASKFOpKC2U6g9pFD/sXv6IYX631kjpODb7kKmw4XR",
        "SKGBl0U88LLuUyT1PPDyhhQu/3X8x/8DUEsDBBQAAAAIAKl0lV1geYLTOTUAAHOvBgAaAAAAd29yZC9zdHlsZXNXaXRoRWZmZWN0cy54bWztfV2Xo0ay7fv5",
        "FbXqxU+elgAhyct9zhICxl7L4/GZ9vg+q6vUXZqukupKKrftX39An4ASyI9IyITtfpgpQBmQuTNzxw6I+P5//nh5vvt9ud2tNuv33wz/Nvjmbrl+2Dyu1p/f",
        "f/PvX+NvJ9/c7faL9ePiebNevv/mz+Xum//57//6/ut3u/2fz8vdXfL79e67r68P7++f9vvX79692z08LV8Wu7+9rB62m93m0/5vD5uXd5tPn1YPy3dfN9vH",
        "d85gODj8v9ft5mG52yXG5ov174vd/am5lw1fay+Lh/P/dQaDSfL3an1p4/aONq/LdXLy02b7stgnf24/J7/Yfnl7/TZp83WxX31cPa/2f6Zt+Zdmfn9//7Zd",
        "f3dq49vLfaS/+S65ge9+f3k+X7ypuvZ4o6f/Of9iy3OTx5+Em4e3l+V6f7i9d9vlc3LDm/XuafV67TfZ1pKTT+dGKh8487BfX4ee2qCH28XX5H+uDfLc/uPx",
        "Ry/PxzuvbnE44BiRtInLL3huIW/zfCdZ8H2V65ps535W69u/bzdvr9fWVmqt/bj+cmkrWQZE2jqNUfbRdmo38+Fp8ZpMoJeH7378vN5sFx+fkztKevwuReT9",
        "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",
        "ABEAYQQAANaNAAAAAA=="
    ].join("");
    const ACT_BASE_NUMBER = 11;
    const WORD_MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
    const W_NS = "http://schemas.openxmlformats.org/wordprocessingml/2006/main";
    const XML_NS = "http://www.w3.org/XML/1998/namespace";

    const openButton = document.getElementById("home-fuel-oil");
    const backButton = document.getElementById("fuel-oil-home");
    const tabs = Array.from(document.querySelectorAll("[data-fuel-oil-tab]"));
    const movementsPanel = document.getElementById("fuel-oil-movements-panel");
    const actPanel = document.getElementById("fuel-oil-act-panel");
    const stockList = document.getElementById("fuel-oil-stock-list");
    const movementForm = document.getElementById("fuel-oil-movement-form");
    const operationInput = document.getElementById("fuel-oil-operation");
    const itemInput = document.getElementById("fuel-oil-item");
    const dateInput = document.getElementById("fuel-oil-date");
    const timeInput = document.getElementById("fuel-oil-time");
    const quantityInput = document.getElementById("fuel-oil-quantity");
    const machineInput = document.getElementById("fuel-oil-machine");
    const plateInput = document.getElementById("fuel-oil-plate");
    const meterInput = document.getElementById("fuel-oil-meter");
    const noteInput = document.getElementById("fuel-oil-note");
    const movementStatus = document.getElementById("fuel-oil-movement-status");
    const movementSubmit = document.getElementById("fuel-oil-movement-submit");
    const historyBody = document.getElementById("fuel-oil-history");
    const actDateInput = document.getElementById("fuel-oil-act-date");
    const actTimeInput = document.getElementById("fuel-oil-act-time");
    const nextActNumber = document.getElementById("fuel-oil-next-act-number");
    const actItemsBody = document.getElementById("fuel-oil-act-items");
    const actStatus = document.getElementById("fuel-oil-act-status");
    const actGenerateButton = document.getElementById("fuel-oil-generate-act");
    const reconcileCheckbox = document.getElementById("fuel-oil-reconcile");

    const draftButton = document.createElement("button");
    draftButton.type = "button";
    draftButton.className = "secondary-button";
    draftButton.textContent = "Word qaralamasını endir";
    draftButton.title = "Ekrandakı rəqəmlərdən qaralama yaradır. Bazada saxlamır.";
    actGenerateButton.after(draftButton);

    let transactions = [];
    let movementSaving = false;
    let actGenerating = false;
    let sequenceState = null;
    let numberEdited = false;

    const numberField = document.createElement("label");
    numberField.className = "fuel-oil-field";
    const numberLabel = document.createElement("span");
    numberLabel.textContent = "Akt nömrəsi (dəyişə bilərsən)";
    const numberInput = document.createElement("input");
    numberInput.id = "fuel-oil-act-number-input";
    numberInput.type = "number";
    numberInput.min = "1";
    numberInput.max = String(Number.MAX_SAFE_INTEGER - 1);
    numberInput.step = "1";
    numberInput.required = true;
    numberInput.inputMode = "numeric";
    numberInput.value = String(ACT_BASE_NUMBER + 1);
    numberInput.addEventListener("input", () => { numberEdited = true; });
    numberField.append(numberLabel, numberInput);
    nextActNumber.parentElement.after(numberField);

    function applySequence(snapshot) {
        const data = snapshot.exists ? snapshot.data() : {};
        const storedNumber = Number(data.lastNumber);
        const lastNumber = Number.isSafeInteger(storedNumber) && storedNumber >= 0
            ? storedNumber : ACT_BASE_NUMBER;
        const revision = Number.isSafeInteger(data.revision) && data.revision >= 0 ? data.revision : 0;
        sequenceState = { lastNumber, revision };
        nextActNumber.textContent = String(lastNumber + 1);
        if (!numberEdited) numberInput.value = String(lastNumber + 1);
    }

    function pad(value) { return String(value).padStart(2, "0"); }

    function localDateValue(date = new Date()) {
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    function localTimeValue(date = new Date()) {
        return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
    }

    function numberValue(value) {
        const number = Number(String(value ?? "").replace(",", "."));
        return Number.isFinite(number) ? number : 0;
    }

    function formatQuantity(value) {
        return new Intl.NumberFormat("az-AZ", { maximumFractionDigits: 3 }).format(Number(value) || 0);
    }

    function formatDateTime(value) {
        const text = String(value || "");
        const match = text.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
        return match ? `${match[3]}.${match[2]}.${match[1]} ${match[4]}:${match[5]}` : text;
    }

    function setStatus(element, message, kind = "") {
        element.textContent = message;
        element.classList.toggle("is-error", kind === "error");
        element.classList.toggle("is-success", kind === "success");
    }

    function userRef() {
        if (!firebaseDb || !currentAuthUser?.uid) throw new Error("Hesabınıza daxil olun və internet bağlantısını yoxlayın.");
        return firebaseDb.collection("users").doc(currentAuthUser.uid);
    }

    function transactionRef() { return userRef().collection("fuelOilTransactions"); }
    function actRef() { return userRef().collection("fuelOilActs"); }
    function sequenceRef() { return userRef().collection("fuelOilSettings").doc("actSequence"); }

    function fillMaterialSelect() {
        itemInput.replaceChildren();
        MATERIALS.forEach(item => {
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.type} · ${item.name}`;
            itemInput.append(option);
        });
    }

    function balanceMap(cutoff = localDateValue(new Date()) + "T23:59") {
        const balances = Object.fromEntries(MATERIALS.map(item => [item.id, item.opening]));
        transactions.forEach(record => {
            const item = MATERIALS.find(entry => entry.id === record.itemId);
            if (!item || !record.dateTime || record.dateTime < OPENING_AT || record.dateTime > cutoff) return;
            const quantity = numberValue(record.quantity);
            if (record.type === "receipt") balances[item.id] += quantity;
            if (record.type === "issue") balances[item.id] -= quantity;
            if (record.type === "adjustment") balances[item.id] += quantity;
        });
        return balances;
    }

    function renderStockList() {
        const balances = balanceMap();
        stockList.replaceChildren();
        MATERIALS.forEach(item => {
            const card = document.createElement("div");
            card.className = "fuel-oil-stock-card";
            const name = document.createElement("span");
            name.textContent = `${item.type} · ${item.name}`;
            const quantity = document.createElement("strong");
            quantity.textContent = formatQuantity(balances[item.id]);
            const unit = document.createElement("small");
            unit.textContent = "litr";
            card.append(name, quantity, unit);
            stockList.append(card);
        });
    }

    function renderHistory() {
        historyBody.replaceChildren();
        const recent = [...transactions].sort((a, b) => String(b.dateTime || "").localeCompare(String(a.dateTime || ""))).slice(0, 24);
        if (!recent.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 5;
            cell.textContent = "Hələlik əməliyyat qeydi yoxdur.";
            row.append(cell);
            historyBody.append(row);
            return;
        }
        recent.forEach(record => {
            const item = MATERIALS.find(entry => entry.id === record.itemId);
            const row = document.createElement("tr");
            const values = [
                formatDateTime(record.dateTime),
                item?.name || record.itemName || "Material",
                record.type === "receipt" ? "Qəbul" : record.type === "issue" ? "Texnikaya verildi" : "Qalıq düzəlişi",
                record.type === "issue" ? [record.machine, record.plate].filter(Boolean).join(" · ") || "—" : "—",
                `${record.type === "adjustment" && numberValue(record.quantity) > 0 ? "+" : ""}${formatQuantity(record.quantity)} litr`
            ];
            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.append(cell);
            });
            historyBody.append(row);
        });
    }

    async function refreshData() {
        stockList.innerHTML = "<p class=\"fuel-oil-empty\">Qalıqlar yüklənir…</p>";
        historyBody.innerHTML = "<tr><td colspan=\"5\">Qeydlər yüklənir…</td></tr>";
        try {
            const [movementSnapshot, sequenceSnapshot] = await Promise.all([
                transactionRef().get(),
                sequenceRef().get()
            ]);
            transactions = movementSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            applySequence(sequenceSnapshot);
            renderStockList();
            renderHistory();
            renderActInputs();
        } catch (error) {
            const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
            stockList.innerHTML = "<p class=\"fuel-oil-empty\">Məlumat yüklənmədi.</p>";
            historyBody.innerHTML = "<tr><td colspan=\"5\">Məlumatı yükləmək olmadı.</td></tr>";
            setStatus(movementStatus, permissionDenied
                ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                : error.message || "Məlumat yüklənmədi.", "error");
        }
    }

    function updateOperationFields() {
        const isIssue = operationInput.value === "issue";
        document.querySelectorAll(".fuel-oil-issue-field").forEach(field => { field.hidden = !isIssue; });
        movementSubmit.innerHTML = isIssue ? "Verilişi yadda saxla <span aria-hidden=\"true\">→</span>" : "Qəbulu yadda saxla <span aria-hidden=\"true\">→</span>";
    }

    function setCurrentMovementDate() {
        const now = new Date();
        dateInput.value = localDateValue(now);
        timeInput.value = localTimeValue(now);
        dateInput.min = OPENING_AT.slice(0, 10);
        dateInput.max = localDateValue(now);
        actDateInput.value = localDateValue(now);
        actDateInput.min = OPENING_AT.slice(0, 10);
        actDateInput.max = localDateValue(now);
        actTimeInput.value = localTimeValue(now);
    }

    function renderActInputs() {
        const date = actDateInput.value || localDateValue();
        const time = actTimeInput.value || localTimeValue();
        const cutoff = `${date}T${time}`;
        const balances = balanceMap(cutoff);
        actItemsBody.replaceChildren();
        MATERIALS.forEach(item => {
            const row = document.createElement("tr");
            const label = document.createElement("td");
            label.textContent = item.name;
            const systemBalance = document.createElement("td");
            systemBalance.className = "fuel-oil-act-system";
            systemBalance.textContent = formatQuantity(balances[item.id]);
            const actualCell = document.createElement("td");
            const actual = document.createElement("input");
            actual.type = "number";
            actual.min = "0";
            actual.step = "0.001";
            actual.inputMode = "decimal";
            actual.required = true;
            actual.value = String(Math.max(0, balances[item.id]));
            actual.dataset.fuelOilActual = item.id;
            actual.setAttribute("aria-label", `${item.name} faktiki qalığı (litr)`);
            actual.addEventListener("input", () => {
                actual.classList.toggle("is-different", Math.abs(numberValue(actual.value) - balances[item.id]) > 0.0001);
            });
            actualCell.append(actual);
            row.append(label, systemBalance, actualCell);
            actItemsBody.append(row);
        });
    }

    async function loadNextActNumber() {
        const snapshot = await sequenceRef().get();
        applySequence(snapshot);
    }

    function showPanel(name) {
        const isAct = name === "act";
        movementsPanel.hidden = isAct;
        actPanel.hidden = !isAct;
        tabs.forEach(tab => tab.setAttribute("aria-selected", String(tab.dataset.fuelOilTab === name)));
        if (isAct) {
            setStatus(actStatus, "");
            renderActInputs();
            void loadNextActNumber().catch(() => {});
        }
    }

    function showLoginPrompt() {
        if (typeof openAccountPage === "function") openAccountPage("login");
        if (typeof showActionToast === "function") showActionToast("Yanacaq və yağ qeydləri üçün hesabına daxil ol.");
    }

    async function openFuelOilSection() {
        if (!currentAuthUser) {
            showLoginPrompt();
            return;
        }
        setCurrentMovementDate();
        movementForm.reset();
        setCurrentMovementDate();
        operationInput.value = "receipt";
        updateOperationFields();
        showPanel("movements");
        setStatus(movementStatus, "");
        showView("fuel-oil");
        await refreshData();
    }

    async function saveMovement(event) {
        event.preventDefault();
        if (movementSaving) return;
        if (!currentAuthUser) {
            showLoginPrompt();
            return;
        }
        const type = operationInput.value;
        const item = MATERIALS.find(entry => entry.id === itemInput.value);
        const date = dateInput.value;
        const time = timeInput.value;
        const quantity = numberValue(quantityInput.value);
        const dateTime = `${date}T${time}`;
        const now = localDateTimeValue();
        if (!item || !date || !time || !Number.isFinite(quantity) || quantity <= 0) {
            setStatus(movementStatus, "Materialı, tarixi, saatı və müsbət litr miqdarını daxil et.", "error");
            return;
        }
        if (dateTime < OPENING_AT || dateTime > now) {
            setStatus(movementStatus, "Qeyd tarixi başlanğıc aktından sonra və indiki vaxtdan gec olmamalıdır.", "error");
            return;
        }
        const machine = machineInput.value.trim();
        const plate = plateInput.value.trim();
        const meterText = meterInput.value.trim();
        const meterReading = meterText ? numberValue(meterText) : null;
        if (type === "issue" && !machine) {
            setStatus(movementStatus, "Texnikanın adını daxil et.", "error");
            machineInput.focus();
            return;
        }
        const balances = balanceMap(now);
        if (type === "issue" && quantity - balances[item.id] > 0.0001) {
            setStatus(movementStatus, `Qalıq kifayət etmir. Mövcud qalıq: ${formatQuantity(balances[item.id])} litr.`, "error");
            return;
        }
        movementSaving = true;
        movementSubmit.disabled = true;
        setStatus(movementStatus, "Qeyd saxlanılır…");
        try {
            const record = {
                type,
                itemId: item.id,
                itemName: item.name,
                itemType: item.type,
                unit: "litr",
                quantity,
                dateTime,
                machine: type === "issue" ? machine : "",
                plate: type === "issue" ? plate : "",
                meterReading: type === "issue" ? meterReading : null,
                note: noteInput.value.trim(),
                createdBy: currentAuthUser.uid,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            await transactionRef().add(record);
            await refreshData();
            movementForm.reset();
            setCurrentMovementDate();
            itemInput.value = item.id;
            operationInput.value = type;
            updateOperationFields();
            setStatus(movementStatus, type === "receipt" ? "Yanacaq və ya yağ qalığa əlavə olundu." : "Texnikaya veriliş qeydə alındı.", "success");
        } catch (error) {
            const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
            setStatus(movementStatus, permissionDenied
                ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                : error.message || "Qeydi saxlamaq olmadı. Yenidən yoxla.", "error");
        } finally {
            movementSaving = false;
            movementSubmit.disabled = false;
        }
    }

    function replaceTextAcrossRuns(paragraph, search, replacement, replaceAll = false) {
        let didReplace = false;
        while (true) {
            const nodes = Array.from(paragraph.getElementsByTagNameNS(W_NS, "t"));
            const joined = nodes.map(node => node.textContent || "").join("");
            const start = joined.indexOf(search);
            if (start < 0) return didReplace;
            const end = start + search.length;
            let offset = 0;
            let inserted = false;
            nodes.forEach(node => {
                const value = node.textContent || "";
                const nodeStart = offset;
                const nodeEnd = nodeStart + value.length;
                const overlapStart = Math.max(start, nodeStart);
                const overlapEnd = Math.min(end, nodeEnd);
                if (overlapStart < overlapEnd) {
                    const before = value.slice(0, overlapStart - nodeStart);
                    const after = value.slice(overlapEnd - nodeStart);
                    node.textContent = before + (inserted ? "" : replacement) + after;
                    inserted = true;
                    if (/^\s|\s$/.test(node.textContent)) node.setAttributeNS(XML_NS, "xml:space", "preserve");
                }
                offset = nodeEnd;
            });
            if (!inserted) return didReplace;
            didReplace = true;
            if (!replaceAll) return true;
        }
    }

    function setCellText(cell, text) {
        const nodes = Array.from(cell.getElementsByTagNameNS(W_NS, "t"));
        if (!nodes.length) return;
        nodes.forEach((node, index) => {
            node.textContent = index === 0 ? String(text) : "";
            if (/^\s|\s$/.test(node.textContent)) node.setAttributeNS(XML_NS, "xml:space", "preserve");
        });
    }

    function dateForAct(dateValue) {
        const [yearText, month, day] = dateValue.split("-");
        const year = Number(yearText);
        const lastDigit = year % 10;
        const suffix = ({ 0: "cu", 1: "ci", 2: "ci", 3: "cü", 4: "cü", 5: "ci", 6: "cı", 7: "ci", 8: "ci", 9: "cu" })[lastDigit] || "cı";
        return `${day}.${month}.${year}-${suffix} il`;
    }

    function collectActualBalances() {
        const actuals = {};
        for (const input of actItemsBody.querySelectorAll("[data-fuel-oil-actual]")) {
            const raw = input.value.trim().replace(",", ".");
            const quantity = Number(raw);
            if (!raw || !Number.isFinite(quantity) || quantity < 0) throw new Error("Faktiki qalıq xanalarına sıfır və ya müsbət litr miqdarı yaz.");
            actuals[input.dataset.fuelOilActual] = quantity;
        }
        if (Object.keys(actuals).length !== MATERIALS.length) throw new Error("Aktdakı bütün qalıqları yoxla.");
        return actuals;
    }

    async function saveAct(number, expectedSequence, dateValue, timeValue, actuals, balances, reconcile) {
        const existing = await actRef().where("number", "==", number).limit(1).get();
        if (!existing.empty) throw new Error(`Akt ${number} artıq mövcuddur. Başqa nömrə seç.`);
        const sequence = sequenceRef();
        const actDocument = actRef().doc();
        return firebaseDb.runTransaction(async transaction => {
            const snapshot = await transaction.get(sequence);
            const data = snapshot.exists ? snapshot.data() : {};
            const storedNumber = Number(data.lastNumber);
            const lastNumber = Number.isSafeInteger(storedNumber) && storedNumber >= 0 ? storedNumber : ACT_BASE_NUMBER;
            const revision = Number.isSafeInteger(data.revision) && data.revision >= 0 ? data.revision : 0;
            if (lastNumber !== expectedSequence.lastNumber || revision !== expectedSequence.revision) {
                throw new Error("Akt nömrəsi başqa əməliyyatda dəyişib. Növbəti nömrəni yoxla və yenidən cəhd et.");
            }
            if (snapshot.exists && number === lastNumber) throw new Error(`Akt ${number} üçün nömrə artıq ayrılıb. Başqa nömrə seç.`);
            const timestamp = firebase.firestore.FieldValue.serverTimestamp();
            transaction.set(sequence, { lastNumber: number, revision: revision + 1, updatedAt: timestamp }, { merge: true });
            transaction.set(actDocument, {
                number,
                date: dateValue,
                time: timeValue,
                unit: "litr",
                items: MATERIALS.map(item => ({
                    itemId: item.id,
                    itemName: item.name,
                    systemBalance: balances[item.id],
                    actualBalance: actuals[item.id]
                })),
                reconciled: reconcile,
                createdBy: currentAuthUser.uid,
                createdAt: timestamp
            });
            if (reconcile) {
                MATERIALS.forEach(item => {
                    const difference = Number((actuals[item.id] - balances[item.id]).toFixed(3));
                    if (Math.abs(difference) <= 0.0001) return;
                    transaction.set(transactionRef().doc(), {
                        type: "adjustment",
                        itemId: item.id,
                        itemName: item.name,
                        itemType: item.type,
                        unit: "litr",
                        quantity: difference,
                        dateTime: `${dateValue}T${timeValue}`,
                        machine: "",
                        plate: "",
                        meterReading: null,
                        note: `Akt ${number} üzrə faktiki sayım düzəlişi`,
                        createdBy: currentAuthUser.uid,
                        createdAt: timestamp
                    });
                });
            }
        });
    }

    async function loadActTemplate() {
        if (!window.JSZip) throw new Error("Word üçün vendor/jszip.min.js faylı yüklənməyib.");
        try {
            const response = await fetch(TEMPLATE_PATH, { cache: "no-store" });
            if (response.ok) {
                const zip = await window.JSZip.loadAsync(await response.arrayBuffer());
                if (zip.file("word/document.xml")) return zip;
            }
        } catch (error) {
            // The included template also works when the optional file is unavailable.
        }
        const binary = atob(DEFAULT_TEMPLATE_BASE64);
        const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
        return window.JSZip.loadAsync(bytes);
    }

    async function buildActDocument(number, dateValue, timeValue, actuals, isDraft = false) {
        const zip = await loadActTemplate();
        const xmlText = await zip.file("word/document.xml").async("string");
        const xml = new DOMParser().parseFromString(xmlText, "application/xml");
        if (xml.querySelector("parsererror")) throw new Error("Akt şablonunun Word quruluşunu oxumaq olmadı.");
        const paragraphs = Array.from(xml.getElementsByTagNameNS(W_NS, "p"));
        const replacements = [
            ["{{ACT_NUMBER}}", `${number}${isDraft ? " (QARALAMA)" : ""}`],
            ["{{ACT_DATE}}", dateForAct(dateValue)],
            ["{{ACT_TIME}}", timeValue]
        ];
        for (const [token, value] of replacements) {
            let found = false;
            for (const paragraph of paragraphs) {
                if (replaceTextAcrossRuns(paragraph, token, value, true)) found = true;
            }
            if (!found) throw new Error("Akt şablonunda tarix, saat və ya nömrə hissəsi çatışmır.");
        }

        const table = xml.getElementsByTagNameNS(W_NS, "tbl")[0];
        const rows = table ? Array.from(table.getElementsByTagNameNS(W_NS, "tr")) : [];
        if (rows.length < MATERIALS.length + 1) throw new Error("Akt şablonunda material cədvəli natamamdır.");
        MATERIALS.forEach((item, index) => {
            const cells = Array.from(rows[index + 1].children).filter(child => child.namespaceURI === W_NS && child.localName === "tc");
            if (cells.length < 4) throw new Error("Akt cədvəlinin sütunları oxunmadı.");
            setCellText(cells[0], String(index + 1));
            setCellText(cells[1], item.name);
            setCellText(cells[2], "litr");
            setCellText(cells[3], formatQuantity(actuals[item.id]));
        });
        zip.file("word/document.xml", new XMLSerializer().serializeToString(xml));
        return zip.generateAsync({ type: "blob", mimeType: WORD_MIME, compression: "DEFLATE" });
    }

    function downloadActFile(blob, fileName) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.append(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1200);
    }

    async function generateDraftAct() {
        if (actGenerating) return;
        const dateValue = actDateInput.value;
        const timeValue = actTimeInput.value;
        const number = Number(numberInput.value);
        if (!dateValue || !timeValue || `${dateValue}T${timeValue}` < OPENING_AT || `${dateValue}T${timeValue}` > localDateTimeValue()) {
            setStatus(actStatus, "Qaralama üçün aktın tarixini və saatını yoxla.", "error");
            return;
        }
        if (!numberInput.value || !Number.isSafeInteger(number) || number < 1 || number >= Number.MAX_SAFE_INTEGER) {
            setStatus(actStatus, "Akt nömrəsinə müsbət tam ədəd yaz.", "error");
            numberInput.focus();
            return;
        }
        actGenerating = true;
        actGenerateButton.disabled = true;
        draftButton.disabled = true;
        setStatus(actStatus, "Word qaralaması hazırlanır…");
        try {
            const actuals = collectActualBalances();
            const blob = await buildActDocument(number, dateValue, timeValue, actuals, true);
            const dateLabel = dateValue.split("-").reverse().join("-");
            downloadActFile(blob, `qaralama-akt-${number}-yanacaq-yag-${dateLabel}.docx`);
            setStatus(actStatus, "Word qaralaması endirildi. Rəqəmləri və nömrəni yoxla. Qaralama bazada saxlanmadı.", "success");
        } catch (error) {
            setStatus(actStatus, error.message || "Word qaralamasını hazırlamaq olmadı.", "error");
        } finally {
            actGenerating = false;
            actGenerateButton.disabled = false;
            draftButton.disabled = false;
        }
    }

    async function generateAct() {
        if (actGenerating) return;
        if (!currentAuthUser) {
            showLoginPrompt();
            return;
        }
        const dateValue = actDateInput.value;
        const timeValue = actTimeInput.value;
        if (!dateValue || !timeValue || `${dateValue}T${timeValue}` < OPENING_AT || `${dateValue}T${timeValue}` > localDateTimeValue()) {
            setStatus(actStatus, "Aktın vaxtı başlanğıc aktından sonra və indiki vaxtdan gec olmamalıdır.", "error");
            return;
        }
        let actuals;
        try {
            actuals = collectActualBalances();
        } catch (error) {
            setStatus(actStatus, error.message, "error");
            return;
        }
        const number = Number(numberInput.value);
        if (!numberInput.value || !Number.isSafeInteger(number) || number < 1 || number >= Number.MAX_SAFE_INTEGER) {
            setStatus(actStatus, "Akt nömrəsinə müsbət tam ədəd yaz.", "error");
            numberInput.focus();
            return;
        }
        const reconcile = reconcileCheckbox.checked;
        actGenerating = true;
        actGenerateButton.disabled = true;
        setStatus(actStatus, "Akt hazırlanır…");
        try {
            if (!sequenceState) await loadNextActNumber();
            const expectedSequence = { ...sequenceState };
            const balances = balanceMap(`${dateValue}T${timeValue}`);
            const blob = await buildActDocument(number, dateValue, timeValue, actuals);
            await saveAct(number, expectedSequence, dateValue, timeValue, actuals, balances, reconcile);
            const dateLabel = dateValue.split("-").reverse().join("-");
            const fileName = `akt-${number}-yanacaq-yag-${dateLabel}.docx`;
            downloadActFile(blob, fileName);
            numberEdited = false;
            await refreshData();
            setStatus(actStatus, `Akt ${number} Word faylı kimi endirildi.`, "success");
        } catch (error) {
            await loadNextActNumber().catch(() => {});
            const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
            setStatus(actStatus, permissionDenied
                ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                : error.message || "Aktı hazırlamaq olmadı. Yenidən yoxla.", "error");
        } finally {
            actGenerating = false;
            actGenerateButton.disabled = false;
        }
    }

    function localDateTimeValue(date = new Date()) {
        return `${localDateValue(date)}T${localTimeValue(date)}`;
    }

    fillMaterialSelect();
    setCurrentMovementDate();
    updateOperationFields();

    openButton.addEventListener("click", () => { void openFuelOilSection(); });
    backButton.addEventListener("click", () => showView("home"));
    tabs.forEach(tab => tab.addEventListener("click", () => showPanel(tab.dataset.fuelOilTab)));
    operationInput.addEventListener("change", updateOperationFields);
    movementForm.addEventListener("submit", event => { void saveMovement(event); });
    actDateInput.addEventListener("change", renderActInputs);
    actTimeInput.addEventListener("change", renderActInputs);
    actGenerateButton.addEventListener("click", () => { void generateAct(); });
    draftButton.addEventListener("click", () => { void generateDraftAct(); });
})();
