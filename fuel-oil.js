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
        "ZWxzUEsFBgAAAAAOAA4AlAMAANM9AAAAAA=="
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
    const movementDialog = document.getElementById("fuel-oil-movement-dialog");
    const dialogTitle = document.getElementById("fuel-oil-dialog-title");
    const dialogBalance = document.getElementById("fuel-oil-dialog-balance");
    const dialogClose = document.getElementById("fuel-oil-dialog-close");
    const dialogChoices = Array.from(document.querySelectorAll("[data-fuel-oil-operation]"));
    const dialogChoiceGroup = dialogChoices[0].parentElement;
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
    const historyStatus = document.getElementById("fuel-oil-history-status");
    const historyMore = document.getElementById("fuel-oil-history-more");
    const actDateInput = document.getElementById("fuel-oil-act-date");
    const actTimeInput = document.getElementById("fuel-oil-act-time");
    const nextActNumber = document.getElementById("fuel-oil-next-act-number");
    const actItemsBody = document.getElementById("fuel-oil-act-items");
    const actStatus = document.getElementById("fuel-oil-act-status");
    const actGenerateButton = document.getElementById("fuel-oil-generate-act");
    const reconcileCheckbox = document.getElementById("fuel-oil-reconcile");
    const dashboardUsageMonth = document.getElementById("home-fuel-usage-month");
    const dashboardUsageChart = document.getElementById("home-fuel-usage-chart");
    const dashboardUsageStatus = document.getElementById("home-fuel-usage-status");

    const draftButton = document.createElement("button");
    draftButton.type = "button";
    draftButton.className = "secondary-button";
    draftButton.textContent = "Word qaralamasını endir";
    draftButton.title = "Ekrandakı rəqəmlərdən qaralama yaradır. Bazada saxlamır.";
    actGenerateButton.after(draftButton);

    let transactions = [];
    let movementSaving = false;
    let editingMovementId = null;
    let historyLimit = 24;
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

    function renderDashboardFuelUsage() {
        if (!dashboardUsageMonth || !dashboardUsageChart || !dashboardUsageStatus) return;
        const dieselIssues = transactions.filter(record => record.type === "issue" && record.itemId === "diesel" && /^\d{4}-\d{2}/.test(String(record.dateTime || "")));
        const monthKeys = [...new Set(dieselIssues.map(record => String(record.dateTime).slice(0, 7)))].sort().reverse();
        const currentMonth = localDateValue().slice(0, 7);
        if (!monthKeys.includes(currentMonth)) monthKeys.unshift(currentMonth);

        const selectedMonth = monthKeys.includes(dashboardUsageMonth.value)
            ? dashboardUsageMonth.value
            : (monthKeys.includes(currentMonth) ? currentMonth : monthKeys[0]);
        dashboardUsageMonth.replaceChildren();
        monthKeys.forEach(key => {
            const [year, month] = key.split("-").map(Number);
            const option = document.createElement("option");
            option.value = key;
            option.textContent = new Intl.DateTimeFormat("az-AZ", { month: "long", year: "numeric" }).format(new Date(year, month - 1, 1));
            dashboardUsageMonth.append(option);
        });
        dashboardUsageMonth.value = selectedMonth;

        const byEquipment = new Map();
        dieselIssues.filter(record => String(record.dateTime).startsWith(selectedMonth)).forEach(record => {
            const machine = String(record.machine || "Adsız texnika").trim() || "Adsız texnika";
            const plate = String(record.plate || "").trim();
            const key = `${machine.toLocaleLowerCase("az-AZ")}\u0000${plate.toLocaleLowerCase("az-AZ")}`;
            const item = byEquipment.get(key) || { machine, plate, liters: 0 };
            item.liters += numberValue(record.quantity);
            byEquipment.set(key, item);
        });
        const ranked = [...byEquipment.values()].sort((a, b) => b.liters - a.liters || a.machine.localeCompare(b.machine, "az" )).slice(0, 7);
        dashboardUsageChart.replaceChildren();

        if (!ranked.length) {
            dashboardUsageChart.classList.add("is-empty");
            dashboardUsageChart.style.gridTemplateColumns = "";
            const empty = document.createElement("span");
            empty.textContent = "Bu ay dizel verilişi qeydə alınmayıb";
            dashboardUsageChart.append(empty);
            dashboardUsageStatus.textContent = "Aylıq göstərici texnikaya verilən dizel qeydlərindən hesablanır.";
            return;
        }

        dashboardUsageChart.classList.remove("is-empty");
        dashboardUsageChart.style.gridTemplateColumns = `repeat(${ranked.length}, minmax(0, 1fr))`;
        const maximum = Math.max(...ranked.map(item => item.liters), 1);
        ranked.forEach((item, index) => {
            const column = document.createElement("div");
            column.className = `desktop-fuel-usage-column${index === 0 ? " is-top" : ""}`;
            column.title = `${item.machine}${item.plate ? ` · ${item.plate}` : ""}: ${formatQuantity(item.liters)} litr`;
            const value = document.createElement("strong");
            value.className = "desktop-fuel-usage-value";
            value.textContent = formatQuantity(item.liters);
            const barTrack = document.createElement("div");
            barTrack.className = "desktop-fuel-usage-bar-track";
            const bar = document.createElement("span");
            bar.className = "desktop-fuel-usage-bar";
            bar.style.height = `${Math.max(8, Math.round(item.liters / maximum * 100))}%`;
            bar.append(value);
            barTrack.append(bar);
            const label = document.createElement("span");
            label.className = "desktop-fuel-usage-machine";
            label.textContent = item.machine;
            const plate = document.createElement("small");
            plate.className = "desktop-fuel-usage-plate";
            plate.textContent = item.plate || "Texnika";
            column.append(barTrack, label, plate);
            dashboardUsageChart.append(column);
        });
        const total = ranked.reduce((sum, item) => sum + item.liters, 0);
        dashboardUsageStatus.textContent = `Reytinqdə ${ranked.length} texnika · birlikdə ${formatQuantity(total)} litr`;
    }

    async function loadDashboardFuelUsage() {
        if (!dashboardUsageChart) return;
        if (!currentAuthUser?.uid || !firebaseDb) {
            dashboardUsageStatus.textContent = "Göstəricini görmək üçün hesaba daxil olun.";
            return;
        }
        dashboardUsageStatus.textContent = "Yanacaq qeydləri yüklənir…";
        try {
            const snapshot = await transactionRef().get();
            transactions = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            renderDashboardFuelUsage();
        } catch (error) {
            dashboardUsageChart.replaceChildren();
            dashboardUsageChart.classList.add("is-empty");
            dashboardUsageStatus.textContent = error.code === "permission-denied"
                ? "Yanacaq hesabatına baxmaq üçün Firestore qaydalarını yayımla."
                : "Yanacaq qeydlərini yükləmək olmadı.";
        }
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

    function balanceMap(cutoff = localDateValue(new Date()) + "T23:59", excludedId = null) {
        const balances = Object.fromEntries(MATERIALS.map(item => [item.id, item.opening]));
        transactions.forEach(record => {
            if (excludedId && record.id === excludedId) return;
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
            const card = document.createElement("button");
            card.type = "button";
            card.className = "fuel-oil-stock-card";
            card.dataset.fuelOilItem = item.id;
            card.setAttribute("aria-haspopup", "dialog");
            card.setAttribute("aria-label", `${item.name}, qalıq ${formatQuantity(balances[item.id])} litr. Əməliyyat seç`);
            const name = document.createElement("span");
            name.textContent = `${item.type} · ${item.name}`;
            const quantity = document.createElement("strong");
            quantity.textContent = formatQuantity(balances[item.id]);
            const unit = document.createElement("small");
            unit.textContent = "litr";
            card.append(name, quantity, unit);
            card.addEventListener("click", () => openMovementDialog(item.id));
            stockList.append(card);
        });
        if (movementDialog.open) updateDialogBalance(balances);
    }

    function updateDialogBalance(balances = balanceMap()) {
        dialogBalance.textContent = `Mövcud qalıq · ${formatQuantity(balances[itemInput.value])} litr`;
    }

    function openMovementDialog(itemId) {
        const item = MATERIALS.find(entry => entry.id === itemId);
        if (!item || movementDialog.open) return;
        editingMovementId = null;
        dialogChoiceGroup.hidden = false;
        movementForm.reset();
        setCurrentMovementDate();
        itemInput.value = item.id;
        operationInput.value = "receipt";
        updateOperationFields();
        movementForm.hidden = true;
        dialogChoices.forEach(choice => choice.setAttribute("aria-pressed", "false"));
        dialogTitle.textContent = `${item.type} · ${item.name}`;
        updateDialogBalance();
        setStatus(movementStatus, "");
        movementDialog.showModal();
        dialogChoices[0].focus();
    }

    function openMovementEdit(record) {
        const item = MATERIALS.find(entry => entry.id === record.itemId);
        if (!item || !record.id || record.type !== "issue" || movementDialog.open) return;
        editingMovementId = record.id;
        dialogChoiceGroup.hidden = true;
        movementForm.reset();
        setCurrentMovementDate();
        itemInput.value = item.id;
        operationInput.value = "issue";
        const [date, time] = String(record.dateTime || "").split("T");
        dateInput.value = date || "";
        timeInput.value = time?.slice(0, 5) || "";
        quantityInput.value = String(numberValue(record.quantity));
        machineInput.value = record.machine || "";
        plateInput.value = record.plate || "";
        meterInput.value = record.meterReading == null ? "" : String(record.meterReading);
        noteInput.value = record.note || "";
        updateOperationFields();
        movementForm.hidden = false;
        dialogTitle.textContent = `Verilişi redaktə · ${item.name}`;
        updateDialogBalance();
        setStatus(movementStatus, "");
        setStatus(historyStatus, "");
        movementDialog.showModal();
        dateInput.focus();
    }

    function selectMovementOperation(type) {
        if (movementSaving || editingMovementId || !["issue", "receipt"].includes(type)) return;
        operationInput.value = type;
        dialogChoices.forEach(choice => choice.setAttribute("aria-pressed", String(choice.dataset.fuelOilOperation === type)));
        updateOperationFields();
        movementForm.hidden = false;
        setStatus(movementStatus, "");
        quantityInput.focus();
    }

    function setMovementBusy(busy) {
        movementSubmit.disabled = busy;
        dialogClose.disabled = busy;
        dialogChoices.forEach(choice => { choice.disabled = busy; });
    }

    function renderHistory() {
        historyBody.replaceChildren();
        const sorted = [...transactions].sort((a, b) => String(b.dateTime || "").localeCompare(String(a.dateTime || "")));
        const recent = sorted.slice(0, historyLimit);
        historyMore.hidden = sorted.length <= historyLimit;
        if (!recent.length) {
            const row = document.createElement("tr");
            const cell = document.createElement("td");
            cell.colSpan = 6;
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
            const actionCell = document.createElement("td");
            if (record.type === "issue" && record.id && item) {
                const editButton = document.createElement("button");
                editButton.type = "button";
                editButton.className = "fuel-oil-history-edit";
                editButton.dataset.fuelOilEdit = record.id;
                editButton.textContent = "Redaktə";
                editButton.setAttribute("aria-label", `${item.name}, ${formatDateTime(record.dateTime)} verilişini redaktə et`);
                editButton.addEventListener("click", () => openMovementEdit(record));
                actionCell.append(editButton);
            } else {
                actionCell.textContent = "—";
            }
            row.append(actionCell);
            historyBody.append(row);
        });
    }

    async function refreshData() {
        stockList.innerHTML = "<p class=\"fuel-oil-empty\">Qalıqlar yüklənir…</p>";
        historyBody.innerHTML = "<tr><td colspan=\"6\">Qeydlər yüklənir…</td></tr>";
        historyMore.hidden = true;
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
            renderDashboardFuelUsage();
            return true;
        } catch (error) {
            const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
            stockList.innerHTML = "<p class=\"fuel-oil-empty\">Məlumat yüklənmədi.</p>";
            historyBody.innerHTML = "<tr><td colspan=\"6\">Məlumatı yükləmək olmadı.</td></tr>";
            setStatus(movementStatus, permissionDenied
                ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                : error.message || "Məlumat yüklənmədi.", "error");
            return false;
        }
    }

    function updateOperationFields() {
        const isIssue = operationInput.value === "issue";
        document.querySelectorAll(".fuel-oil-issue-field").forEach(field => { field.hidden = !isIssue; });
        movementSubmit.innerHTML = editingMovementId ? "Dəyişiklikləri saxla <span aria-hidden=\"true\">→</span>" : isIssue ? "Verilişi yadda saxla <span aria-hidden=\"true\">→</span>" : "Qəbulu yadda saxla <span aria-hidden=\"true\">→</span>";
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
        historyLimit = 24;
        setStatus(historyStatus, "");
        movementForm.reset();
        setCurrentMovementDate();
        operationInput.value = "receipt";
        updateOperationFields();
        showPanel("movements");
        setStatus(movementStatus, "");
        showView("fuel-oil");
        await refreshData();
    }

    function availableForEditedIssue(itemId, dateTime, excludedId, now) {
        let balance = balanceMap(dateTime, excludedId)[itemId];
        let minimum = balance;
        const changes = new Map();
        transactions.forEach(record => {
            if (record.id === excludedId || record.itemId !== itemId || !record.dateTime || record.dateTime <= dateTime || record.dateTime > now) return;
            const quantity = numberValue(record.quantity);
            const delta = record.type === "issue" ? -quantity : ["receipt", "adjustment"].includes(record.type) ? quantity : 0;
            changes.set(record.dateTime, (changes.get(record.dateTime) || 0) + delta);
        });
        [...changes.entries()].sort(([a], [b]) => a.localeCompare(b)).forEach(([, delta]) => {
            balance += delta;
            minimum = Math.min(minimum, balance);
        });
        return minimum;
    }

    async function saveMovement(event) {
        event.preventDefault();
        if (movementSaving) return;
        if (!currentAuthUser) {
            showLoginPrompt();
            return;
        }
        const type = operationInput.value;
        const editingId = editingMovementId;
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
        const available = editingId ? availableForEditedIssue(item.id, dateTime, editingId, now) : balanceMap(now)[item.id];
        if (type === "issue" && quantity - available > 0.0001) {
            setStatus(movementStatus, editingId
                ? `Seçilmiş tarixdən sonrakı qalıq kifayət etmir. Verilə bilən miqdar: ${formatQuantity(Math.max(0, available))} litr.`
                : `Qalıq kifayət etmir. Mövcud qalıq: ${formatQuantity(available)} litr.`, "error");
            return;
        }
        movementSaving = true;
        setMovementBusy(true);
        setStatus(movementStatus, "Qeyd saxlanılır…");
        try {
            const details = {
                quantity,
                dateTime,
                machine: type === "issue" ? machine : "",
                plate: type === "issue" ? plate : "",
                meterReading: type === "issue" ? meterReading : null,
                note: noteInput.value.trim()
            };
            if (editingId) {
                await transactionRef().doc(editingId).update(details);
                const refreshed = await refreshData();
                if (refreshed) {
                    const index = [...transactions].sort((a, b) => String(b.dateTime || "").localeCompare(String(a.dateTime || ""))).findIndex(record => record.id === editingId);
                    if (index >= historyLimit) {
                        historyLimit = index + 1;
                        renderHistory();
                    }
                }
                movementDialog.close();
                setStatus(historyStatus, refreshed ? "Veriliş yeniləndi. Qalıq yenidən hesablandı." : "Dəyişiklik saxlanıldı. Siyahını yeniləmək olmadı.", refreshed ? "success" : "error");
                return;
            }
            const record = {
                type,
                itemId: item.id,
                itemName: item.name,
                itemType: item.type,
                unit: "litr",
                ...details,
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
            if (editingId) {
                setStatus(movementStatus, error.message || "Dəyişiklikləri saxlamaq olmadı. Yenidən cəhd et.", "error");
                return;
            }
            const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
            setStatus(movementStatus, permissionDenied
                ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                : error.message || "Qeydi saxlamaq olmadı. Yenidən yoxla.", "error");
        } finally {
            movementSaving = false;
            setMovementBusy(false);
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
        const requiredTokens = ["{{ACT_NUMBER}}", "{{ACT_DATE}}", "{{ACT_TIME}}", "{{ACT_YEAR}}"];
        try {
            const response = await fetch(TEMPLATE_PATH, { cache: "no-store" });
            if (response.ok) {
                const zip = await window.JSZip.loadAsync(await response.arrayBuffer());
                const documentFile = zip.file("word/document.xml");
                if (documentFile) {
                    const documentXml = await documentFile.async("string");
                    if (requiredTokens.every(token => documentXml.includes(token))) return zip;
                    console.warn("Xarici akt şablonunda dinamik sahələr çatışmır; daxili şablondan istifadə olunur.");
                }
            }
        } catch (error) {
            // The included template also works when the optional file is unavailable.
        }
        const binary = atob(DEFAULT_TEMPLATE_BASE64);
        const bytes = Uint8Array.from(binary, character => character.charCodeAt(0));
        const fallbackZip = await window.JSZip.loadAsync(bytes);
        const fallbackFile = fallbackZip.file("word/document.xml");
        const fallbackXml = fallbackFile ? await fallbackFile.async("string") : "";
        if (!requiredTokens.every(token => fallbackXml.includes(token))) {
            throw new Error("Daxili Word akt şablonunda tarix və akt nömrəsi sahələri yoxdur.");
        }
        return fallbackZip;
    }

    async function buildActDocument(number, dateValue, timeValue, actuals, isDraft = false) {
        const zip = await loadActTemplate();
        const xmlText = await zip.file("word/document.xml").async("string");
        const xml = new DOMParser().parseFromString(xmlText, "application/xml");
        if (xml.querySelector("parsererror")) throw new Error("Akt şablonunun Word quruluşunu oxumaq olmadı.");
        const paragraphs = Array.from(xml.getElementsByTagNameNS(W_NS, "p"));
        const formattedDate = dateForAct(dateValue);
        const formattedYear = formattedDate.slice(formattedDate.lastIndexOf(".") + 1);
        const replacements = [
            ["{{ACT_NUMBER}}", `${number}${isDraft ? " (QARALAMA)" : ""}`],
            ["{{ACT_DATE}}", formattedDate],
            ["{{ACT_TIME}}", timeValue],
            ["{{ACT_YEAR}}", formattedYear]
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
    dashboardUsageMonth?.addEventListener("change", renderDashboardFuelUsage);
    window.refreshFuelOilDashboardUsage = loadDashboardFuelUsage;

    openButton.addEventListener("click", () => { void openFuelOilSection(); });
    backButton.addEventListener("click", () => showView("home"));
    tabs.forEach(tab => tab.addEventListener("click", () => showPanel(tab.dataset.fuelOilTab)));
    operationInput.addEventListener("change", updateOperationFields);
    dialogChoices.forEach(choice => choice.addEventListener("click", () => selectMovementOperation(choice.dataset.fuelOilOperation)));
    dialogClose.addEventListener("click", () => { if (!movementSaving) movementDialog.close(); });
    movementDialog.addEventListener("cancel", event => { if (movementSaving) event.preventDefault(); });
    movementDialog.addEventListener("close", () => {
        const editButton = editingMovementId && Array.from(historyBody.querySelectorAll(".fuel-oil-history-edit")).find(button => button.dataset.fuelOilEdit === editingMovementId);
        const card = stockList.querySelector(`[data-fuel-oil-item="${itemInput.value}"]`);
        if (editButton) editButton.focus();
        else if (card) card.focus();
        editingMovementId = null;
        dialogChoiceGroup.hidden = false;
    });
    historyMore.addEventListener("click", () => { historyLimit += 24; renderHistory(); });
    movementForm.addEventListener("submit", event => { void saveMovement(event); });
    actDateInput.addEventListener("change", renderActInputs);
    actTimeInput.addEventListener("change", renderActInputs);
    actGenerateButton.addEventListener("click", () => { void generateAct(); });
    draftButton.addEventListener("click", () => { void generateDraftAct(); });
})();
