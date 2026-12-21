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

    let transactions = [];
    let movementSaving = false;
    let actGenerating = false;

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
            const lastNumber = sequenceSnapshot.exists ? Math.max(ACT_BASE_NUMBER, Number(sequenceSnapshot.data().lastNumber) || ACT_BASE_NUMBER) : ACT_BASE_NUMBER;
            nextActNumber.textContent = String(lastNumber + 1);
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
        const lastNumber = snapshot.exists ? Math.max(ACT_BASE_NUMBER, Number(snapshot.data().lastNumber) || ACT_BASE_NUMBER) : ACT_BASE_NUMBER;
        nextActNumber.textContent = String(lastNumber + 1);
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
            const quantity = numberValue(input.value);
            if (!Number.isFinite(quantity) || quantity < 0) throw new Error("Faktiki qalıq xanalarına sıfır və ya müsbət litr miqdarı yaz.");
            actuals[input.dataset.fuelOilActual] = quantity;
        }
        if (Object.keys(actuals).length !== MATERIALS.length) throw new Error("Aktdakı bütün qalıqları yoxla.");
        return actuals;
    }

    async function reserveActNumber() {
        const ref = sequenceRef();
        return firebaseDb.runTransaction(async transaction => {
            const snapshot = await transaction.get(ref);
            const previous = snapshot.exists ? Math.max(ACT_BASE_NUMBER, Number(snapshot.data().lastNumber) || ACT_BASE_NUMBER) : ACT_BASE_NUMBER;
            const next = previous + 1;
            transaction.set(ref, { lastNumber: next, updatedAt: firebase.firestore.FieldValue.serverTimestamp() }, { merge: true });
            return next;
        });
    }

    async function buildActDocument(number, dateValue, timeValue, actuals) {
        if (!window.JSZip) throw new Error("Akt şablonunu açmaq olmadı. Tətbiqin bütün fayllarını yerləşdir.");
        const response = await fetch(TEMPLATE_PATH, { cache: "no-store" });
        if (!response.ok) throw new Error("Akt şablonu yüklənmədi. Tətbiqin şablon faylını yoxla.");
        const zip = await window.JSZip.loadAsync(await response.arrayBuffer());
        const xmlText = await zip.file("word/document.xml").async("string");
        const xml = new DOMParser().parseFromString(xmlText, "application/xml");
        if (xml.querySelector("parsererror")) throw new Error("Akt şablonunun Word quruluşunu oxumaq olmadı.");
        const paragraphs = Array.from(xml.getElementsByTagNameNS(W_NS, "p"));
        const title = paragraphs.find(paragraph => Array.from(paragraph.getElementsByTagNameNS(W_NS, "t")).map(node => node.textContent || "").join("").trim() === "AKT 11");
        if (!title || !replaceTextAcrossRuns(title, "AKT 11", `AKT ${number}`)) throw new Error("Akt nömrəsi şablonda tapılmadı.");
        const metaParagraph = paragraphs.find(paragraph => Array.from(paragraph.getElementsByTagNameNS(W_NS, "t")).map(node => node.textContent || "").join("").includes("Tarix:") && Array.from(paragraph.getElementsByTagNameNS(W_NS, "t")).map(node => node.textContent || "").join("").includes("Biz, aşağıda imza edənlər"));
        if (!metaParagraph) throw new Error("Aktın tarix və saat hissəsi şablonda tapılmadı.");
        const actDate = dateForAct(dateValue);
        const year = Number(dateValue.slice(0, 4));
        const yearText = actDate.slice(actDate.indexOf("-") + 1);
        const approval = paragraphs[0];
        if (approval) replaceTextAcrossRuns(approval, "2026-cı il", `${year}-${yearText}`);
        replaceTextAcrossRuns(metaParagraph, "16.12.2026-cı il", actDate, true);
        replaceTextAcrossRuns(metaParagraph, "17:00", timeValue, true);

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
        actGenerating = true;
        actGenerateButton.disabled = true;
        setStatus(actStatus, "Akt hazırlanır…");
        try {
            const balances = balanceMap(`${dateValue}T${timeValue}`);
            const number = await reserveActNumber();
            const blob = await buildActDocument(number, dateValue, timeValue, actuals);
            const dateLabel = dateValue.split("-").reverse().join("-");
            const fileName = `akt-${number}-yanacaq-yag-${dateLabel}.docx`;
            const url = URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = fileName;
            document.body.append(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1200);
            try {
                const batch = firebaseDb.batch();
                const actDocument = actRef().doc();
                batch.set(actDocument, {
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
                    reconciled: reconcileCheckbox.checked,
                    createdBy: currentAuthUser.uid,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
                if (reconcileCheckbox.checked) {
                    MATERIALS.forEach(item => {
                        const difference = Number((actuals[item.id] - balances[item.id]).toFixed(3));
                        if (Math.abs(difference) <= 0.0001) return;
                        batch.set(transactionRef().doc(), {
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
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    });
                }
                await batch.commit();
            } catch (error) {
                const permissionDenied = error.code === "permission-denied" || /permission|insufficient permissions/i.test(String(error.message || ""));
                setStatus(actStatus, permissionDenied
                    ? "Firestore icazəsi yoxdur. Firebase Console-da firestore.rules qaydalarını yayımla və hesabın təsdiqləndiyini yoxla."
                    : `Akt ${number} endirildi, amma akt və qalıq düzəlişləri hesabda saxlanmadı.`, "error");
                return;
            }
            const sequenceSnapshot = await sequenceRef().get();
            nextActNumber.textContent = String((Number(sequenceSnapshot.data()?.lastNumber) || number) + 1);
            await refreshData();
            setStatus(actStatus, `Akt ${number} Word faylı kimi endirildi.`, "success");
        } catch (error) {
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
})();
