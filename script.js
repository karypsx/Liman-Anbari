// Buraya Google Sheets-də "Anbar Qalığı" vərəqinin CSV linkini yerləşdir.
const googleSheetsCSVLink = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSAhFgg-Ct0Vvq3wty9ybPtUc7qVzgIXR-Fm8Nxi0fy2bOuIZyVI_Nd4j4r_n_r19tGc4xn0m-vD9NT/pub?gid=1441912411&single=true&output=csv";
// Yalnız yayımlanmış Paylanma Jurnalı vərəqinin oxu linkidir.
const distributionPublicCsvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSAhFgg-Ct0Vvq3wty9ybPtUc7qVzgIXR-Fm8Nxi0fy2bOuIZyVI_Nd4j4r_n_r19tGc4xn0m-vD9NT/pub?gid=1178170056&single=true&output=csv";
// Yalnız yayımlanmış Mal Girişi vərəqinin oxu linkidir.
const purchasePublicCsvUrl = "https://docs.google.com/spreadsheets/d/e/2PACX-1vSAhFgg-Ct0Vvq3wty9ybPtUc7qVzgIXR-Fm8Nxi0fy2bOuIZyVI_Nd4j4r_n_r19tGc4xn0m-vD9NT/pub?gid=657890178&single=true&output=csv";
const LIMAN_ADMIN_UID = "WvDIKF4R5SNNEGBpMy6oZdcA1Ub2";

let anbarData = [];
let issueStockRecords = [];
let selectedIssueStockItem = null;
let issueReturnView = "home";
let issueGoodsSaving = false;
let issueGoodsApiReady = false;
let distributionRecords = [];
let barcodeTopGoodsRecords = [];
let barcodeTopGoodsLoading = false;
let barcodeTopGoodsRefreshQueued = false;

let meterRecords = [];
let meterMonthRecords = [];
let meterTariffs = { electricity: null, gas: null, water: null };
let meterActiveFilter = "all";
let meterLoading = false;
let meterEditingId = "";
const meterSavingIds = new Set();
let monthlyPurchaseRecords = [];
let monthlyPurchaseReady = false;
let monthlyPurchaseReloadQueued = false;
let monthlyBarcodePurchasesReady = false;
let distributionColumnIndexes = {};
let distributionLoading = false;
let distributionRefreshQueued = false;
let dashboardDayKey = "";
let areaMeasurementRecords = [];
let areaMeasurementsLoading = true;
let areaMeasurementsCloudLoaded = false;
let scanner = null;
let scannerRunning = false;
let scanHandled = false;
let barcodeScanner = null;
let barcodeScannerRunning = false;
let barcodeScanHandled = false;
let barcodeApiReady = false;
let barcodeCurrentProduct = null;
let barcodeIssueProduct = null;
let barcodeIssueCart = [];
let barcodeIssueCartRequestId = "";
let barcodeIssuePendingRecord = null;
let barcodeIssueSubmissionPending = false;
let barcodeIssueBatchMode = false;
let barcodeReceiptSaving = false;
const areaMeasurementStorageKey = "liman-area-measurements-v1";
const areaCloudMigrationKey = `${areaMeasurementStorageKey}-cloud-migrated-v1`;
const areaCloudPendingKey = `${areaMeasurementStorageKey}-cloud-pending-v1`;
const areaMeasurementsApiUrl = window.APP_CONFIG?.areaMeasurementsApiUrl || "";
let areaCloudQueue = Promise.resolve();
const marayWaterStorageKey = "liman-maray-water-records-v1";
const marayWaterPendingKey = "liman-maray-water-pending-v1";
const marayWaterApiUrl = window.APP_CONFIG?.marayWaterApiUrl || "";
let marayWaterRecords = [];
const reminderStorageKey = "liman-reminders-v1";
let reminders = [];
let firebaseAuth = null;
let firebaseDb = null;
let firebaseMessaging = null;
let supabaseClient = null;
const SUPABASE_CHAT_BUCKET = "liman-chat-files";
let currentAuthUser = null;
let messageAuthPending = false;
let reminderSubscription = null;
let pushTokenRegistered = false;
let pushTokenSyncing = false;
let pushTokenError = "";
let authStateVersion = 0;
let accountRegistrationInProgress = false;
let accountDialogMode = "login";
let currentProfileAvatar = "box";
const profileAvatars = Object.freeze({
    box: { label: "Girl1", src: "avatar/avatar1.jpg", fallback: "A" },
    ship: { label: "Girl2", src: "avatar/avatar2.jpg", fallback: "G" },
    anchor: { label: "Boy1", src: "avatar/avatar3.jpg", fallback: "L" },
    vest: { label: "Boy2", src: "avatar/avatar4.png", fallback: "İ" },
    crane: { label: "Gemi", src: "avatar/avatar5.png", fallback: "S" },
    clipboard: { label: "Gemi-sukani", src: "avatar/avatar6.png", fallback: "Q" }
});

const homeView = document.getElementById("home-view");
const scanView = document.getElementById("scan-view");
const barcodeView = document.getElementById("barcode-view");
const resultView = document.getElementById("result-view");
const distributionView = document.getElementById("distribution-view");
const issueGoodsView = document.getElementById("issue-goods-view");
const areaMeasurementView = document.getElementById("area-measurement-view");
const metersView = document.getElementById("meters-view");
const marayWaterView = document.getElementById("maray-water-view");
const areaCountView = document.getElementById("area-count-view");
const warehousePlanView = document.getElementById("warehouse-plan-view");
const monthlyReportView = document.getElementById("monthly-report-view");
const distributionMonthlyReportView = document.getElementById("distribution-monthly-report-view");
const todayBalanceReportView = document.getElementById("today-balance-report-view");
const fuelOilView = document.getElementById("fuel-oil-view");
const aboutView = document.getElementById("about-view");
const remindersView = document.getElementById("reminders-view");
const approvalView = document.getElementById("approval-view");
const accountView = document.getElementById("account-view");
const englishPracticeView = document.getElementById("english-practice-view");
const warehousePlanTitle = document.getElementById("warehouse-plan-title");
const warehousePlanDimensions = document.getElementById("warehouse-plan-dimensions");
const warehousePlanPickerToggle = document.getElementById("warehouse-plan-picker-toggle");
const warehousePlanPickerLabel = document.getElementById("warehouse-plan-picker-label");
const warehousePlanPickerOptions = document.getElementById("warehouse-plan-picker-options");
const warehousePlanStage = document.getElementById("warehouse-plan-stage");
const warehousePlanPalletsElement = document.getElementById("warehouse-plan-pallets");
const warehousePlanLabelsElement = document.getElementById("warehouse-plan-labels");
const warehousePlanStatus = document.getElementById("warehouse-plan-status");
const warehousePlanAddButton = document.getElementById("warehouse-plan-add");
const warehousePlanTextAddButton = document.getElementById("warehouse-plan-text-add");
const warehousePlanTextSmallerButton = document.getElementById("warehouse-plan-text-smaller");
const warehousePlanTextLargerButton = document.getElementById("warehouse-plan-text-larger");
const warehousePlanDeleteModeButton = document.getElementById("warehouse-plan-delete-mode");
const warehousePlanInfoButton = document.getElementById("warehouse-plan-info-button");
const warehousePlanColorOptions = document.getElementById("warehouse-plan-color-options");
const warehousePlanPlacementHint = document.getElementById("warehouse-plan-placement-hint");
const warehousePlanHomeButton = document.getElementById("warehouse-plan-home");
const warehousePlanStructure = document.getElementById("warehouse-plan-structure");
const warehousePlanInfoDialog = document.getElementById("warehouse-plan-info-dialog");
const warehousePlanInfoTitle = document.getElementById("warehouse-plan-info-title");
const warehousePlanInfoClose = document.getElementById("warehouse-plan-info-close");
const warehousePlanInfoCancel = document.getElementById("warehouse-plan-info-cancel");
const warehousePlanInfoSave = document.getElementById("warehouse-plan-info-save");
const warehousePlanInfoSummary = document.getElementById("warehouse-plan-info-summary");
const warehousePlanInfoEditor = document.getElementById("warehouse-plan-info-editor");
const warehousePlanCompanyEditor = document.getElementById("warehouse-plan-company-editor");
const warehousePlanCompanyAdd = document.getElementById("warehouse-plan-company-add");
const warehousePlanInfoEditorStatus = document.getElementById("warehouse-plan-info-editor-status");
const warehousePlanTotalArea = document.getElementById("warehouse-plan-total-area");
const warehousePlanUsedArea = document.getElementById("warehouse-plan-used-area");
const warehousePlanFreeArea = document.getElementById("warehouse-plan-free-area");
const warehousePlanInfoPalletCount = document.getElementById("warehouse-plan-info-pallet-count");
const warehousePlanTextDialog = document.getElementById("warehouse-plan-text-dialog");
const warehousePlanTextForm = document.getElementById("warehouse-plan-text-form");
const warehousePlanTextInput = document.getElementById("warehouse-plan-text-input");
const warehousePlanTextClose = document.getElementById("warehouse-plan-text-close");
const warehousePlanTextCancel = document.getElementById("warehouse-plan-text-cancel");
const warehouseDefinitions = [
    { number: 1, width: 42, height: 30 }, { number: 2, width: 42, height: 30 },
    { number: 3, width: 42, height: 30 }, { number: 4, width: 42, height: 30 },
    { number: 5, width: 42, height: 30 }, { number: 6, width: 42, height: 30 },
    { number: 7, width: 42, height: 30 }, { number: 8, width: 42, height: 30 },
    { number: 9, width: 36, height: 30 }, { number: 10, width: 42, height: 30 },
    { number: 11, width: 12, height: 24 }, { number: 12, width: 36, height: 24 },
    { number: 13, width: 42, height: 30 }
];
const warehousePlanPalette = [
    { id: "sky", label: "Açıq göy", color: "#72c9e8" },
    { id: "navy", label: "Tünd göy", color: "#315f9d" },
    { id: "yellow", label: "Sarı", color: "#edc94f" },
    { id: "orange", label: "Narıncı", color: "#bb8a4f" },
    { id: "black", label: "Qara", color: "#34383f" },
    { id: "mint", label: "Nanə yaşılı", color: "#60b984" }
];
let selectedWarehouseNumber = 1;
let warehousePlanPallets = [];
let warehousePlanLabels = [];
let warehousePlanSelectedLabelId = "";
let warehousePlanSelectedId = "";
let warehousePlanAdding = false;
let warehousePlanAddingLabel = false;
let warehousePlanPendingLabelText = "";
let warehousePlanDeleting = false;
let warehousePlanCurrentColor = "";
let warehousePlanSuppressClick = false;
let warehousePlanInfoEditing = false;
let warehousePlanInfo = { companies: [] };
let warehousePlanInfoDraft = null;
let warehousePlanSubscription = null;
let warehousePlanLoadVersion = 0;
let warehousePlanDrag = null;
let warehousePlanLabelDrag = null;
const warehousePlanClamp = (value, min, max) => Math.min(max, Math.max(min, value));

function warehouseDefinition(number = selectedWarehouseNumber) {
    return warehouseDefinitions.find(item => item.number === number) || warehouseDefinitions[0];
}

function warehousePlanDocumentRef(number = selectedWarehouseNumber) {
    return firebaseDb.collection("warehousePlans").doc(String(number).padStart(2, "0"));
}

function warehousePlanColor(colorId) {
    return warehousePlanPalette.find(color => color.id === colorId) || warehousePlanPalette[3];
}

function normalizeWarehousePallets(value, number = selectedWarehouseNumber) {
    if (!Array.isArray(value)) return null;
    const warehouse = warehouseDefinition(number);
    const maxX = 100 - (1 / warehouse.width) * 100;
    const maxY = 100 - (1 / warehouse.height) * 100;
    return value.filter(item => item && typeof item.id === "string").map(item => ({
        id: item.id.slice(0, 80),
        color: warehousePlanColor(item.color).id,
        x: warehousePlanClamp(Number(item.x) || 0, 0, maxX),
        y: warehousePlanClamp(Number(item.y) || 0, 0, maxY)
    }));
}

function normalizeWarehousePlanLabels(value) {
    if (!Array.isArray(value)) return [];
    return value.filter(item => item && typeof item.id === "string" && typeof item.text === "string")
        .slice(0, 500)
        .map(item => ({
            id: item.id.slice(0, 80),
            text: item.text.trim().slice(0, 100),
            fontSize: warehousePlanClamp(Number(item.fontSize) || 16, 9, 40),
            x: warehousePlanClamp(Number(item.x) || 0, 0, 100),
            y: warehousePlanClamp(Number(item.y) || 0, 0, 100)
        }))
        .filter(item => item.text);
}

function warehousePlanLabelTransform(x, y) {
    const translateX = x < 14 ? "0" : x > 86 ? "-100%" : "-50%";
    const translateY = y < 12 ? "0" : y > 88 ? "-100%" : "-50%";
    return `translate(${translateX},${translateY})`;
}

function newWarehousePlanRecordId(prefix = "record") {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeWarehousePlanInfo(data = {}, legacyPallets = []) {
    const normalizeCompany = (company, index) => ({
        id: String(company?.id || `company-${index + 1}`).slice(0, 100),
        name: String(company?.name || "").trim().slice(0, 100),
        stackingDate: /^\d{4}-\d{2}-\d{2}$/.test(String(company?.stackingDate || company?.leaseStart || "")) ? String(company.stackingDate || company.leaseStart) : "",
        leaseEnd: /^\d{4}-\d{2}-\d{2}$/.test(String(company?.leaseEnd || "")) ? String(company.leaseEnd) : "",
        goods: (Array.isArray(company?.goods) ? company.goods : []).slice(0, 100).map((good, goodIndex) => ({
            id: String(good?.id || `good-${index + 1}-${goodIndex + 1}`).slice(0, 100),
            name: String(good?.name || "").trim().slice(0, 100),
            areaSqm: Number.isFinite(Number(good?.areaSqm)) && Number(good.areaSqm) > 0 ? Math.round(Number(good.areaSqm) * 100) / 100 : 0
        })).filter(good => good.name || good.areaSqm > 0)
    });
    if (Array.isArray(data.companies)) {
        return { companies: data.companies.slice(0, 3).map(normalizeCompany).filter(company => company.name || company.goods.length) };
    }

    // Köhnə anbar məlumatlarını bir şirkət və mal qeydləri kimi saxlayaraq yeniləyir.
    const groupedGoods = new Map();
    (Array.isArray(legacyPallets) ? legacyPallets : []).forEach((pallet, index) => {
        const name = String(pallet?.name || "").trim();
        const areaSqm = Number(pallet?.areaSqm) || 0;
        if (!name && areaSqm <= 0) return;
        const key = name || `Köhnə qeyd ${index + 1}`;
        const good = groupedGoods.get(key) || { id: `legacy-${index + 1}`, name: key, areaSqm: 0 };
        good.areaSqm = Math.round((good.areaSqm + areaSqm) * 100) / 100;
        groupedGoods.set(key, good);
    });
    const oldArea = Number(data.usedAreaSqm) || 0;
    if (!groupedGoods.size && oldArea > 0) groupedGoods.set("Mallar", { id: "legacy-area", name: "Mallar", areaSqm: Math.round(oldArea * 100) / 100 });
    const oldCompany = String(data.tenantCompany || "").trim();
    if (!oldCompany && !groupedGoods.size && !data.leaseStart && !data.stackingDate && !data.leaseEnd) return { companies: [] };
    return {
        companies: [normalizeCompany({
            id: "company-1",
            name: oldCompany,
            stackingDate: data.stackingDate || data.leaseStart || "",
            leaseEnd: data.leaseEnd || "",
            goods: Array.from(groupedGoods.values())
        }, 0)]
    };
}

function warehousePlanCompaniesArea(companies) {
    return (Array.isArray(companies) ? companies : []).reduce((sum, company) =>
        sum + (Array.isArray(company.goods) ? company.goods.reduce((goodsSum, good) => goodsSum + (Number(good.areaSqm) || 0), 0) : 0), 0);
}

function closeWarehousePicker() {
    warehousePlanPickerOptions.hidden = true;
    warehousePlanPickerToggle.setAttribute("aria-expanded", "false");
}

function buildWarehouseStructureMarkup(warehouse) {
    const scale = 25;
    const marginX = 50;
    const top = 100;
    const floorWidth = warehouse.width * scale;
    const floorHeight = warehouse.height * scale;
    const right = marginX + floorWidth;
    const bottom = top + floorHeight;
    const viewWidth = floorWidth + marginX * 2;
    const viewHeight = floorHeight + 230;
    const doorWidth = 6 * scale;
    const doorLeft = marginX + (floorWidth - doorWidth) / 2;
    const doorRight = doorLeft + doorWidth;
    const dimensionX = right + 25;
    const dimensionY = bottom + 90;
    const rows = warehouse.height === 30 ? [0, 12, 18, 30] : [0, 6, 18, 24];
    const columns = Array.from({ length: Math.floor(warehouse.width / 6) + 1 }, (_, index) => index * 6);
    const rowPositions = rows.map(meters => top + meters * scale);
    const columnShapes = rows.flatMap((meters, rowIndex) => columns.map(column => {
        const centerX = marginX + column * scale;
        const centerY = top + meters * scale;
        const width = column === 0 || column === warehouse.width ? 14 : 30;
        const height = rowIndex === 0 || rowIndex === rows.length - 1 ? 12 : 20;
        return `<rect x="${centerX - width / 2}" y="${centerY - height / 2}" width="${width}" height="${height}"></rect>`;
    })).join("");
    const rightDimensions = rows.slice(0, -1).map((meters, index) => {
        const y1 = rowPositions[index];
        const y2 = rowPositions[index + 1];
        const centerY = (y1 + y2) / 2;
        const distance = rows[index + 1] - meters;
        return {
            path: `<path d="M${dimensionX} ${y1}V${y2} M${right + 5} ${y1}H${dimensionX + 5} M${right + 5} ${y2}H${dimensionX + 5}"></path>`,
            label: `<text x="${viewWidth - 8}" y="${centerY}" font-size="16" transform="rotate(90 ${viewWidth - 8} ${centerY})">${distance} m</text>`
        };
    });
    const bottomSegments = columns.slice(0, -1).map((column, index) => {
        const x1 = marginX + column * scale;
        const x2 = marginX + columns[index + 1] * scale;
        const centerX = (x1 + x2) / 2;
        return {
            path: `<path d="M${x1} ${dimensionY}H${x2} M${x1} ${bottom}V${dimensionY} M${x2} ${bottom}V${dimensionY}"></path>`,
            label: `<text x="${centerX}" y="${dimensionY + 22}" font-size="15">6 m</text>`
        };
    });
    const middleDoorRow = rowPositions.slice(1, -1);
    const gridId = `warehouse-grid-${warehouse.number}`;

    return `<defs>
            <pattern id="${gridId}-minor" width="${scale}" height="${scale}" patternUnits="userSpaceOnUse"><path d="M${scale} 0H0V${scale}" fill="none" stroke="#d7d7d7" stroke-width="1"></path></pattern>
            <pattern id="${gridId}-major" width="${6 * scale}" height="${6 * scale}" patternUnits="userSpaceOnUse"><rect width="${6 * scale}" height="${6 * scale}" fill="url(#${gridId}-minor)"></rect><path d="M${6 * scale} 0H0V${6 * scale}" fill="none" stroke="#aeb4b0" stroke-width="2"></path></pattern>
        </defs>
        <rect x="${marginX}" y="${top}" width="${floorWidth}" height="${floorHeight}" fill="url(#${gridId}-major)"></rect>
        <path d="M${marginX} ${top}H${right} M${marginX} ${top}V${bottom} M${right} ${top}V${bottom} M${marginX} ${bottom}H${doorLeft} M${doorRight} ${bottom}H${right}" fill="none" stroke="#1d211f" stroke-width="4"></path>
        <path d="${middleDoorRow.map(y => `M${marginX} ${y}H${right}`).join(" ")}" fill="none" stroke="#adb4af" stroke-width="1.5" stroke-dasharray="5 5"></path>
        <g fill="#666" stroke="#171717" stroke-width="2">${columnShapes}</g>
        <g fill="none" stroke="#222" stroke-width="2" stroke-dasharray="8 5">
            <path d="M${marginX} 61H${right} M${marginX} 61V${top - 9} M${right} 61V${top - 9}"></path>
            <path d="M24 ${top}V${bottom} M24 ${top}H44 M24 ${bottom}H44"></path>
            ${rightDimensions.map(item => item.path).join("")}
            ${bottomSegments.map(item => item.path).join("")}
            <path d="M${doorLeft} ${bottom + 70}H${doorRight} M${doorLeft} ${bottom + 62}V${bottom + 78} M${doorRight} ${bottom + 62}V${bottom + 78}"></path>
        </g>
        <g fill="#171717" font-family="Arial,sans-serif" font-weight="700" text-anchor="middle">
            <text x="${marginX + floorWidth / 2}" y="48" font-size="25">${warehouse.width} m</text>
            <text x="13" y="${top + floorHeight / 2}" font-size="23" transform="rotate(-90 13 ${top + floorHeight / 2})">${warehouse.height} m</text>
            ${rightDimensions.map(item => item.label).join("")}
            ${bottomSegments.map(item => item.label).join("")}
        </g>
        <rect x="${doorLeft}" y="${bottom}" width="${doorWidth}" height="68" fill="#d7d7d7" stroke="#161616" stroke-width="3"></rect>
        <text x="${doorLeft + doorWidth / 2}" y="${bottom + 41}" fill="#151515" font-family="Arial,sans-serif" font-size="19" font-weight="700" text-anchor="middle">Giriş</text>`;
}

function formatWarehouseArea(value) {
    return `${Number(value || 0).toLocaleString("az-AZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} m²`;
}

function renderWarehousePlanInfoMetrics() {
    const warehouse = warehouseDefinition();
    const totalArea = warehouse.width * warehouse.height;
    const info = warehousePlanInfoEditing && warehousePlanInfoDraft ? warehousePlanInfoDraft : warehousePlanInfo;
    const usedArea = warehousePlanCompaniesArea(info.companies);
    const freeArea = Math.max(0, totalArea - usedArea);
    warehousePlanTotalArea.textContent = formatWarehouseArea(totalArea);
    warehousePlanUsedArea.textContent = formatWarehouseArea(usedArea);
    warehousePlanFreeArea.textContent = formatWarehouseArea(freeArea);
    warehousePlanInfoPalletCount.textContent = String(warehousePlanPallets.length);
}

function renderWarehousePlanInfo() {
    const warehouse = warehouseDefinition();
    const info = warehousePlanInfoEditing && warehousePlanInfoDraft ? warehousePlanInfoDraft : warehousePlanInfo;
    renderWarehousePlanInfoMetrics();
    warehousePlanInfoTitle.textContent = `Anbar ${String(warehouse.number).padStart(2, "0")} · məlumat`;

    warehousePlanInfoSummary.hidden = warehousePlanInfoEditing;
    warehousePlanInfoEditor.hidden = !warehousePlanInfoEditing;
    warehousePlanInfoCancel.textContent = warehousePlanInfoEditing ? "Ləğv et" : "Bağla";
    warehousePlanInfoSave.textContent = warehousePlanInfoEditing ? "Yadda saxla" : "Redaktə et";
    warehousePlanCompanyAdd.disabled = info.companies.length >= 3;
    warehousePlanInfoEditorStatus.textContent = "";
    if (warehousePlanInfoEditing) renderWarehousePlanCompanyEditor();

    warehousePlanInfoSummary.replaceChildren();
    if (!info.companies.length) {
        const empty = document.createElement("p");
        empty.className = "warehouse-plan-company-empty";
        empty.textContent = "Şirkət və mal məlumatı əlavə edilməyib. Daxil etmək üçün “Redaktə et” düyməsinə basın.";
        warehousePlanInfoSummary.append(empty);
        return;
    }
    info.companies.forEach((company, index) => {
        const card = document.createElement("section");
        card.className = "warehouse-plan-company-summary";
        const heading = document.createElement("div");
        heading.className = "warehouse-plan-company-summary-heading";
        const name = document.createElement("strong");
        name.textContent = company.name || `Şirkət ${index + 1}`;
        const companyArea = document.createElement("span");
        companyArea.textContent = formatWarehouseArea(company.goods.reduce((sum, good) => sum + (Number(good.areaSqm) || 0), 0));
        heading.append(name, companyArea);
        card.append(heading);

        const dates = document.createElement("p");
        const dateParts = [];
        if (company.stackingDate) dateParts.push(`Yığılma: ${formatWarehousePlanDate(company.stackingDate)}`);
        if (company.leaseEnd) dateParts.push(`İcarə bitir: ${formatWarehousePlanDate(company.leaseEnd)}`);
        dates.textContent = dateParts.join(" · ") || "Tarix qeyd edilməyib";
        dates.className = "warehouse-plan-company-dates";
        card.append(dates);

        const goodsList = document.createElement("div");
        goodsList.className = "warehouse-plan-company-goods";
        if (!company.goods.length) {
            const noGoods = document.createElement("span");
            noGoods.className = "warehouse-plan-company-no-goods";
            noGoods.textContent = "Mal qeydi yoxdur";
            goodsList.append(noGoods);
        }
        company.goods.forEach(good => {
            const row = document.createElement("div");
            row.className = "warehouse-plan-company-good";
            const goodName = document.createElement("span");
            goodName.textContent = good.name;
            const goodArea = document.createElement("strong");
            goodArea.textContent = formatWarehouseArea(good.areaSqm);
            row.append(goodName, goodArea);
            goodsList.append(row);
        });
        card.append(goodsList);
        warehousePlanInfoSummary.append(card);
    });
}

function formatWarehousePlanDate(value) {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat("az-AZ", { day: "2-digit", month: "2-digit", year: "numeric" }).format(date);
}

function appendWarehousePlanEditorField(container, labelText, type, value, companyId, fieldName, options = {}) {
    const label = document.createElement("label");
    label.className = "warehouse-plan-editor-field";
    const caption = document.createElement("span");
    caption.textContent = labelText;
    const input = document.createElement("input");
    input.type = type;
    input.value = value || "";
    input.maxLength = options.maxLength || 100;
    input.autocomplete = "off";
    input.dataset.companyId = companyId;
    input.dataset.companyField = fieldName;
    if (options.placeholder) input.placeholder = options.placeholder;
    if (type === "number") {
        input.min = "0.01";
        input.step = "0.01";
        input.inputMode = "decimal";
    }
    label.append(caption, input);
    container.append(label);
}

function renderWarehousePlanCompanyEditor() {
    warehousePlanCompanyEditor.replaceChildren();
    (warehousePlanInfoDraft?.companies || []).forEach((company, index) => {
        const card = document.createElement("section");
        card.className = "warehouse-plan-company-edit-card";
        const heading = document.createElement("div");
        heading.className = "warehouse-plan-company-edit-heading";
        const title = document.createElement("strong");
        title.textContent = `ŞİRKƏT ${index + 1}`;
        const removeCompany = document.createElement("button");
        removeCompany.type = "button";
        removeCompany.className = "warehouse-plan-remove-row";
        removeCompany.dataset.removeCompany = company.id;
        removeCompany.textContent = "Şirkəti sil";
        heading.append(title, removeCompany);
        card.append(heading);

        const fields = document.createElement("div");
        fields.className = "warehouse-plan-company-edit-fields";
        appendWarehousePlanEditorField(fields, "Şirkətin adı", "text", company.name, company.id, "name", { placeholder: "Şirkətin adı" });
        appendWarehousePlanEditorField(fields, "Yığılma tarixi", "date", company.stackingDate, company.id, "stackingDate");
        appendWarehousePlanEditorField(fields, "İcarənin bitmə tarixi", "date", company.leaseEnd, company.id, "leaseEnd");
        card.append(fields);

        const goodsHeading = document.createElement("div");
        goodsHeading.className = "warehouse-plan-company-goods-heading";
        const goodsTitle = document.createElement("strong");
        goodsTitle.textContent = "Malları və tutduğu sahəni yazın";
        goodsHeading.append(goodsTitle);
        card.append(goodsHeading);
        const goodsEditor = document.createElement("div");
        goodsEditor.className = "warehouse-plan-goods-editor";
        company.goods.forEach(good => {
            const row = document.createElement("div");
            row.className = "warehouse-plan-good-edit-row";
            const nameInput = document.createElement("input");
            nameInput.type = "text";
            nameInput.maxLength = 100;
            nameInput.autocomplete = "off";
            nameInput.placeholder = "Malın adı";
            nameInput.value = good.name;
            nameInput.dataset.companyId = company.id;
            nameInput.dataset.goodId = good.id;
            nameInput.dataset.goodField = "name";
            const areaInput = document.createElement("input");
            areaInput.type = "number";
            areaInput.min = "0.01";
            areaInput.step = "0.01";
            areaInput.inputMode = "decimal";
            areaInput.placeholder = "m²";
            areaInput.value = good.areaSqm || "";
            areaInput.dataset.companyId = company.id;
            areaInput.dataset.goodId = good.id;
            areaInput.dataset.goodField = "areaSqm";
            const removeGood = document.createElement("button");
            removeGood.type = "button";
            removeGood.className = "warehouse-plan-remove-row warehouse-plan-remove-good";
            removeGood.dataset.removeGood = good.id;
            removeGood.dataset.companyId = company.id;
            removeGood.setAttribute("aria-label", "Mal qeydini sil");
            removeGood.textContent = "×";
            row.append(nameInput, areaInput, removeGood);
            goodsEditor.append(row);
        });
        const addGood = document.createElement("button");
        addGood.type = "button";
        addGood.className = "warehouse-plan-good-add";
        addGood.dataset.addGood = company.id;
        addGood.textContent = "＋ Mal əlavə et";
        goodsEditor.append(addGood);
        card.append(goodsEditor);
        warehousePlanCompanyEditor.append(card);
    });
}

function renderWarehousePlanColorOptions() {
    warehousePlanColorOptions.replaceChildren();
    warehousePlanPalette.forEach(color => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "warehouse-plan-color-option";
        button.dataset.paletteId = color.id;
        button.classList.toggle("is-active", color.id === warehousePlanCurrentColor);
        button.setAttribute("aria-pressed", String(color.id === warehousePlanCurrentColor));
        const swatch = document.createElement("span");
        swatch.className = "warehouse-plan-color-swatch";
        swatch.style.backgroundColor = color.color;
        swatch.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.textContent = color.label;
        button.append(swatch, label);
        warehousePlanColorOptions.append(button);
    });
}

function openWarehousePlanInfo() {
    if (!currentAuthUser || !firebaseDb) {
        warehousePlanStatus.textContent = "Ortaq anbar məlumatlarını görmək üçün təsdiqlənmiş hesabla daxil olun.";
        warehousePlanStatus.dataset.state = "error";
        return;
    }
    warehousePlanInfoEditing = false;
    warehousePlanInfoDraft = null;
    renderWarehousePlanInfo();
    if (!warehousePlanInfoDialog.open) warehousePlanInfoDialog.showModal();
}

function createWarehousePlanCompany() {
    return { id: newWarehousePlanRecordId("company"), name: "", stackingDate: "", leaseEnd: "", goods: [] };
}

function createWarehousePlanGood() {
    return { id: newWarehousePlanRecordId("good"), name: "", areaSqm: 0 };
}

function renderWarehousePlan() {
    const warehouse = warehouseDefinition();
    const scale = 25;
    const viewWidth = warehouse.width * scale + 100;
    const viewHeight = warehouse.height * scale + 230;
    const width = Math.min(1160, viewWidth * 1.08);
    const verticalScale = 0.8;
    warehousePlanTitle.textContent = `Anbar ${String(warehouse.number).padStart(2, "0")}`;
    warehousePlanPickerLabel.textContent = `Anbar ${String(warehouse.number).padStart(2, "0")}`;
    warehousePlanDimensions.textContent = `${warehouse.width} m × ${warehouse.height} m · ${(warehouse.width * warehouse.height).toLocaleString("az-AZ")} m²`;
    warehousePlanStage.style.width = `${width}px`;
    warehousePlanStage.style.aspectRatio = `${viewWidth} / ${viewHeight * verticalScale}`;
    warehousePlanStage.classList.add("has-structure");
    warehousePlanStructure.style.display = "block";
    warehousePlanStructure.setAttribute("viewBox", `0 0 ${viewWidth} ${viewHeight}`);
    warehousePlanStructure.setAttribute("preserveAspectRatio", "none");
    warehousePlanStructure.setAttribute("aria-label", `Anbar ${String(warehouse.number).padStart(2, "0")}: ${warehouse.width} metr en, ${warehouse.height} metr uzunluq, 6 metrlik sütun toru və giriş`);
    warehousePlanStructure.innerHTML = buildWarehouseStructureMarkup(warehouse);
    const horizontalMargin = (50 / viewWidth) * 100;
    const topMargin = (100 / viewHeight) * 100;
    const bottomMargin = (130 / viewHeight) * 100;
    warehousePlanPalletsElement.style.inset = `${topMargin}% ${horizontalMargin}% ${bottomMargin}% ${horizontalMargin}%`;
    warehousePlanLabelsElement.style.inset = warehousePlanPalletsElement.style.inset;
    warehousePlanPlacementHint.style.top = `calc(${topMargin}% + 8px)`;
    warehousePlanStage.style.setProperty("--grid-step-x", `${(6 / warehouse.width) * 100}%`);
    warehousePlanStage.style.setProperty("--grid-step-y", `${(6 / warehouse.height) * 100}%`);
    warehousePlanStage.style.setProperty("--pallet-width", `${(1 / warehouse.width) * 100}%`);
    warehousePlanStage.style.setProperty("--pallet-height", `${(1 / warehouse.height) * 100}%`);
    warehousePlanPalletsElement.replaceChildren();

    warehousePlanPallets.forEach((pallet, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "warehouse-plan-pallet";
        button.dataset.palletId = pallet.id;
        button.style.left = `${pallet.x}%`;
        button.style.top = `${pallet.y}%`;
        const paletteColor = warehousePlanColor(pallet.color);
        button.dataset.paletteId = paletteColor.id;
        button.style.setProperty("--pallet-color", paletteColor.color);
        button.classList.toggle("is-selected", pallet.id === warehousePlanSelectedId);
        button.setAttribute("aria-label", `Palet ${String(index + 1).padStart(2, "0")}, ${paletteColor.label}`);
        button.title = `Palet ${String(index + 1).padStart(2, "0")} · ${paletteColor.label}`;
        const slats = document.createElement("span");
        slats.className = "warehouse-plan-pallet-slats";
        slats.setAttribute("aria-hidden", "true");
        const label = document.createElement("span");
        label.className = "warehouse-plan-pallet-label";
        label.textContent = `P${String(index + 1).padStart(2, "0")}`;
        button.append(slats, label);
        warehousePlanPalletsElement.append(button);
    });

    warehousePlanLabelsElement.replaceChildren();
    warehousePlanLabels.forEach(label => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "warehouse-plan-label";
        button.dataset.labelId = label.id;
        button.classList.toggle("is-selected", label.id === warehousePlanSelectedLabelId);
        button.textContent = label.text;
        button.style.left = `${label.x}%`;
        button.style.top = `${label.y}%`;
        button.style.fontSize = `${label.fontSize}px`;
        button.style.transform = warehousePlanLabelTransform(label.x, label.y);
        button.title = "Sürüşdürüb yerini dəyişin";
        button.setAttribute("aria-label", `${label.text}. Yerini dəyişmək üçün sürüşdürün`);
        warehousePlanLabelsElement.append(button);
    });

    warehousePlanAddButton.classList.toggle("is-placing", warehousePlanAdding);
    warehousePlanAddButton.innerHTML = warehousePlanAdding
        ? '<span aria-hidden="true">✓</span> Yadda saxla'
        : '<span aria-hidden="true">＋</span> Palet əlavə et';
    warehousePlanAddButton.disabled = !currentAuthUser || warehousePlanDeleting || warehousePlanAddingLabel;
    warehousePlanTextAddButton.classList.toggle("is-placing", warehousePlanAddingLabel);
    warehousePlanTextAddButton.innerHTML = warehousePlanAddingLabel
        ? '<span aria-hidden="true">×</span> Ləğv et'
        : '<span aria-hidden="true">T</span> Mətn əlavə et';
    warehousePlanTextAddButton.disabled = !currentAuthUser || warehousePlanAdding || warehousePlanDeleting;
    const canResizeLabel = Boolean(currentAuthUser && warehousePlanSelectedLabelId && !warehousePlanAdding && !warehousePlanAddingLabel && !warehousePlanDeleting);
    warehousePlanTextSmallerButton.disabled = !canResizeLabel;
    warehousePlanTextLargerButton.disabled = !canResizeLabel;
    warehousePlanDeleteModeButton.classList.toggle("is-deleting", warehousePlanDeleting);
    warehousePlanDeleteModeButton.innerHTML = warehousePlanDeleting
        ? '<span aria-hidden="true">✓</span> Yadda saxla'
        : '<span aria-hidden="true">−</span> Palet / yazı sil';
    warehousePlanDeleteModeButton.disabled = !currentAuthUser || warehousePlanAdding || warehousePlanAddingLabel;
    warehousePlanInfoButton.disabled = !currentAuthUser || warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting;
    warehousePlanPickerToggle.disabled = warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting;
    warehousePlanHomeButton.disabled = warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting;
    warehousePlanColorOptions.hidden = !warehousePlanAdding;
    warehousePlanPlacementHint.hidden = !warehousePlanAdding && !warehousePlanAddingLabel;
    warehousePlanPlacementHint.textContent = warehousePlanAddingLabel
        ? `“${warehousePlanPendingLabelText}” yazısını qoymaq istədiyiniz yerə toxunun`
        : warehousePlanCurrentColor
            ? `“${warehousePlanColor(warehousePlanCurrentColor).label}” rəngli paleti yerləşdirmək üçün boş yerə toxunun`
            : "Əvvəl rəngli palet seçin";
    warehousePlanStage.classList.toggle("is-placing", warehousePlanAdding || warehousePlanAddingLabel);
    warehousePlanStage.classList.toggle("is-placing-text", warehousePlanAddingLabel);
    warehousePlanStage.classList.toggle("is-deleting", warehousePlanDeleting);
    renderWarehousePlanInfo();
    renderWarehousePlanColorOptions();
    warehousePlanPickerOptions.querySelectorAll("[data-warehouse-number]").forEach(button => {
        const active = Number(button.dataset.warehouseNumber) === selectedWarehouseNumber;
        button.classList.toggle("is-active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

function stopWarehousePlanSubscription() {
    if (warehousePlanSubscription) warehousePlanSubscription();
    warehousePlanSubscription = null;
}

function saveWarehousePlan() {
    if (!firebaseDb || !currentAuthUser) {
        warehousePlanStatus.textContent = "Ortaq planı saxlamaq üçün təsdiqlənmiş hesabla daxil olun.";
        warehousePlanStatus.dataset.state = "error";
        return Promise.resolve(false);
    }
    const warehouseNumber = selectedWarehouseNumber;
    const warehouse = warehouseDefinition(warehouseNumber);
    const data = {
        warehouseNumber,
        totalAreaSqm: warehouse.width * warehouse.height,
        companies: warehousePlanInfo.companies.map(company => ({
            id: company.id,
            name: company.name,
            stackingDate: company.stackingDate,
            leaseEnd: company.leaseEnd,
            goods: company.goods.map(good => ({ id: good.id, name: good.name, areaSqm: good.areaSqm }))
        })),
        pallets: warehousePlanPallets.map(pallet => ({
            id: pallet.id,
            color: pallet.color,
            x: pallet.x,
            y: pallet.y
        })),
        labels: warehousePlanLabels.map(label => ({
            id: label.id,
            text: label.text,
            fontSize: label.fontSize,
            x: label.x,
            y: label.y
        })),
        updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
        updatedBy: currentAuthUser.uid
    };
    warehousePlanStatus.textContent = "Ortaq plan yadda saxlanılır…";
    warehousePlanStatus.dataset.state = "saving";
    return warehousePlanDocumentRef(warehouseNumber).set(data).then(() => {
        if (selectedWarehouseNumber === warehouseNumber) {
            warehousePlanStatus.textContent = "Dəyişikliklər ortaq planda saxlanıldı.";
            warehousePlanStatus.dataset.state = "saved";
        }
        return true;
    }).catch(error => {
        console.error("Ortaq anbar planı saxlanmadı:", error);
        if (selectedWarehouseNumber === warehouseNumber) {
            warehousePlanStatus.textContent = "Ortaq plan saxlanmadı. Firestore qaydalarını və interneti yoxlayın.";
            warehousePlanStatus.dataset.state = "error";
        }
        return false;
    });
}

function loadWarehousePlan(number) {
    stopWarehousePlanSubscription();
    const loadVersion = ++warehousePlanLoadVersion;
    selectedWarehouseNumber = number;
    warehousePlanSelectedId = "";
    warehousePlanSelectedLabelId = "";
    warehousePlanAdding = false;
    warehousePlanAddingLabel = false;
    warehousePlanPendingLabelText = "";
    warehousePlanDeleting = false;
    warehousePlanCurrentColor = "";
    warehousePlanInfoEditing = false;
    warehousePlanInfoDraft = null;
    warehousePlanPallets = [];
    warehousePlanLabels = [];
    warehousePlanInfo = { companies: [] };
    renderWarehousePlan();
    if (!firebaseDb || !currentAuthUser) {
        warehousePlanStatus.textContent = "Ortaq anbar planını görmək üçün təsdiqlənmiş hesabla daxil olun.";
        warehousePlanStatus.dataset.state = "error";
        return;
    }
    warehousePlanStatus.textContent = "Ortaq anbar planı yüklənir…";
    warehousePlanStatus.dataset.state = "loading";
    warehousePlanSubscription = warehousePlanDocumentRef(number).onSnapshot({ includeMetadataChanges: true }, snapshot => {
        if (loadVersion !== warehousePlanLoadVersion || selectedWarehouseNumber !== number) return;
        if (warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting || warehousePlanInfoEditing || warehousePlanLabelDrag) return;
        const data = snapshot.exists ? snapshot.data() : {};
        const storedPallets = Array.isArray(data.pallets) ? data.pallets : [];
        warehousePlanPallets = normalizeWarehousePallets(storedPallets, number) || [];
        warehousePlanLabels = normalizeWarehousePlanLabels(data.labels);
        if (!warehousePlanLabels.some(label => label.id === warehousePlanSelectedLabelId)) warehousePlanSelectedLabelId = "";
        warehousePlanInfo = normalizeWarehousePlanInfo(data, storedPallets);
        renderWarehousePlan();
        if (snapshot.metadata.hasPendingWrites) {
            warehousePlanStatus.textContent = "Dəyişikliklər bu cihazda saxlanıb, internet gələndə ortaq plana göndəriləcək.";
            warehousePlanStatus.dataset.state = "saving";
        } else if (!snapshot.exists) {
            warehousePlanStatus.textContent = "Bu anbarın ortaq planı boşdur. Paletləri əlavə etməyə başlaya bilərsiniz.";
            warehousePlanStatus.dataset.state = "saved";
        } else {
            warehousePlanStatus.textContent = "Ortaq plan yeniləndi. Dəyişikliklər digər cihazlarda da görünəcək.";
            warehousePlanStatus.dataset.state = "saved";
        }
    }, error => {
        if (loadVersion !== warehousePlanLoadVersion) return;
        console.error("Ortaq anbar planı yüklənmədi:", error);
        warehousePlanStatus.textContent = "Ortaq plan yüklənmədi. Firestore qaydalarını və interneti yoxlayın.";
        warehousePlanStatus.dataset.state = "error";
    });
}

function openWarehousePlan() {
    scanHandled = false;
    void stopScanner();
    loadWarehousePlan(1);
    showView("warehouse-plan");
}

warehouseDefinitions.forEach(warehouse => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "warehouse-plan-option";
    button.dataset.warehouseNumber = String(warehouse.number);
    button.textContent = String(warehouse.number).padStart(2, "0");
    button.setAttribute("aria-label", `Anbar ${String(warehouse.number).padStart(2, "0")}`);
    warehousePlanPickerOptions.append(button);
});

document.getElementById("home-warehouse-plan").addEventListener("click", openWarehousePlan);
warehousePlanPickerToggle.addEventListener("click", () => {
    const opening = warehousePlanPickerOptions.hidden;
    warehousePlanPickerOptions.hidden = !opening;
    warehousePlanPickerToggle.setAttribute("aria-expanded", String(opening));
});
warehousePlanPickerOptions.addEventListener("click", event => {
    const button = event.target.closest("[data-warehouse-number]");
    if (!button) return;
    if (warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting) {
        warehousePlanStatus.textContent = "Anbarı dəyişməzdən əvvəl həmin rejimin “Yadda saxla” düyməsinə basın.";
        warehousePlanStatus.dataset.state = "error";
        closeWarehousePicker();
        return;
    }
    loadWarehousePlan(Number(button.dataset.warehouseNumber));
    closeWarehousePicker();
});
document.addEventListener("click", event => {
    if (!event.target.closest(".warehouse-plan-picker-wrap")) closeWarehousePicker();
});
warehousePlanAddButton.addEventListener("click", () => {
    if (!currentAuthUser || warehousePlanDeleting) return;
    if (warehousePlanAdding) {
        warehousePlanAdding = false;
        warehousePlanCurrentColor = "";
        renderWarehousePlan();
        void saveWarehousePlan();
        return;
    }
    warehousePlanAdding = true;
    warehousePlanCurrentColor = "";
    renderWarehousePlan();
    warehousePlanStatus.textContent = "Rəng seçin, paletləri planda yerləşdirin; bitirəndə “Yadda saxla” düyməsinə basın.";
    warehousePlanStatus.dataset.state = "placing";
});
function closeWarehousePlanTextDialog() {
    warehousePlanTextDialog.close();
    warehousePlanTextForm.reset();
}
warehousePlanTextAddButton.addEventListener("click", () => {
    if (!currentAuthUser || warehousePlanAdding || warehousePlanDeleting) return;
    if (warehousePlanAddingLabel) {
        warehousePlanAddingLabel = false;
        warehousePlanPendingLabelText = "";
        renderWarehousePlan();
        warehousePlanStatus.textContent = "Mətn yerləşdirmə ləğv edildi.";
        warehousePlanStatus.dataset.state = "saved";
        return;
    }
    warehousePlanTextInput.value = "";
    warehousePlanTextDialog.showModal();
    window.setTimeout(() => warehousePlanTextInput.focus(), 0);
});
warehousePlanTextForm.addEventListener("submit", event => {
    event.preventDefault();
    const text = warehousePlanTextInput.value.trim().slice(0, 100);
    if (!text) {
        warehousePlanTextInput.focus();
        return;
    }
    closeWarehousePlanTextDialog();
    warehousePlanPendingLabelText = text;
    warehousePlanAddingLabel = true;
    renderWarehousePlan();
    warehousePlanStatus.textContent = `“${text}” yazısını yerləşdirmək üçün çertyojda istədiyiniz yerə toxunun.`;
    warehousePlanStatus.dataset.state = "placing";
});
warehousePlanTextClose.addEventListener("click", closeWarehousePlanTextDialog);
warehousePlanTextCancel.addEventListener("click", closeWarehousePlanTextDialog);
warehousePlanTextDialog.addEventListener("click", event => {
    if (event.target === warehousePlanTextDialog) closeWarehousePlanTextDialog();
});
warehousePlanColorOptions.addEventListener("click", event => {
    const button = event.target.closest("[data-palette-id]");
    if (!button || !warehousePlanAdding) return;
    warehousePlanCurrentColor = warehousePlanColor(button.dataset.paletteId).id;
    renderWarehousePlanColorOptions();
    warehousePlanPlacementHint.textContent = `“${warehousePlanColor(warehousePlanCurrentColor).label}” rəngli paleti yerləşdirmək üçün boş yerə toxunun`;
    warehousePlanStatus.textContent = `${warehousePlanColor(warehousePlanCurrentColor).label} seçildi. Paletləri yerləşdirmək üçün planda boş yerlərə toxunun.`;
    warehousePlanStatus.dataset.state = "placing";
});
function resizeSelectedWarehousePlanLabel(amount) {
    const label = warehousePlanLabels.find(item => item.id === warehousePlanSelectedLabelId);
    if (!label || !currentAuthUser || warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting) return;
    const nextSize = warehousePlanClamp(label.fontSize + amount, 9, 40);
    if (nextSize === label.fontSize) return;
    label.fontSize = nextSize;
    renderWarehousePlan();
    void saveWarehousePlan();
}
warehousePlanTextSmallerButton.addEventListener("click", () => resizeSelectedWarehousePlanLabel(-2));
warehousePlanTextLargerButton.addEventListener("click", () => resizeSelectedWarehousePlanLabel(2));
warehousePlanInfoButton.addEventListener("click", openWarehousePlanInfo);
function closeWarehousePlanInfoDialog() {
    warehousePlanInfoEditing = false;
    warehousePlanInfoDraft = null;
    warehousePlanInfoDialog.close();
}
warehousePlanInfoClose.addEventListener("click", closeWarehousePlanInfoDialog);
warehousePlanInfoCancel.addEventListener("click", () => {
    if (!warehousePlanInfoEditing) {
        closeWarehousePlanInfoDialog();
        return;
    }
    warehousePlanInfoEditing = false;
    warehousePlanInfoDraft = null;
    renderWarehousePlanInfo();
});
warehousePlanInfoDialog.addEventListener("click", event => {
    if (event.target === warehousePlanInfoDialog) closeWarehousePlanInfoDialog();
});
warehousePlanInfoDialog.addEventListener("cancel", () => {
    warehousePlanInfoEditing = false;
    warehousePlanInfoDraft = null;
});
warehousePlanInfoSave.addEventListener("click", () => {
    if (!warehousePlanInfoEditing) {
        warehousePlanInfoDraft = JSON.parse(JSON.stringify(warehousePlanInfo));
        warehousePlanInfoEditing = true;
        renderWarehousePlanInfo();
        return;
    }
    const draft = warehousePlanInfoDraft || { companies: [] };
    if (draft.companies.length > 3) {
        warehousePlanInfoEditorStatus.textContent = "Bir anbarda ən çox 3 şirkət əlavə etmək olar.";
        return;
    }
    for (const company of draft.companies) {
        if (!String(company.name || "").trim()) {
            warehousePlanInfoEditorStatus.textContent = "Hər şirkətin adını yazın və ya boş şirkət sətrini silin.";
            return;
        }
        for (const good of company.goods) {
            if (!String(good.name || "").trim() || !(Number(good.areaSqm) > 0)) {
                warehousePlanInfoEditorStatus.textContent = "Hər mal üçün ad və 0-dan böyük m² yazın, yaxud boş mal sətrini silin.";
                return;
            }
        }
    }
    const warehouse = warehouseDefinition();
    const usedArea = warehousePlanCompaniesArea(draft.companies);
    if (usedArea > warehouse.width * warehouse.height) {
        warehousePlanInfoEditorStatus.textContent = "Mallara yazılan m² anbarın ümumi sahəsindən çoxdur.";
        return;
    }
    warehousePlanInfo = normalizeWarehousePlanInfo({ companies: draft.companies });
    warehousePlanInfoDraft = null;
    warehousePlanInfoEditing = false;
    renderWarehousePlanInfo();
    warehousePlanInfoDialog.close();
    void saveWarehousePlan();
});
warehousePlanCompanyAdd.addEventListener("click", () => {
    if (!warehousePlanInfoEditing || !warehousePlanInfoDraft || warehousePlanInfoDraft.companies.length >= 3) return;
    warehousePlanInfoDraft.companies.push(createWarehousePlanCompany());
    renderWarehousePlanInfo();
});
warehousePlanCompanyEditor.addEventListener("input", event => {
    if (!warehousePlanInfoDraft) return;
    const input = event.target;
    const company = warehousePlanInfoDraft.companies.find(item => item.id === input.dataset.companyId);
    if (!company) return;
    if (input.dataset.companyField) {
        company[input.dataset.companyField] = input.value;
    } else if (input.dataset.goodId && input.dataset.goodField) {
        const good = company.goods.find(item => item.id === input.dataset.goodId);
        if (!good) return;
        good[input.dataset.goodField] = input.dataset.goodField === "areaSqm"
            ? (input.value === "" ? 0 : Number(input.value))
            : input.value;
    }
    renderWarehousePlanInfoMetrics();
});
warehousePlanCompanyEditor.addEventListener("click", event => {
    if (!warehousePlanInfoDraft) return;
    const removeCompany = event.target.closest("[data-remove-company]");
    if (removeCompany) {
        warehousePlanInfoDraft.companies = warehousePlanInfoDraft.companies.filter(company => company.id !== removeCompany.dataset.removeCompany);
        renderWarehousePlanInfo();
        return;
    }
    const addGood = event.target.closest("[data-add-good]");
    if (addGood) {
        const company = warehousePlanInfoDraft.companies.find(item => item.id === addGood.dataset.addGood);
        if (company && company.goods.length < 100) company.goods.push(createWarehousePlanGood());
        renderWarehousePlanInfo();
        return;
    }
    const removeGood = event.target.closest("[data-remove-good]");
    if (removeGood) {
        const company = warehousePlanInfoDraft.companies.find(item => item.id === removeGood.dataset.companyId);
        if (company) company.goods = company.goods.filter(good => good.id !== removeGood.dataset.removeGood);
        renderWarehousePlanInfo();
    }
});
warehousePlanStage.addEventListener("click", event => {
    if (warehousePlanSuppressClick) {
        warehousePlanSuppressClick = false;
        return;
    }
    if (warehousePlanAddingLabel) {
        const rect = warehousePlanLabelsElement.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
        const id = `anbar${String(selectedWarehouseNumber).padStart(2, "0")}-label-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
        warehousePlanLabels.push({
            id,
            text: warehousePlanPendingLabelText,
            fontSize: 16,
            x: warehousePlanClamp(((event.clientX - rect.left) / rect.width) * 100, 0, 100),
            y: warehousePlanClamp(((event.clientY - rect.top) / rect.height) * 100, 0, 100)
        });
        warehousePlanSelectedLabelId = id;
        warehousePlanSelectedId = "";
        warehousePlanAddingLabel = false;
        warehousePlanPendingLabelText = "";
        renderWarehousePlan();
        void saveWarehousePlan();
        return;
    }
    const labelButton = event.target.closest("[data-label-id]");
    if (labelButton) {
        if (warehousePlanDeleting) {
            warehousePlanLabels = warehousePlanLabels.filter(item => item.id !== labelButton.dataset.labelId);
            if (warehousePlanSelectedLabelId === labelButton.dataset.labelId) warehousePlanSelectedLabelId = "";
            renderWarehousePlan();
            warehousePlanStatus.textContent = "Yazı silindi. Başqa yazı və ya palet də silib, “Yadda saxla” basın.";
            warehousePlanStatus.dataset.state = "deleting";
        } else if (warehousePlanSelectedLabelId !== labelButton.dataset.labelId) {
            warehousePlanSelectedLabelId = labelButton.dataset.labelId;
            warehousePlanSelectedId = "";
            renderWarehousePlan();
        }
        return;
    }
    const palletButton = event.target.closest("[data-pallet-id]");
    if (palletButton) {
        if (warehousePlanDeleting) {
            warehousePlanPallets = warehousePlanPallets.filter(item => item.id !== palletButton.dataset.palletId);
            if (warehousePlanSelectedId === palletButton.dataset.palletId) warehousePlanSelectedId = "";
            renderWarehousePlan();
            renderWarehousePlanInfo();
            warehousePlanStatus.textContent = "Palet silinmək üçün seçildi. Digərlərini də silə, sonra “Yadda saxla” düyməsinə basa bilərsiniz.";
            warehousePlanStatus.dataset.state = "deleting";
            return;
        }
        if (warehousePlanAdding) {
            warehousePlanStatus.textContent = "Yeni palet üçün planda boş yerə toxunun.";
            warehousePlanStatus.dataset.state = "placing";
            return;
        }
        if (!warehousePlanAdding) {
            warehousePlanSelectedId = palletButton.dataset.palletId;
            warehousePlanSelectedLabelId = "";
            renderWarehousePlan();
        }
        return;
    }
    if (!warehousePlanAdding) return;
    if (!warehousePlanCurrentColor) {
        warehousePlanStatus.textContent = "Əvvəl rəngli palet seçin.";
        warehousePlanStatus.dataset.state = "error";
        return;
    }
    const rect = warehousePlanPalletsElement.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) return;
    const warehouse = warehouseDefinition();
    const palletWidth = (1 / warehouse.width) * 100;
    const palletHeight = (1 / warehouse.height) * 100;
    const x = warehousePlanClamp(((event.clientX - rect.left) / rect.width) * 100 - palletWidth / 2, 0, 100 - palletWidth);
    const y = warehousePlanClamp(((event.clientY - rect.top) / rect.height) * 100 - palletHeight / 2, 0, 100 - palletHeight);
    const id = `anbar${String(selectedWarehouseNumber).padStart(2, "0")}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    warehousePlanPallets.push({ id, color: warehousePlanCurrentColor, x, y });
    warehousePlanSelectedId = id;
    renderWarehousePlan();
    warehousePlanStatus.textContent = "Palet əlavə edildi. Başqa rəng seçin və ya daha çox palet yerləşdirin; hazır olanda “Yadda saxla” basın.";
    warehousePlanStatus.dataset.state = "placing";
});
warehousePlanStage.addEventListener("pointerdown", event => {
    const button = event.target.closest("[data-pallet-id]");
    if (!button || event.button !== 0 || warehousePlanAdding || warehousePlanDeleting) return;
    const pallet = warehousePlanPallets.find(item => item.id === button.dataset.palletId);
    if (!pallet) return;
    warehousePlanSelectedId = pallet.id;
    warehousePlanPalletsElement.querySelectorAll("[data-pallet-id]").forEach(item => item.classList.toggle("is-selected", item === button));
    warehousePlanDrag = { pointerId: event.pointerId, element: button, pallet, startX: event.clientX, startY: event.clientY, x: pallet.x, y: pallet.y, moved: false };
    try { button.setPointerCapture(event.pointerId); } catch (_) {}
    event.preventDefault();
});
warehousePlanStage.addEventListener("pointerdown", event => {
    const button = event.target.closest("[data-label-id]");
    if (!button || event.button !== 0 || warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting) return;
    const label = warehousePlanLabels.find(item => item.id === button.dataset.labelId);
    if (!label) return;
    warehousePlanSelectedLabelId = label.id;
    warehousePlanSelectedId = "";
    warehousePlanLabelsElement.querySelectorAll("[data-label-id]").forEach(item => item.classList.toggle("is-selected", item === button));
    warehousePlanTextSmallerButton.disabled = !currentAuthUser;
    warehousePlanTextLargerButton.disabled = !currentAuthUser;
    warehousePlanLabelDrag = { pointerId: event.pointerId, element: button, label, startX: event.clientX, startY: event.clientY, x: label.x, y: label.y, moved: false };
    try { button.setPointerCapture(event.pointerId); } catch (_) {}
    event.preventDefault();
});
warehousePlanStage.addEventListener("pointermove", event => {
    const drag = warehousePlanDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rect = warehousePlanPalletsElement.getBoundingClientRect();
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 3) return;
    drag.moved = true;
    const warehouse = warehouseDefinition();
    drag.pallet.x = warehousePlanClamp(drag.x + (dx / rect.width) * 100, 0, 100 - (1 / warehouse.width) * 100);
    drag.pallet.y = warehousePlanClamp(drag.y + (dy / rect.height) * 100, 0, 100 - (1 / warehouse.height) * 100);
    drag.element.style.left = `${drag.pallet.x}%`;
    drag.element.style.top = `${drag.pallet.y}%`;
    drag.element.classList.add("is-dragging");
});
warehousePlanStage.addEventListener("pointermove", event => {
    const drag = warehousePlanLabelDrag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const rect = warehousePlanLabelsElement.getBoundingClientRect();
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) < 3) return;
    drag.moved = true;
    drag.label.x = warehousePlanClamp(drag.x + (dx / rect.width) * 100, 0, 100);
    drag.label.y = warehousePlanClamp(drag.y + (dy / rect.height) * 100, 0, 100);
    drag.element.style.left = `${drag.label.x}%`;
    drag.element.style.top = `${drag.label.y}%`;
    drag.element.style.transform = warehousePlanLabelTransform(drag.label.x, drag.label.y);
    drag.element.classList.add("is-dragging");
});
function finishWarehousePlanDrag(event) {
    const drag = warehousePlanDrag;
    if (!drag || (event && drag.pointerId !== event.pointerId)) return;
    warehousePlanDrag = null;
    drag.element.classList.remove("is-dragging");
    if (drag.moved) {
        warehousePlanSuppressClick = true;
        window.setTimeout(() => { warehousePlanSuppressClick = false; }, 0);
        void saveWarehousePlan();
    }
}
warehousePlanStage.addEventListener("pointerup", finishWarehousePlanDrag);
warehousePlanStage.addEventListener("pointercancel", finishWarehousePlanDrag);
function finishWarehousePlanLabelDrag(event) {
    const drag = warehousePlanLabelDrag;
    if (!drag || (event && drag.pointerId !== event.pointerId)) return;
    warehousePlanLabelDrag = null;
    drag.element.classList.remove("is-dragging");
    if (drag.moved) {
        warehousePlanSuppressClick = true;
        window.setTimeout(() => { warehousePlanSuppressClick = false; }, 0);
        void saveWarehousePlan();
    }
}
warehousePlanStage.addEventListener("pointerup", finishWarehousePlanLabelDrag);
warehousePlanStage.addEventListener("pointercancel", finishWarehousePlanLabelDrag);
warehousePlanDeleteModeButton.addEventListener("click", () => {
    if (!currentAuthUser || warehousePlanAdding || warehousePlanAddingLabel) return;
    if (warehousePlanDeleting) {
        warehousePlanDeleting = false;
        warehousePlanSelectedId = "";
        renderWarehousePlan();
        void saveWarehousePlan();
        return;
    }
    warehousePlanSelectedId = "";
    warehousePlanSelectedLabelId = "";
    warehousePlanDeleting = true;
    renderWarehousePlan();
    warehousePlanStatus.textContent = "Silmək istədiyiniz palet və ya yazılara toxunun. Bitirib saxlamaq üçün həmin düyməyə yenidən basın.";
    warehousePlanStatus.dataset.state = "deleting";
});
warehousePlanHomeButton.addEventListener("click", () => {
    if (warehousePlanAdding || warehousePlanAddingLabel || warehousePlanDeleting) return;
    stopWarehousePlanSubscription();
    showView("home");
});

const accountBackButton = document.getElementById("account-back");
const accountAvatarField = document.getElementById("account-avatar-field");
const accountAvatarOptions = document.getElementById("account-avatar-options");
const accountAvatarInput = document.getElementById("account-avatar");
const accountAvatarPickerToggle = document.getElementById("account-avatar-picker-toggle");
const accountAvatarPickerPreview = document.getElementById("account-avatar-picker-preview");
const accountAvatarPickerLabel = document.getElementById("account-avatar-picker-label");
const approvalMenuLink = document.getElementById("approval-menu-link");
const approvalList = document.getElementById("approval-list");
const approvalCount = document.getElementById("approval-count");
const approvalStatus = document.getElementById("approval-status");
const approvalRefreshButton = document.getElementById("approval-refresh");
const reminderForm = document.getElementById("reminder-form");
const reminderTitleInput = document.getElementById("reminder-title");
const reminderDateTimeInput = document.getElementById("reminder-datetime");
const reminderList = document.getElementById("reminder-list");
const reminderCount = document.getElementById("reminder-count");
const reminderPermissionButton = document.getElementById("reminder-notification-enable");
const reminderPermissionTitle = document.getElementById("reminder-permission-title");
const reminderPermissionNote = document.getElementById("reminder-permission-note");
const areaMeasurementForm = document.getElementById("area-measurement-form");
const areaPageDescription = document.getElementById("area-page-description");
const areaCompanyInput = document.getElementById("area-company");
const areaVesselInput = document.getElementById("area-vessel");
const areaMeasurementList = document.getElementById("area-measurement-list");
const addAreaMeasurementButton = document.getElementById("add-area-measurement");
const areaDateInput = document.getElementById("area-date");
const areaNoteInput = document.getElementById("area-note");
const areaCalculatedValue = document.getElementById("area-calculated-value");
const areaRecordCount = document.getElementById("area-record-count");
const areaTotalValue = document.getElementById("area-total-value");
const areaRecordList = document.getElementById("area-record-list");
const areaRecordDialog = document.getElementById("area-record-dialog");
const areaRecordDialogContent = document.getElementById("area-record-dialog-content");
const areaDialogCloseButton = document.getElementById("area-dialog-close");
const areaDialogKicker = document.getElementById("area-dialog-kicker");
const marayWaterForm = document.getElementById("maray-water-form");
const marayWaterDateInput = document.getElementById("maray-water-date");
const marayWaterAllocationRows = document.getElementById("maray-water-allocation-rows");
const marayWaterAddAllocationButton = document.getElementById("maray-water-add-allocation");
const marayWaterRecipientInput = document.getElementById("maray-water-recipient");
const marayWaterNoteInput = document.getElementById("maray-water-note");
const marayWaterRecordList = document.getElementById("maray-water-record-list");
const marayWaterCount = document.getElementById("maray-water-count");
const marayWaterTotal = document.getElementById("maray-water-total");
const marayWaterMonthFilter = document.getElementById("maray-water-month-filter");
const marayWaterDestinationFilter = document.getElementById("maray-water-destination-filter");
const marayWaterFilterClear = document.getElementById("maray-water-filter-clear");
const marayWaterSyncNote = document.getElementById("maray-water-sync-note");
const marayWaterSaveButton = document.getElementById("maray-water-save");
const marayWaterCancelEditButton = document.getElementById("maray-water-cancel-edit");
const areaCountForm = document.getElementById("area-count-form");
const areaCountDateInput = document.getElementById("area-count-date");
const areaCountRows = document.getElementById("area-count-rows");
const areaCountAddRowButton = document.getElementById("area-count-add-row");
const areaCountNoteInput = document.getElementById("area-count-note");
const areaCountActions = document.getElementById("area-count-actions");
const areaCountSaveButton = document.getElementById("area-count-save");
const areaCountExportButton = document.getElementById("area-count-export");
const areaCountStatus = document.getElementById("area-count-status");
const areaCountSearchInput = document.getElementById("area-count-search");
const areaCountSavedList = document.getElementById("area-count-saved-list");
const areaCountSavedCount = document.getElementById("area-count-saved-count");
const areaCountReportsStorageKey = "liman-area-count-reports-v1";
let areaCountReports = readAreaCountReports();
let editingAreaCountReportId = null;
let editingMarayWaterId = null;
let marayWaterSaving = false;
let activeAreaRecordId = null;
let pendingAreaDelete = null;
let pendingReminderDelete = null;
let pendingMarayWaterDelete = null;
const distributionStatus = document.getElementById("distribution-status");
const distributionResults = document.getElementById("distribution-results");
const distributionList = document.getElementById("distribution-list");
const distributionRefreshButton = document.getElementById("refresh-distribution");
const distributionSearchForm = document.getElementById("distribution-search-form");
const distributionSearchInput = document.getElementById("distribution-search-input");
const distributionSearchClear = document.getElementById("distribution-search-clear");
const journalMatchCount = document.getElementById("journal-match-count");
const recentDistributionList = document.getElementById("recent-distribution-list");
const dashboardDates = document.querySelectorAll(".dashboard-date");
const dashboardDateWeekdays = document.querySelectorAll(".dashboard-date-weekday");
const dashboardDateValues = document.querySelectorAll(".dashboard-date-value");
const dashboardOldestList = document.getElementById("dashboard-oldest-list");
const portMapDialog = document.getElementById("port-map-dialog");
const portMapOpenButton = document.getElementById("port-map-open");
const portMapCloseButton = document.getElementById("port-map-close");
const dashboardRecordCount = document.getElementById("dashboard-record-count");
const dashboardQuantityTotal = document.getElementById("dashboard-quantity-total");
const dashboardExpenseLabel = document.getElementById("dashboard-expense-label");
const dashboardMonthlyExpense = document.getElementById("dashboard-monthly-expense");
const dashboardTopGoodsList = document.getElementById("dashboard-top-goods-list");
const dashboardTopGoodsJournalButton = document.getElementById("dashboard-top-goods-journal");
const dashboardTopGoodsRefreshButton = document.getElementById("dashboard-top-goods-refresh");
const dashboardTopGoodsStatus = document.getElementById("dashboard-top-goods-status");
const dashboardStockValueCard = document.getElementById("dashboard-stock-value-card");
const dashboardStockValueLabel = document.getElementById("dashboard-stock-value-label");
const dashboardStockValue = document.getElementById("dashboard-stock-value");
const dashboardStockValueStatus = document.getElementById("dashboard-stock-value-status");
const dashboardStockValueRefreshButton = document.getElementById("dashboard-stock-value-refresh");
const issueStockValueCard = document.getElementById("issue-stock-value-card");
const issueStockValueLabel = document.getElementById("issue-stock-value-label");
const issueStockValue = document.getElementById("issue-stock-value");
const issueStockValueStatus = document.getElementById("issue-stock-value-status");
let stockValueLoading = false;
// Müvəqqəti gizlədilib; diaqnostikanı yenidən göstərmək üçün true edin.
const SHOW_STOCK_VALUE_DIAGNOSTICS = false;
const monthlyReportOpenButton = document.getElementById("monthly-report-open");
const monthlyReportMonthSelect = document.getElementById("monthly-report-month");
const monthlyReportRefreshButton = document.getElementById("monthly-report-refresh");
const monthlyReportDownloadButton = document.getElementById("monthly-report-download");
const monthlyReportStatus = document.getElementById("monthly-report-status");

const homeCalculator = document.getElementById("home-calculator");
const homeCalculatorDisplay = document.getElementById("home-calculator-display");
const homeCalculatorExpression = document.getElementById("home-calculator-expression");
let homeCalculatorCurrent = "0";
let homeCalculatorStored = null;
let homeCalculatorOperator = null;
let homeCalculatorWaiting = false;
let homeCalculatorPreviousExpression = "";

function renderHomeCalculator() {
    if (!homeCalculatorDisplay) return;
    homeCalculatorDisplay.textContent = homeCalculatorCurrent;
    homeCalculatorDisplay.title = homeCalculatorCurrent;
    if (homeCalculatorExpression) {
        const operatorSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[homeCalculatorOperator];
        homeCalculatorExpression.textContent = homeCalculatorOperator && homeCalculatorStored !== null
            ? `${homeCalculatorStored} ${operatorSymbol}${homeCalculatorWaiting ? "" : ` ${homeCalculatorCurrent}`}`
            : homeCalculatorPreviousExpression;
    }
}

function calculateHomeCalculator(left, right, operator) {
    if (operator === "+") return left + right;
    if (operator === "-") return left - right;
    if (operator === "*") return left * right;
    if (operator === "/") return right === 0 ? null : left / right;
    return right;
}

function handleHomeCalculatorKey(key) {
    if (!homeCalculatorDisplay) return;
    if (/^\d$/.test(key)) {
        if (homeCalculatorWaiting || homeCalculatorCurrent === "Xəta") {
            homeCalculatorCurrent = key;
            homeCalculatorWaiting = false;
            if (!homeCalculatorOperator) homeCalculatorPreviousExpression = "";
        } else homeCalculatorCurrent = homeCalculatorCurrent === "0" ? key : homeCalculatorCurrent + key;
        renderHomeCalculator();
        return;
    }
    if (key === ".") {
        if (homeCalculatorWaiting || homeCalculatorCurrent === "Xəta") {
            homeCalculatorCurrent = "0.";
            homeCalculatorWaiting = false;
            if (!homeCalculatorOperator) homeCalculatorPreviousExpression = "";
        } else if (!homeCalculatorCurrent.includes(".")) homeCalculatorCurrent += ".";
        renderHomeCalculator();
        return;
    }
    if (key === "clear") {
        homeCalculatorCurrent = "0";
        homeCalculatorStored = null;
        homeCalculatorOperator = null;
        homeCalculatorWaiting = false;
        homeCalculatorPreviousExpression = "";
        renderHomeCalculator();
        return;
    }
    if (key === "backspace") {
        if (!homeCalculatorWaiting) {
            homeCalculatorCurrent = homeCalculatorCurrent.length > 1 ? homeCalculatorCurrent.slice(0, -1) : "0";
            if (homeCalculatorCurrent === "-" || homeCalculatorCurrent === "") homeCalculatorCurrent = "0";
        }
        renderHomeCalculator();
        return;
    }
    if (key === "sign") {
        if (homeCalculatorCurrent !== "0" && homeCalculatorCurrent !== "Xəta") {
            homeCalculatorCurrent = homeCalculatorCurrent.startsWith("-") ? homeCalculatorCurrent.slice(1) : `-${homeCalculatorCurrent}`;
        }
        homeCalculatorWaiting = false;
        renderHomeCalculator();
        return;
    }
    if (["+", "-", "*", "/"].includes(key)) {
        const currentValue = Number(homeCalculatorCurrent);
        if (homeCalculatorOperator && homeCalculatorStored !== null && !homeCalculatorWaiting) {
            const intermediate = calculateHomeCalculator(homeCalculatorStored, currentValue, homeCalculatorOperator);
            if (intermediate === null || !Number.isFinite(intermediate)) {
                homeCalculatorCurrent = "Xəta";
                homeCalculatorStored = null;
                homeCalculatorOperator = null;
                homeCalculatorWaiting = true;
                renderHomeCalculator();
                return;
            }
            homeCalculatorCurrent = String(Number(intermediate.toPrecision(11)));
        }
        homeCalculatorStored = Number(homeCalculatorCurrent);
        homeCalculatorOperator = key;
        homeCalculatorWaiting = true;
        renderHomeCalculator();
        return;
    }
    if (key === "=" && homeCalculatorOperator && homeCalculatorStored !== null) {
        const leftValue = homeCalculatorStored;
        const rightValue = Number(homeCalculatorCurrent);
        const operatorSymbol = { "+": "+", "-": "−", "*": "×", "/": "÷" }[homeCalculatorOperator];
        const result = calculateHomeCalculator(leftValue, rightValue, homeCalculatorOperator);
        homeCalculatorCurrent = result === null || !Number.isFinite(result) ? "Xəta" : String(Number(result.toPrecision(11)));
        homeCalculatorPreviousExpression = `${leftValue} ${operatorSymbol} ${rightValue} =`;
        homeCalculatorStored = null;
        homeCalculatorOperator = null;
        homeCalculatorWaiting = true;
        renderHomeCalculator();
    }
}

homeCalculator?.addEventListener("click", event => {
    const button = event.target.closest("[data-calculator-key]");
    if (button) handleHomeCalculatorKey(button.dataset.calculatorKey);
});
homeCalculator?.addEventListener("keydown", event => {
    const keyboardKeys = { Enter: "=", "=": "=", Escape: "clear", Backspace: "backspace", ",": "." };
    const key = keyboardKeys[event.key] || event.key;
    if (/^\d$/.test(key) || [".", "+", "-", "*", "/", "=", "clear", "backspace"].includes(key)) {
        event.preventDefault();
        handleHomeCalculatorKey(key);
    }
});
const homeDashboardKpiGrid = document.querySelector("#home-view .dashboard-kpi-grid");
const homeDashboardKpiCard = homeDashboardKpiGrid?.querySelector(".dashboard-kpi-card");
function syncHomeCalculatorWidth() {
    if (!homeCalculator || !homeDashboardKpiCard || !desktopSidebarQuery.matches) return;
    const width = homeDashboardKpiCard.getBoundingClientRect().width;
    if (width > 0) {
        const cardWidth = `${Math.round(width)}px`;
        homeCalculator.style.width = cardWidth;
    }
}
if (homeDashboardKpiGrid && homeDashboardKpiCard) {
    if (typeof ResizeObserver === "function") {
        const homeCalculatorWidthObserver = new ResizeObserver(syncHomeCalculatorWidth);
        homeCalculatorWidthObserver.observe(homeDashboardKpiGrid);
        homeCalculatorWidthObserver.observe(homeDashboardKpiCard);
    }
    window.addEventListener("resize", syncHomeCalculatorWidth, { passive: true });
    window.requestAnimationFrame(syncHomeCalculatorWidth);
}
const monthlyReportRecordCount = document.getElementById("monthly-report-record-count");
const monthlyReportGoodsCount = document.getElementById("monthly-report-goods-count");
const monthlyReportTotal = document.getElementById("monthly-report-total");
const monthlyReportList = document.getElementById("monthly-report-list");
let monthlyReportReturnView = "home";
let monthlyPurchaseLoading = false;
const distributionMonthlyReportOpenButton = document.getElementById("distribution-month-report-open");
const issueGoodsMonthlyReportOpenButton = document.getElementById("issue-goods-month-report-open");
const distributionMonthlyReportMonthSelect = document.getElementById("distribution-month-report-month");
const distributionMonthlyReportRefreshButton = document.getElementById("distribution-month-report-refresh");
const distributionMonthlyReportDownloadButton = document.getElementById("distribution-month-report-download");
const distributionMonthlyReportStatus = document.getElementById("distribution-month-report-status");
const distributionMonthlyReportRecordCount = document.getElementById("distribution-month-report-record-count");
const distributionMonthlyReportGoodsCount = document.getElementById("distribution-month-report-goods-count");
const distributionMonthlyReportDepartmentCount = document.getElementById("distribution-month-report-department-count");
const distributionMonthlyReportList = document.getElementById("distribution-month-report-list");
let distributionMonthlyReportLoading = false;
const todayBalanceReportOpenButton = document.getElementById("today-balance-report-open");
const todayBalanceReportRefreshButton = document.getElementById("today-balance-report-refresh");
const todayBalanceReportDownloadButton = document.getElementById("today-balance-report-download");
const todayBalanceReportDate = document.getElementById("today-balance-report-date");
const todayBalanceReportStatus = document.getElementById("today-balance-report-status");
const todayBalanceReportGoodsCount = document.getElementById("today-balance-report-goods-count");
const todayBalanceReportRecordCount = document.getElementById("today-balance-report-record-count");
const todayBalanceReportList = document.getElementById("today-balance-report-list");
let todayBalanceReportLoading = false;
let todayBalanceReportReady = false;
const metersHomeButton = document.getElementById("meters-home");
const metersMonthInput = document.getElementById("meters-month");
const metersTariffsOpenButton = document.getElementById("meters-tariffs-open");
const metersAddOpenButton = document.getElementById("meters-add-open");
const metersServiceSummaries = document.getElementById("meters-service-summaries");
const metersMonthTotal = document.getElementById("meters-month-total");
const metersMonthProgress = document.getElementById("meters-month-progress");
const metersSearchInput = document.getElementById("meters-search");
const metersFilters = document.getElementById("meters-filters");
const metersStatus = document.getElementById("meters-status");
const metersList = document.getElementById("meters-list");
const meterEditDialog = document.getElementById("meter-edit-dialog");
const meterEditForm = document.getElementById("meter-edit-form");
const meterDialogTitle = document.getElementById("meter-dialog-title");
const meterDialogCloseButton = document.getElementById("meter-dialog-close");
const meterDialogCancelButton = document.getElementById("meter-dialog-cancel");
const meterServiceTypeInput = document.getElementById("meter-service-type");
const meterLocationInput = document.getElementById("meter-location");
const meterSerialInput = document.getElementById("meter-serial");
const meterBaselineReadingInput = document.getElementById("meter-baseline-reading");
const meterBaselineMonthInput = document.getElementById("meter-baseline-month");
const meterBaselineFields = document.getElementById("meter-baseline-fields");
const meterActiveField = document.getElementById("meter-active-field");
const meterActiveInput = document.getElementById("meter-active");
const meterDialogStatus = document.getElementById("meter-dialog-status");
const meterTariffsDialog = document.getElementById("meter-tariffs-dialog");
const meterTariffsForm = document.getElementById("meter-tariffs-form");
const meterTariffsCloseButton = document.getElementById("meter-tariffs-close");
const meterTariffsCancelButton = document.getElementById("meter-tariffs-cancel");
const meterTariffsStatus = document.getElementById("meter-tariffs-status");
const meterTariffInputs = {
    electricity: document.getElementById("meter-tariff-electricity"),
    gas: document.getElementById("meter-tariff-gas"),
    water: document.getElementById("meter-tariff-water")
};
const issueGoodsButton = document.getElementById("issue-goods");
const issueGoodsBackButton = document.getElementById("issue-goods-back");
const issueGoodsSearchInput = document.getElementById("issue-goods-search-input");
const issueGoodsRefreshButton = document.getElementById("issue-goods-refresh");
const issueGoodsStatus = document.getElementById("issue-goods-status");
const issueGoodsList = document.getElementById("issue-goods-list");
const issueGoodsDialog = document.getElementById("issue-goods-dialog");
const issueGoodsForm = document.getElementById("issue-goods-form");
const issueGoodsSelected = document.getElementById("issue-goods-selected");
const issueGoodsQuantityInput = document.getElementById("issue-goods-quantity");
const issueGoodsQuantityField = document.getElementById("issue-goods-quantity-field");
const issueGoodsDepartmentInput = document.getElementById("issue-goods-department");
const issueGoodsRecipientInput = document.getElementById("issue-goods-recipient");
const issueGoodsPurposeInput = document.getElementById("issue-goods-purpose");
const issueGoodsDateInput = document.getElementById("issue-goods-date");
const issueGoodsFormStatus = document.getElementById("issue-goods-form-status");
const issueGoodsSubmitButton = document.getElementById("issue-goods-submit");
const issueGoodsApiUrl = window.APP_CONFIG?.marayWaterApiUrl || "";
const barcodeCameraCard = document.querySelector(".barcode-camera-card");
const barcodeCameraStatus = document.getElementById("barcode-camera-status");
const barcodeScanError = document.getElementById("barcode-scan-error");
const barcodeScanResult = document.getElementById("barcode-scan-result");
const barcodeScanAgainButton = document.getElementById("barcode-scan-again");
const barcodeBackHomeButton = document.getElementById("barcode-back-home");
const barcodeIssueCartElement = document.getElementById("barcode-issue-cart");
const barcodeIssueCartList = document.getElementById("barcode-issue-cart-list");
const barcodeIssueCartCount = document.getElementById("barcode-issue-cart-count");
const barcodeIssueCartTotal = document.getElementById("barcode-issue-cart-total");
const barcodeIssueCartSubmitButton = document.getElementById("barcode-issue-cart-submit");
const barcodeIssueCartClearButton = document.getElementById("barcode-issue-cart-clear");
const barcodeReceiptDialog = document.getElementById("barcode-receipt-dialog");
const barcodeReceiptForm = document.getElementById("barcode-receipt-form");
const barcodeReceiptTitle = document.getElementById("barcode-receipt-title");
const barcodeReceiptCodeValue = document.getElementById("barcode-receipt-code-value");
const barcodeProductNameInput = document.getElementById("barcode-product-name");
const barcodeProductUnitInput = document.getElementById("barcode-product-unit");
const barcodeReceiptTypeInput = document.getElementById("barcode-receipt-type");
const barcodeSupplierInput = document.getElementById("barcode-supplier");
const barcodeReceiptDateInput = document.getElementById("barcode-receipt-date");
const barcodeReceiptQuantityInput = document.getElementById("barcode-receipt-quantity");
const barcodeReceiptUnitPriceInput = document.getElementById("barcode-receipt-unit-price");
const barcodeReceiptTotal = document.getElementById("barcode-receipt-total");
const barcodeReceiptNote = document.getElementById("barcode-receipt-note");
const barcodeReceiptStatus = document.getElementById("barcode-receipt-status");
const barcodeReceiptSubmitButton = document.getElementById("barcode-receipt-submit");
const barcodeReceiptCloseButton = document.getElementById("barcode-receipt-close");
const barcodeReceiptCancelButton = document.getElementById("barcode-receipt-cancel");
const barcodeManualForm = document.getElementById("barcode-manual-form");
const barcodeManualCode = document.getElementById("barcode-manual-code");
let barcodeLookupSequence = 0;
const issueGoodsDialogCloseButton = document.getElementById("issue-goods-dialog-close");
const issueGoodsCancelButton = document.getElementById("issue-goods-cancel");
const actionToast = document.getElementById("action-toast");
let actionToastTimer;
const scanError = document.getElementById("scan-error");
const scanCameraStatus = document.getElementById("scan-camera-status");
const dataStatus = document.getElementById("data-status");
const menuToggle = document.getElementById("menu-toggle");
const loginPlaceholder = document.getElementById("login-placeholder");
const accountControl = document.getElementById("account-control");
const accountLogoutMenu = document.getElementById("account-logout-menu");
const accountLogoutButton = document.getElementById("account-logout-button");
const appMenu = document.getElementById("app-menu");
const menuBackdrop = document.getElementById("menu-backdrop");
const mobileBottomNav = document.getElementById("mobile-bottom-nav");
const themeToggle = document.getElementById("theme-toggle");
const themeToggleIcon = themeToggle?.querySelector(".theme-toggle-icon");
const desktopSidebarQuery = window.matchMedia("(min-width: 1200px)");
const accountLoginForm = document.getElementById("account-login-form");
const accountNameField = document.getElementById("account-name-field");
const accountNameInput = document.getElementById("account-name");
const accountEmailInput = document.getElementById("account-email");
const accountPasswordInput = document.getElementById("account-password");
const accountDialogTitle = document.getElementById("account-dialog-title");
const accountDialogDescription = document.getElementById("account-dialog-description");
const accountLoginFootnote = document.getElementById("account-login-footnote");
const accountModeToggle = document.getElementById("account-mode-toggle");
const accountLoginError = document.getElementById("account-login-error");
const currentAvatarElement = document.getElementById("account-current-avatar");
const loginPlaceholderLabel = document.getElementById("login-placeholder-label");
const homeRotatingCards = Array.from(document.querySelectorAll(".home-lists-grid > section"));
let homeCardRotationIndex = 0;
let homeCardRotationTimer = null;

function applyTheme(theme) {
    const normalizedTheme = theme === "dark" ? "dark" : "light";
    document.body.dataset.theme = normalizedTheme;
    const darkMode = normalizedTheme === "dark";
    if (themeToggle) {
        themeToggle.setAttribute("aria-pressed", String(darkMode));
        themeToggle.setAttribute("aria-label", darkMode ? "Açıq rejimə keç" : "Tünd rejimə keç");
        themeToggle.title = darkMode ? "Açıq rejimə keç" : "Tünd rejimə keç";
    }
    if (themeToggleIcon) themeToggleIcon.textContent = darkMode ? "☀" : "☾";
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", darkMode ? "#111214" : "#f4f5f6");
}

let savedTheme = "dark";
try { savedTheme = localStorage.getItem("liman-theme-mode-v2") || "dark"; } catch (_) {}
applyTheme(savedTheme);
themeToggle?.addEventListener("click", () => {
    const nextTheme = document.body.dataset.theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try { localStorage.setItem("liman-theme-mode-v2", nextTheme); } catch (_) {}
});

function syncMenuLayout() {
    const desktopSidebar = desktopSidebarQuery.matches;
    appMenu.hidden = !desktopSidebar;
    menuBackdrop.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menyunu aç");
    document.getElementById("mobile-bottom-more")?.setAttribute("aria-expanded", "false");
    if (document.body.classList.contains("home-screen")) startHomeCardRotation();
}
syncMenuLayout();
if (desktopSidebarQuery.addEventListener) desktopSidebarQuery.addEventListener("change", syncMenuLayout);
else desktopSidebarQuery.addListener(syncMenuLayout);

function activateHomeCard(index) {
    homeCardRotationIndex = index;
    homeRotatingCards.forEach((card, cardIndex) => {
        const active = cardIndex === index;
        card.classList.toggle("home-card-active", active);
        card.setAttribute("aria-hidden", String(!active));
        card.inert = !active;
    });
}

function stopHomeCardRotation() {
    if (homeCardRotationTimer !== null) {
        clearTimeout(homeCardRotationTimer);
        homeCardRotationTimer = null;
    }
}

function scheduleHomeCardRotation() {
    if (homeRotatingCards.length < 2 || !document.body.classList.contains("home-screen")) return;
    const activeDuration = homeCardRotationIndex === 0 ? 10000 : 5000;
    homeCardRotationTimer = window.setTimeout(() => {
        activateHomeCard((homeCardRotationIndex + 1) % homeRotatingCards.length);
        scheduleHomeCardRotation();
    }, activeDuration);
}

function startHomeCardRotation() {
    stopHomeCardRotation();
    if (!homeRotatingCards.length) return;
    activateHomeCard(0);
    scheduleHomeCardRotation();
}

document.body.classList.add("home-screen");
startHomeCardRotation();

// Tətbiq daxilində mətnin seçilib köçürülməsini və kontekst menyusunu bağla.
["copy", "cut", "contextmenu", "selectstart", "dragstart"].forEach(eventName => {
    document.addEventListener(eventName, event => event.preventDefault());
});

function closeMenu() {
    appMenu.hidden = !desktopSidebarQuery.matches;
    menuBackdrop.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menyunu aç");
    document.getElementById("mobile-bottom-more")?.setAttribute("aria-expanded", "false");
}

function showActionToast(message) {
    actionToast.textContent = message;
    actionToast.hidden = false;
    clearTimeout(actionToastTimer);
    actionToastTimer = setTimeout(() => {
        actionToast.hidden = true;
    }, 2600);
}

function updateAccountButton(user = null, avatar = "box", profileName = "") {
    const accountName = user
        ? String(profileName || user.displayName || user.email?.split("@")[0] || "Hesabım").trim()
        : "Daxil ol";
    loginPlaceholderLabel.textContent = accountName;
    loginPlaceholder.classList.toggle("is-signed-in", Boolean(user));
    renderProfileAvatar(currentAvatarElement, avatar);
    currentAvatarElement.hidden = !user;
    closeAccountLogoutMenu();
}

function closeAccountLogoutMenu() {
    accountLogoutMenu.hidden = true;
    loginPlaceholder.setAttribute("aria-expanded", "false");
}

function renderProfileAvatar(container, avatar) {
    if (!container) return;
    const details = profileAvatars[avatar] || profileAvatars.box;
    const fallback = document.createElement("span");
    fallback.className = "profile-avatar-fallback";
    fallback.textContent = details.fallback;
    const image = document.createElement("img");
    image.src = details.src;
    image.alt = "";
    image.addEventListener("load", () => { fallback.hidden = true; }, { once: true });
    image.addEventListener("error", () => { image.hidden = true; }, { once: true });
    container.replaceChildren(fallback, image);
}

accountAvatarOptions.querySelectorAll("[data-account-avatar]").forEach(button => {
    renderProfileAvatar(button.querySelector(".account-avatar-image"), button.dataset.accountAvatar);
});
renderProfileAvatar(accountAvatarPickerPreview, "box");

function openAccountPage(mode = "login") {
    scanHandled = false;
    void stopScanner();
    closeMenu();
    setAccountDialogMode(mode);
    accountLoginError.hidden = true;
    showView("account");
}

menuToggle.addEventListener("click", function () {
    if (desktopSidebarQuery.matches) return;
    const opening = appMenu.hidden;
    appMenu.hidden = !opening;
    menuBackdrop.hidden = !opening;
    menuToggle.setAttribute("aria-expanded", String(opening));
    menuToggle.setAttribute("aria-label", opening ? "Menyunu bağla" : "Menyunu aç");
    document.getElementById("mobile-bottom-more")?.setAttribute("aria-expanded", String(opening));
});

menuBackdrop.addEventListener("click", closeMenu);

appMenu.addEventListener("click", function (event) {
    const actionButton = event.target.closest("[data-menu-action-target]");
    if (actionButton) {
        const target = document.getElementById(actionButton.dataset.menuActionTarget);
        closeMenu();
        target?.click();
        return;
    }

    const inactiveButton = event.target.closest("[data-menu-inactive]");
    if (inactiveButton) {
        closeMenu();
        showActionToast(`${inactiveButton.dataset.menuInactive} bölməsi hələ aktiv deyil.`);
        return;
    }

    const button = event.target.closest("[data-menu-view]");
    if (!button) return;
    scanHandled = false;
    void stopScanner();
    const targetView = button.dataset.menuView;
    if (targetView === "reminders" && !currentAuthUser) {
        closeMenu();
        openAccountPage("login");
        showActionToast("Xatırlatmalar üçün hesabınıza daxil olun.");
        return;
    }
    if (targetView === "approvals" && currentAuthUser?.uid !== LIMAN_ADMIN_UID) {
        closeMenu();
        showActionToast("Bu bölmə yalnız administrator üçündür.");
        return;
    }
    if (targetView === "monthly-report") {
        openMonthlyReportPage("home");
        return;
    }
    showView(targetView);
    closeMenu();
    if (targetView === "distribution") loadDistributionJournal();
    if (targetView === "area-measurement") renderAreaMeasurements();
    if (targetView === "reminders") renderReminders();
    if (targetView === "approvals") void loadRegistrationRequests();
});

const mobileScanButton = mobileBottomNav?.querySelector('[data-mobile-nav-view="scan"]');
let mobileScanPointerStart = null;

function mobileScanDragDistance() {
    return Math.min((8 * 96) / 2.54, window.innerHeight * 0.45);
}

function resetMobileScanDrag() {
    mobileScanButton?.classList.remove("is-scan-held");
    mobileScanButton?.classList.remove("is-being-dragged");
    mobileScanButton?.classList.remove("is-scan-ready");
    mobileScanButton?.style.removeProperty("--scan-drag-y");
}

mobileScanButton?.addEventListener("pointerdown", event => {
    if (window.matchMedia("(min-width: 900px)").matches || (event.pointerType === "mouse" && event.button !== 0)) return;
    mobileScanPointerStart = { pointerId: event.pointerId, y: event.clientY };
    mobileScanButton.classList.add("is-scan-held");
    try { mobileScanButton.setPointerCapture(event.pointerId); } catch (_) {}
});

mobileScanButton?.addEventListener("pointermove", event => {
    const start = mobileScanPointerStart;
    if (!start || start.pointerId !== event.pointerId) return;
    const upwardDistance = start.y - event.clientY;
    if (upwardDistance < 8) {
        mobileScanButton.classList.remove("is-being-dragged", "is-scan-ready");
        mobileScanButton.style.removeProperty("--scan-drag-y");
        return;
    }
    mobileScanButton.classList.add("is-being-dragged");
    mobileScanButton.style.setProperty("--scan-drag-y", `${-Math.min(upwardDistance, mobileScanDragDistance())}px`);
    mobileScanButton.classList.toggle("is-scan-ready", upwardDistance >= mobileScanDragDistance());
});

mobileScanButton?.addEventListener("pointerup", event => {
    const start = mobileScanPointerStart;
    mobileScanPointerStart = null;
    if (!start || start.pointerId !== event.pointerId) return;
    const upwardDistance = start.y - event.clientY;
    resetMobileScanDrag();
    if (upwardDistance >= mobileScanDragDistance()) {
        document.getElementById(mobileScanButton.dataset.mobileMenuActionTarget)?.click();
    }
});

mobileScanButton?.addEventListener("pointercancel", () => {
    mobileScanPointerStart = null;
    resetMobileScanDrag();
});

mobileBottomNav?.addEventListener("click", function (event) {
    const button = event.target.closest("button");
    if (!button) return;
    event.stopPropagation();
    if (button === mobileScanButton) return;
    if (button.id === "mobile-bottom-more") {
        menuToggle.click();
        return;
    }
    const view = button.dataset.mobileMenuView;
    if (view) {
        appMenu.querySelector(`[data-menu-view="${view}"]`)?.click();
        return;
    }
    const target = document.getElementById(button.dataset.mobileMenuActionTarget || "");
    target?.click();
});

document.addEventListener("click", function (event) {
    if (!event.target.closest(".app-menu-wrap")) closeMenu();
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMenu();
});

function enableFuelOilFallback() {
    const open = document.getElementById("home-fuel-oil");
    const home = document.getElementById("fuel-oil-home");
    const movementPanel = document.getElementById("fuel-oil-movements-panel");
    const actPanel = document.getElementById("fuel-oil-act-panel");
    if (!open || !home || !movementPanel || !actPanel || open.dataset.fallbackReady) return;
    open.dataset.fallbackReady = "true";
    open.addEventListener("click", () => {
        closeMenu();
        showView("fuel-oil");
    });
    home.addEventListener("click", () => void returnHome());
    document.querySelectorAll("[data-fuel-oil-tab]").forEach(tab => {
        tab.addEventListener("click", () => {
            const showAct = tab.dataset.fuelOilTab === "act";
            movementPanel.hidden = showAct;
            actPanel.hidden = !showAct;
            document.querySelectorAll("[data-fuel-oil-tab]").forEach(button => {
                button.setAttribute("aria-selected", String(button === tab));
            });
        });
    });
    const message = "fuel-oil.js faylı yüklənmədi. Qalıq və akt əməliyyatları üçün faylı layihəyə əlavə edin.";
    document.getElementById("fuel-oil-stock-list").textContent = message;
    document.getElementById("fuel-oil-movement-status").textContent = message;
    document.getElementById("fuel-oil-act-status").textContent = message;
    document.getElementById("fuel-oil-next-act-number").textContent = "—";
    const history = document.getElementById("fuel-oil-history");
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 5;
    cell.textContent = "Qeydlər yüklənmədi.";
    row.appendChild(cell);
    history.replaceChildren(row);
    document.querySelectorAll("#fuel-oil-movement-form input, #fuel-oil-movement-form select, #fuel-oil-movement-form button, #fuel-oil-act-panel input, #fuel-oil-generate-act")
        .forEach(control => { control.disabled = true; });
}

function showView(view) {
    document.title = view === "english-practice" ? "Word Shuffle" : "Liman Anbarı";
    if (view === "approvals" && currentAuthUser?.uid !== LIMAN_ADMIN_UID) view = "home";
    appMenu?.querySelectorAll("[data-menu-view]").forEach(button => {
        if (button.dataset.menuView === view) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });
    const mobileNavView = view === "barcode" ? "scan" : view;
    mobileBottomNav?.querySelectorAll("[data-mobile-nav-view]").forEach(button => {
        const active = button.dataset.mobileNavView === mobileNavView;
        button.classList.toggle("is-active", active);
        if (active) button.setAttribute("aria-current", "page");
        else button.removeAttribute("aria-current");
    });
    if (view === "barcode") void stopScanner();
    else void stopBarcodeScanner();
    document.body.classList.toggle("home-screen", view === "home");
    if (view === "home") {
        startHomeCardRotation();
        window.refreshFuelOilDashboardUsage?.();
    }
    else stopHomeCardRotation();
    document.body.classList.toggle("scan-screen", view === "scan");
    document.body.classList.toggle("barcode-screen", view === "barcode");
    document.body.classList.toggle("distribution-screen", view === "distribution");
    document.body.classList.toggle("issue-goods-screen", view === "issue-goods");
    document.body.classList.toggle("area-measurement-screen", view === "area-measurement");
    document.body.classList.toggle("meters-screen", view === "meters");
    const publicAreaView = view === "area-measurement" && !currentAuthUser;
    document.body.classList.toggle("area-public-view", publicAreaView);
    if (areaPageDescription) {
        areaPageDescription.textContent = currentAuthUser
            ? "Ölçüləri və neçə gündür yığıldığını yazın. Sahə və gün sayı avtomatik hesablansın."
            : "Sahə qeydlərinə baxış. Ölçü əlavə etmək və silmək üçün təsdiqlənmiş hesabla daxil olun.";
    }
    document.body.classList.toggle("maray-water-screen", view === "maray-water");
    document.body.classList.toggle("area-count-screen", view === "area-count");
    document.body.classList.toggle("warehouse-plan-screen", view === "warehouse-plan");
    document.body.classList.toggle("monthly-report-screen", view === "monthly-report" || view === "distribution-monthly-report" || view === "today-balance-report");
    document.body.classList.toggle("reminders-screen", view === "reminders");
    document.body.classList.toggle("about-screen", view === "about");
    document.body.classList.toggle("approval-screen", view === "approvals");
    document.body.classList.toggle("account-screen", view === "account");
    document.body.classList.toggle("english-practice-screen", view === "english-practice");
    document.body.classList.toggle("fuel-oil-screen", view === "fuel-oil");
    homeView.hidden = view !== "home";
    scanView.hidden = view !== "scan";
    barcodeView.hidden = view !== "barcode";
    resultView.hidden = view !== "result";
    distributionView.hidden = view !== "distribution";
    issueGoodsView.hidden = view !== "issue-goods";
    areaMeasurementView.hidden = view !== "area-measurement";
    metersView.hidden = view !== "meters";
    marayWaterView.hidden = view !== "maray-water";
    areaCountView.hidden = view !== "area-count";
    warehousePlanView.hidden = view !== "warehouse-plan";
    monthlyReportView.hidden = view !== "monthly-report";
    distributionMonthlyReportView.hidden = view !== "distribution-monthly-report";
    todayBalanceReportView.hidden = view !== "today-balance-report";
    fuelOilView.hidden = view !== "fuel-oil";
    remindersView.hidden = view !== "reminders";
    approvalView.hidden = view !== "approvals";
    accountView.hidden = view !== "account";
    englishPracticeView.hidden = view !== "english-practice";
    aboutView.hidden = view !== "about";
    dataStatus.hidden = true;
    if (view === "area-measurement") {
        enqueueAreaCloudTask(synchronizeAreaMeasurementsOnStart);
    }
    if (view === "home" && currentAuthUser?.uid === LIMAN_ADMIN_UID) {
        void loadDashboardStockValue();
    }
}

function initializeFirebaseAccount() {
    const config = window.APP_CONFIG?.firebaseConfig;
    if (!window.firebase || !config?.projectId) {
        updateAccountButton();
        return;
    }

    try {
        const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(config);
        firebaseAuth = firebase.auth();
        firebaseDb = firebase.firestore();
        initializeSupabaseStorageClient();
        try {
            firebaseDb.enablePersistence({ synchronizeTabs: true }).catch(error => {
                if (error.code !== "failed-precondition" && error.code !== "unimplemented") {
                    console.warn("Anbar planı üçün offline keş aktivləşmədi:", error);
                }
            });
        } catch (error) {
            console.warn("Anbar planı üçün offline keş aktivləşmədi:", error);
        }
        try { firebaseMessaging = firebase.messaging(app); } catch (_) { firebaseMessaging = null; }
        if (firebaseMessaging) firebaseMessaging.onMessage(handleForegroundPush);
        firebaseAuth.onAuthStateChanged(async user => {
            const stateVersion = ++authStateVersion;
            if (accountRegistrationInProgress) return;

            stopWarehousePlanSubscription();
            currentAuthUser = null;
            renderStockValueSummary(null);
            messageAuthPending = Boolean(user);
            resetMessageAccountState();
            if (user) setMessageDirectoryNotice("Hesab yoxlanılır…");
            pushTokenRegistered = false;
            pushTokenSyncing = false;
            pushTokenError = "";
            currentProfileAvatar = "box";
            approvalMenuLink.hidden = true;
            updateAccountButton();
            if (reminderSubscription) {
                reminderSubscription();
                reminderSubscription = null;
            }
            reminders = [];
            renderReminders();

            if (!user) {
                barcodeTopGoodsRecords = [];
                if (dashboardTopGoodsStatus) dashboardTopGoodsStatus.textContent = "Göstərici üçün tətbiq hesabına daxil olun.";
                renderTopMovingGoods("Hesaba daxil olduqdan sonra ştrix-kod məlumatı görünəcək.");
                messageAuthPending = false;
                areaMeasurementRecords = [];
                areaMeasurementsLoading = false;
                areaMeasurementsCloudLoaded = false;
                renderAreaMeasurements();
                enqueueAreaCloudTask(synchronizeAreaMeasurementsOnStart);
                showView("home");
                updateReminderPermissionState();
                void loadMonthlyExpenses();
                return;
            }

            let approvedProfile = null;
            if (user.uid === LIMAN_ADMIN_UID) {
                try {
                    const adminProfileSnapshot = await firebaseDb.collection("users").doc(user.uid).get();
                    if (stateVersion !== authStateVersion) return;
                    approvedProfile = adminProfileSnapshot.exists ? adminProfileSnapshot.data() : null;
                } catch (error) {
                    if (stateVersion !== authStateVersion) return;
                    console.warn("Administrator profili yüklənmədi", error);
                }
            } else {
                let profileSnapshot;
                try {
                    profileSnapshot = await firebaseDb.collection("users").doc(user.uid).get();
                } catch (error) {
                    if (stateVersion !== authStateVersion) return;
                    console.error("Hesab təsdiqi yoxlanmadı", error);
                    await firebaseAuth.signOut();
                    accountLoginError.textContent = "Hesab təsdiqini yoxlamaq olmadı. İnterneti yoxlayıb yenidən cəhd edin.";
                    accountLoginError.hidden = false;
                    showView("account");
                    return;
                }

                if (stateVersion !== authStateVersion) return;
                let profile = profileSnapshot.exists ? profileSnapshot.data() : null;
                if (!profile) {
                    const emailName = String(user.email || "").split("@")[0].trim();
                    const displayName = String(user.displayName || emailName || "İstifadəçi").trim().slice(0, 80);
                    try {
                        await firebaseDb.collection("users").doc(user.uid).set({
                            displayName: displayName.length >= 2 ? displayName : "İstifadəçi",
                            email: user.email || "",
                            avatar: "box",
                            status: "pending",
                            createdAt: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    } catch (error) {
                        if (stateVersion !== authStateVersion) return;
                        console.error("Hesab üçün təsdiq sorğusu yaradıla bilmədi", error);
                        await firebaseAuth.signOut();
                        accountLoginError.textContent = "Təsdiq sorğusu yaradıla bilmədi. Firebase qaydalarını yeniləyib yenidən cəhd edin.";
                        accountLoginError.hidden = false;
                        showView("account");
                        return;
                    }
                    if (stateVersion !== authStateVersion) return;
                    await firebaseAuth.signOut();
                    accountLoginError.textContent = "Hesabınızın təsdiq sorğusu göndərildi. Administrator təsdiqləyəndən sonra daxil ola bilərsiniz.";
                    accountLoginError.hidden = false;
                    showView("account");
                    updateReminderPermissionState();
                    return;
                }

                approvedProfile = profile;
                if (profile.status !== "approved") {
                    await firebaseAuth.signOut();
                    accountLoginError.textContent = profile?.status === "pending"
                        ? "Qeydiyyat sorğunuz təsdiq gözləyir. Təsdiqdən sonra bu hesabla daxil ola bilərsiniz."
                        : profile?.status === "rejected"
                            ? "Bu hesab üçün giriş təsdiqlənməyib. Administratorla əlaqə saxlayın."
                            : "Hesab profili tapılmadı. Qeydiyyat sorğusu göndərin və təsdiqi gözləyin.";
                    accountLoginError.hidden = false;
                    showView("account");
                    updateReminderPermissionState();
                    return;
                }
            }

            if (stateVersion !== authStateVersion) return;
            currentAuthUser = user;
            void loadDistributionJournal();
            void loadTopMovingBarcodeGoods();
            messageAuthPending = false;
            refreshMessageNotificationButton();
            void syncMessageDirectoryProfile(user, approvedProfile || {});
            subscribeToMessageInbox();
            if (pendingChatRecipientUid) setMessagePanelOpen(true);
            if (!messagePanel.hidden) subscribeToMessageDirectory();
            enqueueAreaCloudTask(synchronizeAreaMeasurementsOnStart);
            currentProfileAvatar = approvedProfile?.avatar || "box";
            updateAccountButton(user, currentProfileAvatar, approvedProfile?.displayName);
            approvalMenuLink.hidden = user.uid !== LIMAN_ADMIN_UID;
            showView("home");
            void loadMonthlyExpenses();
            reminders = loadReminders(user.uid);
            renderReminders();
            reminderSubscription = firebaseDb.collection("users").doc(user.uid)
                .collection("reminders").orderBy("at", "asc")
                .onSnapshot(snapshot => {
                    reminders = snapshot.docs.map(doc => {
                        const data = doc.data();
                        const rawAt = data.at?.toDate ? data.at.toDate() : new Date(data.at);
                        return { ...data, id: doc.id, at: rawAt.toISOString() };
                    });
                    saveReminders();
                    renderReminders();
                }, error => {
                    console.error("Xatırlatmalar yüklənmədi", error);
                    showActionToast("Xatırlatmaları yükləmək olmadı. İnterneti yoxlayın.");
                });
            updateReminderPermissionState();
            if ("Notification" in window && Notification.permission === "granted") {
                void syncPushToken(false).catch(error => {
                    pushTokenError = error.message || "Telefon bildiriş xidməti qoşula bilmədi.";
                    console.warn("Telefonun bildiriş açarı qeydiyyata alınmadı:", error);
                    updateReminderPermissionState();
                });
            }
        });
    } catch (error) {
        console.error("Firebase başlatma xətası", error);
        updateAccountButton();
    }
}

function initializeSupabaseStorageClient() {
    const config = window.APP_CONFIG?.supabaseStorage;
    if (!window.supabase?.createClient || !config?.url || !config?.publishableKey) {
        supabaseClient = null;
        return;
    }
    try {
        supabaseClient = window.supabase.createClient(config.url, config.publishableKey, {
            accessToken: async () => {
                const user = firebaseAuth?.currentUser;
                return user ? user.getIdToken(false) : null;
            },
            auth: {
                autoRefreshToken: false,
                persistSession: false,
                detectSessionInUrl: false
            }
        });
    } catch (error) {
        supabaseClient = null;
        console.warn("Supabase fayl yaddaşı qoşulmadı:", error);
    }
}

async function handleForegroundPush(payload) {
    const data = payload?.data || {};
    if (data.type === "chat" && !messagePanel.hidden && !messageConversationView.hidden
        && document.visibilityState === "visible" && selectedMessageProfile && currentAuthUser
        && messageChatId(currentAuthUser.uid, selectedMessageProfile.uid) === data.chatId) return;
    const title = data.title || payload?.notification?.title || "Liman Anbarı · Xatırlatma";
    const body = data.body || payload?.notification?.body || "Xatırlatma vaxtınız yaxınlaşır.";
    const appUrl = new URL("./", document.baseURI).href;
    const iconUrl = new URL("images/ikoon-192.png", document.baseURI).href;
    const tag = data.tag || `liman-reminder-${data.reminderId || Date.now()}-${data.stage || "notice"}`;

    try {
        if ("Notification" in window && Notification.permission === "granted" && "serviceWorker" in navigator) {
            const registration = await navigator.serviceWorker.ready;
            await registration.showNotification(title, {
                body,
                icon: iconUrl,
                badge: iconUrl,
                tag,
                renotify: false,
                data: { url: data.url || appUrl }
            });
            return;
        }
    } catch (error) {
        console.warn("Açıq tətbiqdə bildiriş göstərilmədi", error);
    }

    showActionToast(`⏰ ${body}`);
}

function reminderCacheKey(uid = currentAuthUser?.uid) {
    return uid ? `${reminderStorageKey}-${uid}` : `${reminderStorageKey}-guest`;
}

function loadReminders(uid = currentAuthUser?.uid) {
    if (!uid) return [];
    try {
        const saved = JSON.parse(localStorage.getItem(reminderCacheKey(uid)) || "[]");
        return Array.isArray(saved) ? saved.filter(item => item && item.id && item.title && item.at) : [];
    } catch {
        return [];
    }
}

function saveReminders() {
    if (!currentAuthUser) return false;
    try {
        localStorage.setItem(reminderCacheKey(), JSON.stringify(reminders));
        return true;
    } catch {
        showActionToast("Xatırlatmanı bu cihazda saxlamaq mümkün olmadı.");
        return false;
    }
}

function localDateTimeInputValue(date = new Date()) {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 16);
}

function setReminderDateDefault() {
    const now = new Date();
    reminderDateTimeInput.min = localDateTimeInputValue(now);
    if (!reminderDateTimeInput.value) {
        const suggested = new Date(now.getTime() + 60 * 60 * 1000);
        suggested.setSeconds(0, 0);
        reminderDateTimeInput.value = localDateTimeInputValue(suggested);
    }
}

function formatReminderDate(date) {
    return new Intl.DateTimeFormat("az-AZ", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

function formatReminderTime(date) {
    return new Intl.DateTimeFormat("az-AZ", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(date);
}

function renderReminders() {
    if (!reminderList) return;
    const now = Date.now();
    const sorted = [...reminders].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
    const activeCount = sorted.filter(item => new Date(item.at).getTime() > now).length;
    reminderCount.textContent = `${activeCount} aktiv`;
    reminderList.replaceChildren();

    if (!sorted.length) {
        const empty = document.createElement("li");
        empty.className = "reminder-empty";
        empty.textContent = "Hələ xatırlatma əlavə edilməyib.";
        reminderList.appendChild(empty);
        return;
    }

    sorted.forEach(item => {
        const eventDate = new Date(item.at);
        const eventTime = eventDate.getTime();
        if (Number.isNaN(eventTime)) return;
        const card = document.createElement("li");
        card.className = `reminder-card${eventTime <= now ? " is-past" : ""}`;

        const timeBlock = document.createElement("div");
        timeBlock.className = "reminder-time";
        const time = document.createElement("strong");
        time.textContent = formatReminderTime(eventDate);
        const date = document.createElement("span");
        date.textContent = formatReminderDate(eventDate);
        timeBlock.append(time, date);

        const copy = document.createElement("div");
        copy.className = "reminder-card-copy";
        const title = document.createElement("strong");
        title.textContent = item.title;
        const detail = document.createElement("p");
        detail.textContent = `Vaxtı: ${formatReminderDate(eventDate)} · ${formatReminderTime(eventDate)}`;
        const state = document.createElement("span");
        state.className = "reminder-card-state";
        if (eventTime <= now) state.textContent = "Vaxtı keçib";
        else state.textContent = "10 dəq və 5 dəq qalmış, vaxtında bildiriş";
        copy.append(title, detail, state);

        const remove = document.createElement("button");
        remove.className = "reminder-delete";
        remove.type = "button";
        remove.dataset.reminderDelete = item.id;
        remove.setAttribute("aria-label", `${item.title} xatırlatmasını sil`);
        remove.textContent = "×";
        card.append(timeBlock, copy, remove);
        reminderList.appendChild(card);
    });
}

function updateReminderPermissionState() {
    if (!("Notification" in window)) {
        reminderPermissionTitle.textContent = "Tətbiqdaxili xəbərdarlıq";
        reminderPermissionNote.textContent = "Bu brauzerdə telefon bildirişi dəstəklənmir; tətbiq açıq olanda ekranda xəbərdarlıq görünəcək.";
        reminderPermissionButton.textContent = "Dəstəklənmir";
        reminderPermissionButton.disabled = true;
        return;
    }

    reminderPermissionButton.disabled = !currentAuthUser;
    if (!currentAuthUser) {
        reminderPermissionTitle.textContent = "Hesaba daxil olun";
        reminderPermissionNote.textContent = "Xatırlatma bildirişlərini bu hesabla qoşmaq üçün əvvəlcə daxil olun.";
        reminderPermissionButton.textContent = "Daxil ol";
        return;
    }
    if (Notification.permission === "granted" && pushTokenRegistered) {
        reminderPermissionTitle.textContent = "Telefon bildirişləri aktivdir";
        reminderPermissionNote.textContent = "Bu cihaz qoşulub. Bildirişlər 10 dəq, 5 dəq qalmış və vaxtı çatanda gələcək.";
        reminderPermissionButton.textContent = "Qoşulub";
        reminderPermissionButton.disabled = true;
    } else if (Notification.permission === "granted") {
        reminderPermissionTitle.textContent = pushTokenSyncing ? "Telefon qoşulur…" : "Telefon hələ qoşulmayıb";
        reminderPermissionNote.textContent = pushTokenError
            ? `Qoşulma alınmadı: ${pushTokenError}`
            : "İcazə var, amma bu telefonun bildiriş bağlantısı hələ yadda saxlanmayıb.";
        reminderPermissionButton.textContent = pushTokenSyncing ? "Qoşulur…" : "Yenidən qoş";
        reminderPermissionButton.disabled = pushTokenSyncing;
    } else if (Notification.permission === "denied") {
        reminderPermissionTitle.textContent = "Bildiriş icazəsi bağlıdır";
        reminderPermissionNote.textContent = "İcazəni telefonun və ya brauzerin tətbiq ayarlarından aça bilərsiniz.";
        reminderPermissionButton.textContent = "Ayarlara baxın";
    } else {
        reminderPermissionTitle.textContent = "Telefon bildirişləri";
        reminderPermissionNote.textContent = "Bildirişlər 10 dəq, 5 dəq qalmış və vaxtı çatanda gələcək.";
        reminderPermissionButton.textContent = "İcazəni aktiv et";
    }
}

reminderForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!reminderForm.reportValidity()) return;
    if (!currentAuthUser || !firebaseDb) {
        showActionToast("Xatırlatma əlavə etmək üçün əvvəlcə hesabınıza daxil olun.");
        openAccountPage("login");
        return;
    }

    const title = reminderTitleInput.value.trim();
    const eventDate = new Date(reminderDateTimeInput.value);
    if (!title || Number.isNaN(eventDate.getTime()) || eventDate.getTime() <= Date.now()) {
        showActionToast("Xatırlatma üçün gələcək tarix və saat seçin.");
        return;
    }

    const record = {
        title,
        at: firebase.firestore.Timestamp.fromDate(eventDate),
        pushStage: -1,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    const submitButton = reminderForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
        await firebaseDb.collection("users").doc(currentAuthUser.uid).collection("reminders").add(record);
        reminderForm.reset();
        setReminderDateDefault();
        showActionToast("Xatırlatma hesabınızda yadda saxlanıldı.");
    } catch (error) {
        console.error("Xatırlatma saxlanmadı", error);
        showActionToast("Yadda saxlamaq olmadı. İnterneti yoxlayın.");
    } finally {
        submitButton.disabled = false;
    }
});

reminderList.addEventListener("click", event => {
    const button = event.target.closest("[data-reminder-delete]");
    if (!button) return;
    const item = reminders.find(reminder => reminder.id === button.dataset.reminderDelete);
    if (!item) return;
    pendingReminderDelete = item;
    pendingAreaDelete = null;
    activeAreaRecordId = null;
    areaDialogKicker.textContent = "XATIRLATMA";
    renderReminderDeleteConfirmation(item);
    if (!areaRecordDialog.open) areaRecordDialog.showModal();
});

async function syncPushToken(requestPermission = true) {
    if (!currentAuthUser || !firebaseDb) throw new Error("Hesaba daxil olun.");
    if (!firebaseMessaging || !window.APP_CONFIG?.firebaseVapidPublicKey) throw new Error("Bildiriş xidməti hazır deyil.");
    if (!("serviceWorker" in navigator)) throw new Error("Bu cihazda bildiriş xidməti dəstəklənmir.");

    pushTokenSyncing = true;
    pushTokenError = "";
    updateReminderPermissionState();
    refreshMessageNotificationButton();
    try {
        let permission = Notification.permission;
        if (permission === "default" && requestPermission) permission = await Notification.requestPermission();
        if (permission !== "granted") throw new Error(permission === "denied" ? "Bildiriş icazəsini cihaz ayarlarından açın." : "Bildiriş icazəsi verilmədi.");

        const workerUrl = new URL("firebase-messaging-sw.js", document.baseURI);
        const workerScope = new URL("./", document.baseURI).pathname;
        const registration = await navigator.serviceWorker.register(workerUrl.href, { scope: workerScope });
        await registration.update().catch(() => {});
        const token = await firebaseMessaging.getToken({
            vapidKey: window.APP_CONFIG.firebaseVapidPublicKey,
            serviceWorkerRegistration: registration
        });
        if (!token) throw new Error("Bu telefon üçün bildiriş açarı alınmadı.");

        const tokenId = await notificationTokenId(token);
        await firebaseDb.collection("users").doc(currentAuthUser.uid).collection("tokens").doc(tokenId).set({
            token,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            userAgent: navigator.userAgent.slice(0, 250)
        }, { merge: true });
        localStorage.setItem(`liman-fcm-token-id-${currentAuthUser.uid}`, tokenId);
        pushTokenRegistered = true;
    } catch (error) {
        pushTokenRegistered = false;
        pushTokenError = error.message || "Telefonun bildiriş xidməti qoşula bilmədi.";
        throw error;
    } finally {
        pushTokenSyncing = false;
        updateReminderPermissionState();
        refreshMessageNotificationButton();
    }
}

async function notificationTokenId(token) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(token));
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

async function removeCurrentDeviceToken() {
    if (!currentAuthUser || !firebaseDb) return;
    const tokenId = localStorage.getItem(`liman-fcm-token-id-${currentAuthUser.uid}`);
    if (!tokenId) return;
    await firebaseDb.collection("users").doc(currentAuthUser.uid).collection("tokens").doc(tokenId).delete();
    localStorage.removeItem(`liman-fcm-token-id-${currentAuthUser.uid}`);
}

reminderPermissionButton.addEventListener("click", async () => {
    if (!currentAuthUser) {
        openAccountPage("login");
        return;
    }
    if (!("Notification" in window)) {
        updateReminderPermissionState();
        return;
    }
    if (Notification.permission === "denied") {
        updateReminderPermissionState();
        showActionToast("Bildiriş icazəsini cihaz ayarlarından açın.");
        return;
    }
    try {
        await syncPushToken(true);
        updateReminderPermissionState();
        showActionToast("Bu cihaz xatırlatma bildirişlərinə qoşuldu.");
    } catch (error) {
        updateReminderPermissionState();
        showActionToast(error.message || "Bildiriş icazəsini aktiv etmək mümkün olmadı.");
    }
});

function initializeReminders() {
    setReminderDateDefault();
    updateReminderPermissionState();
    renderReminders();
}

function localDateInputValue(date = new Date()) {
    const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return localDate.toISOString().slice(0, 10);
}

function parseMeasurementNumber(value) {
    const normalized = String(value ?? "").trim().replace(/\s/g, "").replace(",", ".");
    if (!normalized) return 0;
    return Number(normalized);
}

function formatMeasurementNumber(value) {
    return new Intl.NumberFormat("az-AZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
}

function formatMeasurementDate(value) {
    const [year, month, day] = String(value || "").split("-").map(Number);
    if (!year || !month || !day) return "Tarix qeyd edilməyib";
    return new Date(year, month - 1, day).toLocaleDateString("az-AZ", { day: "2-digit", month: "short", year: "numeric" });
}

function currentAccumulationDays(area) {
    const initialDays = Math.floor(Number(area?.initialDays) || 0);
    if (initialDays < 1) return 0;
    const [year, month, day] = String(area.daysCountedOn || "").split("-").map(Number);
    if (!year || !month || !day) return initialDays;
    const countedOn = new Date(year, month - 1, day);
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return initialDays + Math.max(0, Math.floor((todayStart - countedOn) / 86400000));
}

function formatAccumulationDays(area) {
    const days = currentAccumulationDays(area);
    return days ? `${days} gündür yığılır` : "Yığılma günü qeyd edilməyib";
}

function createAreaMeasurementBlock(index, area = {}) {
    const block = document.createElement("section");
    block.className = "area-measurement-block";
    block.dataset.areaBlock = "";

    const heading = document.createElement("div");
    heading.className = "area-measurement-block-heading";
    const title = document.createElement("strong");
    title.className = "area-measurement-block-title";
    title.textContent = `SAHƏ ${index + 1}`;
    heading.appendChild(title);

    if (index > 0) {
        const removeButton = document.createElement("button");
        removeButton.className = "area-remove-measurement";
        removeButton.type = "button";
        removeButton.dataset.removeArea = "";
        removeButton.setAttribute("aria-label", `Sahə ${index + 1} sətrini sil`);
        removeButton.textContent = "Sil";
        heading.appendChild(removeButton);
    }

    const fields = document.createElement("div");
    fields.className = "area-measurement-fields";

    const createField = (caption, key, placeholder) => {
        const label = document.createElement("label");
        label.className = `area-field${key === "location" || key === "initialDays" ? " area-field-full" : ""}`;
        const text = document.createElement("span");
        text.textContent = caption;
        const input = document.createElement("input");
        input.type = key === "initialDays" ? "number" : "text";
        input.inputMode = key === "location" ? "text" : key === "initialDays" ? "numeric" : "decimal";
        input.autocomplete = "off";
        if (key === "initialDays") {
            input.min = "1";
            input.max = "99999";
            input.step = "1";
        } else input.maxLength = key === "location" ? 100 : 24;
        input.placeholder = placeholder;
        input.required = true;
        input.dataset.areaValue = key;
        if (key === "location") input.value = area.location || "";
        else if (key === "initialDays") input.value = area.initialDays == null ? "1" : String(area.initialDays);
        else input.value = area[key] == null ? "" : String(area[key]).replace(".", ",");
        label.append(text, input);
        if (key === "initialDays") {
            const hint = document.createElement("small");
            hint.textContent = "Məsələn, 2 yazın; sabah 3 olacaq.";
            label.appendChild(hint);
        }
        return label;
    };

    fields.append(
        createField("Yer / zona", "location", "Məsələn, Açıq sahə A"),
        createField("Uzunluq (m)", "length", "Məsələn, 12,5"),
        createField("En (m)", "width", "Məsələn, 8"),
        createField("Neçə gündür yığılır?", "initialDays", "Məsələn, 2")
    );

    const calculation = document.createElement("div");
    calculation.className = "area-section-calculation";
    const calculationLabel = document.createElement("span");
    calculationLabel.textContent = "Bu sahənin ölçüsü";
    const calculationValue = document.createElement("output");
    calculationValue.dataset.areaOutput = "";
    calculationValue.textContent = `${formatMeasurementNumber(area.area || 0)} m²`;
    calculation.append(calculationLabel, calculationValue);

    block.append(heading, fields, calculation);
    return block;
}

function updateAreaBlockNumbers() {
    [...areaMeasurementList.querySelectorAll("[data-area-block]")].forEach((block, index) => {
        const title = block.querySelector(".area-measurement-block-title");
        title.textContent = `SAHƏ ${index + 1}`;
        const removeButton = block.querySelector("[data-remove-area]");
        if (removeButton) removeButton.setAttribute("aria-label", `Sahə ${index + 1} sətrini sil`);
    });
}

function updateAreaCalculation() {
    let totalArea = 0;
    areaMeasurementList.querySelectorAll("[data-area-block]").forEach(block => {
        const length = parseMeasurementNumber(block.querySelector('[data-area-value="length"]').value);
        const width = parseMeasurementNumber(block.querySelector('[data-area-value="width"]').value);
        const area = Number.isFinite(length) && Number.isFinite(width) && length > 0 && width > 0 ? length * width : 0;
        block.querySelector("[data-area-output]").textContent = `${formatMeasurementNumber(area)} m²`;
        totalArea += area;
    });
    areaCalculatedValue.textContent = `${formatMeasurementNumber(totalArea)} m²`;
}

function getAreaMeasurementValues() {
    return [...areaMeasurementList.querySelectorAll("[data-area-block]")].map(block => ({
        location: block.querySelector('[data-area-value="location"]').value.trim(),
        length: parseMeasurementNumber(block.querySelector('[data-area-value="length"]').value),
        width: parseMeasurementNumber(block.querySelector('[data-area-value="width"]').value),
        initialDays: Math.floor(parseMeasurementNumber(block.querySelector('[data-area-value="initialDays"]').value))
    }));
}

function renderAreaMeasurements() {
    renderLongestStoredAreas();
    areaRecordList.replaceChildren();
    const totalArea = areaMeasurementRecords.reduce((sum, record) => sum + (Number(record.area) || 0), 0);
    areaRecordCount.textContent = `${areaMeasurementRecords.length} qeyd`;
    areaTotalValue.textContent = `${formatMeasurementNumber(totalArea)} m²`;

    if (areaMeasurementRecords.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "area-empty";
        emptyItem.textContent = areaMeasurementsLoading
            ? "Google Sheets-dən qeydlər yüklənir…"
            : areaMeasurementsCloudLoaded
                ? "Google Sheets-də hələ ölçü qeydi yoxdur."
                : "Sahə qeydlərini yükləmək olmadı. Yenidən cəhd edin.";
        areaRecordList.appendChild(emptyItem);
        return;
    }

    areaMeasurementRecords.forEach(record => {
        const item = document.createElement("li");
        item.className = "area-record-card";
        const openButton = document.createElement("button");
        openButton.className = "area-record-open";
        openButton.type = "button";
        openButton.dataset.openRecord = record.id;
        openButton.setAttribute("aria-label", `${record.company}, ${formatMeasurementNumber(record.area)} kvadratmetr, ətraflı bax`);

        const top = document.createElement("div");
        top.className = "area-record-top";
        const company = document.createElement("strong");
        company.className = "area-record-company";
        company.textContent = record.company;
        const area = document.createElement("span");
        area.className = "area-record-measure";
        area.textContent = `${formatMeasurementNumber(record.area)} m²`;
        top.append(company, area);

        const vessel = document.createElement("p");
        vessel.className = "area-record-vessel";
        vessel.textContent = `Gəmi: ${record.vessel}`;

        const details = document.createElement("div");
        details.className = "area-record-open-footer";
        const date = document.createElement("time");
        date.dateTime = record.date || "";
        date.textContent = formatMeasurementDate(record.date);
        const areas = Array.isArray(record.areas) && record.areas.length
            ? record.areas
            : [{ location: "Sahə 1", length: record.length, width: record.width, area: record.area }];
        const areaCount = document.createElement("span");
        areaCount.textContent = `${areas.length} sahə`;
        const openLabel = document.createElement("span");
        openLabel.className = "area-record-open-label";
        openLabel.textContent = "Ətraflı bax  ›";
        details.append(date, areaCount, openLabel);
        openButton.append(top, vessel, details);
        item.appendChild(openButton);
        areaRecordList.appendChild(item);
    });
}

function getAreaRecordById(recordId) {
    return areaMeasurementRecords.find(record => record.id === recordId);
}

function renderAreaRecordDetails(record) {
    if (!record) return;
    areaRecordDialogContent.replaceChildren();

    const heading = document.createElement("div");
    heading.className = "area-dialog-title-block";
    const title = document.createElement("h2");
    title.id = "area-dialog-title";
    title.textContent = record.company;
    const vessel = document.createElement("p");
    vessel.textContent = record.vessel ? `Gəmi: ${record.vessel}` : "Gəmi adı qeyd edilməyib";
    heading.append(title, vessel);
    areaRecordDialogContent.appendChild(heading);

    const total = document.createElement("div");
    total.className = "area-dialog-total";
    const totalLabel = document.createElement("span");
    totalLabel.textContent = "ÜMUMİ SAHƏ";
    const totalValue = document.createElement("strong");
    totalValue.textContent = `${formatMeasurementNumber(record.area)} m²`;
    total.append(totalLabel, totalValue);
    areaRecordDialogContent.appendChild(total);

    const date = document.createElement("p");
    date.className = "area-dialog-date";
    date.textContent = formatMeasurementDate(record.date);
    areaRecordDialogContent.appendChild(date);

    const sectionHeading = document.createElement("h3");
    sectionHeading.className = "area-dialog-section-heading";
    sectionHeading.textContent = "Ölçülən sahələr";
    areaRecordDialogContent.appendChild(sectionHeading);

    const areaList = document.createElement("div");
    areaList.className = "area-dialog-area-list";
    const areas = Array.isArray(record.areas) && record.areas.length
        ? record.areas
        : [{ location: "Sahə 1", length: record.length, width: record.width, area: record.area }];
    areas.forEach((measurement, index) => {
        const areaCard = document.createElement("article");
        areaCard.className = "area-dialog-area-card";
        const areaCardHeader = document.createElement("div");
        areaCardHeader.className = "area-dialog-area-header";
        const location = document.createElement("strong");
        location.textContent = measurement.location || `Sahə ${index + 1}`;
        const areaValue = document.createElement("span");
        areaValue.textContent = `${formatMeasurementNumber(measurement.area ?? (Number(measurement.length) * Number(measurement.width)))} m²`;
        areaCardHeader.append(location, areaValue);

        const dimensions = document.createElement("p");
        dimensions.textContent = `${formatMeasurementNumber(measurement.length)} m × ${formatMeasurementNumber(measurement.width)} m`;
        areaCard.append(areaCardHeader, dimensions);

        const age = document.createElement("p");
        age.className = "area-dialog-area-age";
        age.dataset.areaAgeIndex = String(index);
        age.textContent = formatAccumulationDays(measurement);
        areaCard.appendChild(age);

        if (currentAuthUser) {
            const deleteAreaButton = document.createElement("button");
            deleteAreaButton.className = "area-dialog-area-delete";
            deleteAreaButton.type = "button";
            deleteAreaButton.dataset.deleteDialogArea = String(index);
            deleteAreaButton.textContent = "Bu sahəni sil";
            areaCard.appendChild(deleteAreaButton);
        }
        areaList.appendChild(areaCard);
    });
    areaRecordDialogContent.appendChild(areaList);

    if (record.note) {
        const note = document.createElement("p");
        note.className = "area-dialog-note";
        note.textContent = record.note;
        areaRecordDialogContent.appendChild(note);
    }

    const actions = document.createElement("div");
    actions.className = "area-dialog-actions";
    const closeButton = document.createElement("button");
    closeButton.className = "area-dialog-secondary";
    closeButton.type = "button";
    closeButton.dataset.closeAreaDialog = "";
    closeButton.textContent = "Bağla";
    if (currentAuthUser) {
        const deleteRecordButton = document.createElement("button");
        deleteRecordButton.className = "area-dialog-delete-record";
        deleteRecordButton.type = "button";
        deleteRecordButton.dataset.deleteDialogRecord = "";
        deleteRecordButton.textContent = "Bütün qeydi sil";
        actions.append(deleteRecordButton);
    }
    actions.append(closeButton);
    areaRecordDialogContent.appendChild(actions);
}

function refreshAreaAgeLabels() {
    if (!activeAreaRecordId) return;
    const record = getAreaRecordById(activeAreaRecordId);
    if (!record) return;
    areaRecordDialogContent.querySelectorAll("[data-area-age-index]").forEach(label => {
        const area = record.areas?.[Number(label.dataset.areaAgeIndex)];
        if (area) label.textContent = formatAccumulationDays(area);
    });
}

function renderAreaDeleteConfirmation(scope) {
    areaRecordDialogContent.replaceChildren();
    const confirmation = document.createElement("div");
    confirmation.className = "area-delete-confirmation";
    const icon = document.createElement("span");
    icon.className = "area-delete-confirmation-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "!";
    const title = document.createElement("h2");
    title.id = "area-dialog-title";
    title.textContent = "Silmək istəyirsiniz?";
    const message = document.createElement("p");
    message.textContent = scope.type === "record"
        ? `${scope.record.company} qeydi və bütün sahələri silinəcək.`
        : `${scope.area.location || "Seçilmiş sahə"} ölçüsü silinəcək${scope.isLastArea ? " və qeydin özü də silinəcək" : ""}.`;
    const actions = document.createElement("div");
    actions.className = "area-dialog-actions area-delete-confirmation-actions";
    const cancelButton = document.createElement("button");
    cancelButton.className = "area-dialog-secondary";
    cancelButton.type = "button";
    cancelButton.dataset.cancelAreaDelete = "";
    cancelButton.textContent = "Ləğv et";
    const confirmButton = document.createElement("button");
    confirmButton.className = "area-dialog-delete-record";
    confirmButton.type = "button";
    confirmButton.dataset.confirmAreaDelete = "";
    confirmButton.textContent = "Bəli, sil";
    actions.append(cancelButton, confirmButton);
    confirmation.append(icon, title, message, actions);
    areaRecordDialogContent.appendChild(confirmation);
}

function renderReminderDeleteConfirmation(item) {
    areaRecordDialogContent.replaceChildren();
    const confirmation = document.createElement("div");
    confirmation.className = "area-delete-confirmation";
    const icon = document.createElement("span");
    icon.className = "area-delete-confirmation-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "!";
    const title = document.createElement("h2");
    title.id = "area-dialog-title";
    title.textContent = "Xatırlatma silinsin?";
    const message = document.createElement("p");
    message.textContent = `“${item.title}” xatırlatması hesabınızdan silinəcək.`;
    const actions = document.createElement("div");
    actions.className = "area-dialog-actions area-delete-confirmation-actions";
    const cancelButton = document.createElement("button");
    cancelButton.className = "area-dialog-secondary";
    cancelButton.type = "button";
    cancelButton.dataset.cancelReminderDelete = "";
    cancelButton.textContent = "Ləğv et";
    const confirmButton = document.createElement("button");
    confirmButton.className = "area-dialog-delete-record";
    confirmButton.type = "button";
    confirmButton.dataset.confirmReminderDelete = "";
    confirmButton.textContent = "Bəli, sil";
    actions.append(cancelButton, confirmButton);
    confirmation.append(icon, title, message, actions);
    areaRecordDialogContent.appendChild(confirmation);
}

function renderMarayWaterDeleteConfirmation(record) {
    areaRecordDialogContent.replaceChildren();
    const confirmation = document.createElement("div");
    confirmation.className = "area-delete-confirmation";
    const icon = document.createElement("span");
    icon.className = "area-delete-confirmation-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "!";
    const title = document.createElement("h2");
    title.id = "area-dialog-title";
    title.textContent = "Məray Su qaiməsi silinsin?";
    const message = document.createElement("p");
    message.textContent = `${formatMarayWaterDate(record.date)} tarixli qaimə tətbiqdən və Google Sheets-dən silinəcək.`;
    const actions = document.createElement("div");
    actions.className = "area-dialog-actions area-delete-confirmation-actions";
    const cancelButton = document.createElement("button");
    cancelButton.className = "area-dialog-secondary";
    cancelButton.type = "button";
    cancelButton.dataset.cancelMarayWaterDelete = "";
    cancelButton.textContent = "Ləğv et";
    const confirmButton = document.createElement("button");
    confirmButton.className = "area-dialog-delete-record";
    confirmButton.type = "button";
    confirmButton.dataset.confirmMarayWaterDelete = "";
    confirmButton.textContent = "Bəli, sil";
    actions.append(cancelButton, confirmButton);
    confirmation.append(icon, title, message, actions);
    areaRecordDialogContent.appendChild(confirmation);
}

function openAreaRecordDialog(recordId) {
    const record = getAreaRecordById(recordId);
    if (!record) return;
    activeAreaRecordId = recordId;
    pendingAreaDelete = null;
    pendingReminderDelete = null;
    areaDialogKicker.textContent = "ƏRAZİ QEYDİ";
    renderAreaRecordDetails(record);
    if (!areaRecordDialog.open) areaRecordDialog.showModal();
}

function deleteAreaRecord(recordId) {
    const record = getAreaRecordById(recordId);
    if (!record) return;
    syncAreaMeasurementMutation(
        "delete",
        { id: recordId },
        "Qeyd və bütün sahələri Google Sheets-dən silindi.",
        "Qeyd Google Sheets-dən silinmədi. İnterneti yoxlayıb yenidən cəhd edin.",
        () => {
            areaRecordDialog.close();
            pendingAreaDelete = null;
            activeAreaRecordId = null;
        }
    );
}

function deleteAreaRecordSection(recordId, areaIndex) {
    const record = getAreaRecordById(recordId);
    if (!record || !record.areas?.[areaIndex]) return;
    const remainingAreas = record.areas.filter((_, index) => index !== areaIndex);
    if (remainingAreas.length) {
        const updatedRecord = {
            ...record,
            areas: remainingAreas,
            area: remainingAreas.reduce((sum, measurement) => sum + measurement.area, 0)
        };
        syncAreaMeasurementMutation(
            "save",
            updatedRecord,
            "Sahə silindi və Google Sheets yeniləndi.",
            "Sahə Google Sheets-də silinmədi. İnterneti yoxlayıb yenidən cəhd edin.",
            cloudRecords => {
                pendingAreaDelete = null;
                const savedRecord = cloudRecords.find(item => item.id === recordId);
                if (savedRecord) renderAreaRecordDetails(savedRecord);
            }
        );
    } else {
        syncAreaMeasurementMutation(
            "delete",
            { id: recordId },
            "Son sahə və qeyd Google Sheets-dən silindi.",
            "Qeyd Google Sheets-dən silinmədi. İnterneti yoxlayıb yenidən cəhd edin.",
            () => {
                areaRecordDialog.close();
                activeAreaRecordId = null;
                pendingAreaDelete = null;
            }
        );
    }
}

areaRecordList.addEventListener("click", event => {
    const openButton = event.target.closest("[data-open-record]");
    if (openButton) openAreaRecordDialog(openButton.dataset.openRecord);
});

areaDialogCloseButton.addEventListener("click", () => areaRecordDialog.close());
areaRecordDialog.addEventListener("click", async event => {
    if (event.target === areaRecordDialog) {
        areaRecordDialog.close();
        return;
    }

    if (event.target.closest("[data-close-area-dialog]")) {
        areaRecordDialog.close();
        return;
    }

    if (event.target.closest("[data-cancel-reminder-delete]")) {
        pendingReminderDelete = null;
        areaRecordDialog.close();
        return;
    }

    if (event.target.closest("[data-cancel-maray-water-delete]")) {
        if (pendingMarayWaterDelete?.busy) return;
        pendingMarayWaterDelete = null;
        areaRecordDialog.close();
        return;
    }

    if (event.target.closest("[data-confirm-maray-water-delete]") && pendingMarayWaterDelete) {
        const confirmButton = event.target.closest("[data-confirm-maray-water-delete]");
        if (pendingMarayWaterDelete.busy) return;
        pendingMarayWaterDelete.busy = true;
        confirmButton.disabled = true;
        confirmButton.textContent = "Silinir…";
        const deleted = await deleteMarayWaterRecord(pendingMarayWaterDelete.record.id);
        if (!deleted && pendingMarayWaterDelete) {
            pendingMarayWaterDelete.busy = false;
            confirmButton.disabled = false;
            confirmButton.textContent = "Yenidən yoxla";
        }
        return;
    }

    if (event.target.closest("[data-confirm-reminder-delete]") && pendingReminderDelete) {
        const reminderId = pendingReminderDelete.id;
        try {
            await firebaseDb.collection("users").doc(currentAuthUser.uid).collection("reminders").doc(reminderId).delete();
            reminders = reminders.filter(item => item.id !== reminderId);
            saveReminders();
            renderReminders();
            areaRecordDialog.close();
            showActionToast("Xatırlatma silindi.");
        } catch (error) {
            console.error("Xatırlatma silinmədi", error);
            showActionToast("Silmək olmadı. İnterneti yoxlayın.");
        }
        return;
    }

    if (event.target.closest("[data-delete-dialog-record]")) {
        const record = getAreaRecordById(activeAreaRecordId);
        if (!record) return;
        pendingAreaDelete = { type: "record", record };
        renderAreaDeleteConfirmation(pendingAreaDelete);
        return;
    }

    const deleteAreaButton = event.target.closest("[data-delete-dialog-area]");
    if (deleteAreaButton) {
        const record = getAreaRecordById(activeAreaRecordId);
        const areaIndex = Number(deleteAreaButton.dataset.deleteDialogArea);
        const area = record?.areas?.[areaIndex];
        if (!record || !area) return;
        pendingAreaDelete = { type: "area", record, area, areaIndex, isLastArea: record.areas.length === 1 };
        renderAreaDeleteConfirmation(pendingAreaDelete);
        return;
    }

    if (event.target.closest("[data-cancel-area-delete]")) {
        const record = getAreaRecordById(activeAreaRecordId);
        pendingAreaDelete = null;
        if (record) renderAreaRecordDetails(record);
        else areaRecordDialog.close();
        return;
    }

    if (event.target.closest("[data-confirm-area-delete]") && pendingAreaDelete) {
        if (pendingAreaDelete.type === "record") deleteAreaRecord(pendingAreaDelete.record.id);
        else deleteAreaRecordSection(pendingAreaDelete.record.id, pendingAreaDelete.areaIndex);
    }
});

areaRecordDialog.addEventListener("close", () => {
    pendingAreaDelete = null;
    pendingReminderDelete = null;
    pendingMarayWaterDelete = null;
    activeAreaRecordId = null;
    areaDialogKicker.textContent = "ƏRAZİ QEYDİ";
});

function normalizeAreaCloudDate(value) {
    if (value instanceof Date && !Number.isNaN(value.getTime())) return localDateInputValue(value);
    const text = String(value ?? "").trim();
    const isoDate = text.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoDate) return isoDate[1];
    const dottedDate = text.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
    if (dottedDate) return `${dottedDate[3]}-${dottedDate[2].padStart(2, "0")}-${dottedDate[1].padStart(2, "0")}`;
    const usDate = text.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
    if (usDate) return `${usDate[3]}-${usDate[1].padStart(2, "0")}-${usDate[2].padStart(2, "0")}`;
    const parsed = new Date(text);
    return Number.isNaN(parsed.getTime()) ? "" : localDateInputValue(parsed);
}

function getAreaCloudObjectValue(object, aliases) {
    if (!object || typeof object !== "object") return "";
    const entries = Object.entries(object);
    for (const alias of aliases) {
        const normalizedAlias = normalizeCell(alias);
        const match = entries.find(([key]) => normalizeCell(key) === normalizedAlias);
        if (match) return match[1];
    }
    return "";
}

function normalizeAreaCloudRecord(source, index = 0) {
    const id = String(getAreaCloudObjectValue(source, ["id", "recordId", "qeyd id", "qeydId"]) || "").trim();
    if (!id) return null;
    const sourceAreas = Array.isArray(source.areas) ? source.areas : null;
    const rawAreas = sourceAreas?.length ? sourceAreas : [source];
    const areas = rawAreas.map((area, areaIndex) => {
        const length = parseMeasurementNumber(getAreaCloudObjectValue(area, ["length", "uzunluq", "uzunluq (m)"]));
        const width = parseMeasurementNumber(getAreaCloudObjectValue(area, ["width", "en", "en (m)"]));
        const suppliedArea = parseMeasurementNumber(getAreaCloudObjectValue(area, ["area", "sahə (m²)", "sahe (m2)"]));
        return {
            location: String(getAreaCloudObjectValue(area, ["location", "sahə / yer", "sahe / yer", "yer", "sahə", "sahe"]) || `Sahə ${areaIndex + 1}`).trim(),
            length,
            width,
            area: suppliedArea || (length * width),
            initialDays: Math.floor(parseMeasurementNumber(getAreaCloudObjectValue(area, ["initialDays", "days", "ilkin gün sayı", "yığılıb gün"]))) || 0,
            daysCountedOn: normalizeAreaCloudDate(getAreaCloudObjectValue(area, ["daysCountedOn", "countedOn", "hesab tarixi"]))
        };
    }).filter(area => area.length > 0 && area.width > 0);
    if (!areas.length) return null;
    return {
        id,
        date: normalizeAreaCloudDate(getAreaCloudObjectValue(source, ["date", "tarix"])),
        company: String(getAreaCloudObjectValue(source, ["company", "companyName", "şirkət adı", "sirkət adı", "sirket adi"]) || "Şirkət qeyd edilməyib").trim(),
        vessel: String(getAreaCloudObjectValue(source, ["vessel", "ship", "gəminin adı", "geminin adi", "gəmi adı"]) || "").trim(),
        areas,
        area: areas.reduce((sum, item) => sum + item.area, 0),
        note: String(getAreaCloudObjectValue(source, ["note", "qeyd"]) || "").trim()
    };
}

function unwrapAreaCloudPayload(payload) {
    if (typeof payload === "string") {
        try { payload = JSON.parse(payload); }
        catch { throw new Error("Google Sheets cavabı oxuna bilmədi."); }
    }
    if (payload?.success === false || payload?.ok === false) {
        throw new Error(payload.message || payload.error || "Google Sheets sorğunu qəbul etmədi.");
    }
    if (Array.isArray(payload)) return payload;
    for (const key of ["records", "data", "rows", "values", "result"]) {
        if (payload && Object.prototype.hasOwnProperty.call(payload, key)) {
            const value = payload[key];
            if (Array.isArray(value) || typeof value === "string") return unwrapAreaCloudPayload(value);
            if (value && typeof value === "object") return unwrapAreaCloudPayload(value);
        }
    }
    if (payload && typeof payload === "object" && getAreaCloudObjectValue(payload, ["id", "recordId", "qeyd id"])) return [payload];
    throw new Error("Google Sheets cavabında ölçü qeydləri tapılmadı.");
}

function normalizeAreaCloudRecords(payload) {
    const rows = unwrapAreaCloudPayload(payload);
    if (!rows.length) return [];

    if (rows.every(row => row && typeof row === "object" && !Array.isArray(row))) {
        const grouped = new Map();
        rows.forEach((row, index) => {
            const normalized = normalizeAreaCloudRecord(row, index);
            if (!normalized) return;
            const previous = grouped.get(normalized.id);
            if (!previous) grouped.set(normalized.id, normalized);
            else if (!Array.isArray(row.areas) || !row.areas.length) {
                previous.areas.push(...normalized.areas);
                previous.area = previous.areas.reduce((sum, item) => sum + item.area, 0);
            }
        });
        if (!grouped.size) throw new Error("Cədvəldə Qeyd ID sütunu tapılmadı.");
        return [...grouped.values()].sort((a, b) => b.id.localeCompare(a.id));
    }

    if (!rows.every(Array.isArray)) throw new Error("Google Sheets məlumat formatı tanınmadı.");
    const headerIndex = rows.findIndex(row => {
        const cells = row.map(normalizeCell);
        return cells.some(value => value === "tarix") && cells.some(value => value === "şirkət adı" || value === "sirket adi");
    });
    const headers = headerIndex >= 0 ? rows[headerIndex].map(normalizeCell) : [];
    const column = (aliases, fallback) => {
        const found = headers.findIndex(value => aliases.some(alias => value === normalizeCell(alias)));
        return found >= 0 ? found : fallback;
    };
    const columns = {
        date: column(["tarix", "date"], 0),
        company: column(["şirkət adı", "sirket adi", "company"], 1),
        vessel: column(["gəminin adı", "geminin adi", "vessel"], 2),
        location: column(["sahə / yer", "sahe / yer", "yer", "sahə", "sahe"], 3),
        length: column(["uzunluq (m)", "uzunluq", "length"], 4),
        width: column(["en (m)", "en", "width"], 5),
        area: column(["sahə (m²)", "sahe (m2)", "area"], 6),
        currentDays: column(["neçə gündür", "nece gundur", "yığılıb (gün)", "yigilma gunu", "current days"], 7),
        note: column(["qeyd", "note"], 8),
        id: column(["qeyd id", "record id", "id"], 9),
        initialDays: column(["ilkin gün sayı", "ilkin gun sayi", "initial days"], 10),
        daysCountedOn: column(["hesab tarixi", "counted on"], 11)
    };
    const firstDataRow = headerIndex >= 0 ? headerIndex + 1 : 0;
    const grouped = new Map();
    rows.slice(firstDataRow).forEach(row => {
        const id = String(row[columns.id] ?? "").trim();
        const length = parseMeasurementNumber(row[columns.length]);
        const width = parseMeasurementNumber(row[columns.width]);
        if (!id || length <= 0 || width <= 0) return;
        const record = grouped.get(id) || {
            id,
            date: normalizeAreaCloudDate(row[columns.date]),
            company: String(row[columns.company] ?? "").trim() || "Şirkət qeyd edilməyib",
            vessel: String(row[columns.vessel] ?? "").trim(),
            areas: [],
            area: 0,
            note: String(row[columns.note] ?? "").trim()
        };
        const area = parseMeasurementNumber(row[columns.area]) || length * width;
        const currentDays = Math.floor(parseMeasurementNumber(row[columns.currentDays])) || 0;
        const initialDays = Math.floor(parseMeasurementNumber(row[columns.initialDays])) || currentDays;
        record.areas.push({
            location: String(row[columns.location] ?? `Sahə ${record.areas.length + 1}`).trim(),
            length,
            width,
            area,
            initialDays,
            daysCountedOn: normalizeAreaCloudDate(row[columns.daysCountedOn])
        });
        record.area += area;
        grouped.set(id, record);
    });
    if (rows.length > firstDataRow && !grouped.size) throw new Error("Cədvəldə Qeyd ID sütunu tapılmadı.");
    return [...grouped.values()].sort((a, b) => b.id.localeCompare(a.id));
}

async function fetchAreaMeasurementsFromCloud() {
    if (!areaMeasurementsApiUrl) return Promise.reject(new Error("Google Sheets bağlantısı qurulmayıb."));
    return new Promise((resolve, reject) => {
        const callbackName = `__limanAreaCallback_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const script = document.createElement("script");
        let settled = false;
        const cleanup = () => {
            clearTimeout(timeout);
            script.remove();
            try { delete window[callbackName]; } catch { window[callbackName] = undefined; }
        };
        const finish = (error, result) => {
            if (settled) return;
            settled = true;
            cleanup();
            if (error) reject(error);
            else resolve(result);
        };
        const timeout = setTimeout(() => finish(new Error("Google Sheets-dən cavab gecikdi.")), 20000);
        window[callbackName] = payload => {
            try { finish(null, normalizeAreaCloudRecords(payload)); }
            catch (error) { finish(error); }
        };
        script.async = true;
        script.onerror = () => finish(new Error("Google Sheets bağlantısı açıla bilmədi."));
        const separator = areaMeasurementsApiUrl.includes("?") ? "&" : "?";
        script.src = `${areaMeasurementsApiUrl}${separator}callback=${encodeURIComponent(callbackName)}&_=${Date.now()}`;
        document.head.appendChild(script);
    });
}

async function postAreaMeasurementMutation(action, record) {
    if (!currentAuthUser) throw new Error("Google Sheets üçün təsdiqlənmiş hesaba daxil olun.");
    const idToken = await currentAuthUser.getIdToken();
    await fetch(areaMeasurementsApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, record, idToken })
    });
}

function enqueueAreaCloudTask(task) {
    const current = areaCloudQueue.then(task, task);
    areaCloudQueue = current.catch(() => {});
    return current;
}

function isAreaCloudRecordEquivalent(cloudRecord, desiredRecord) {
    const desired = normalizeAreaCloudRecord(desiredRecord);
    if (!desired || normalizeCell(cloudRecord.company) !== normalizeCell(desired.company)
        || normalizeCell(cloudRecord.vessel) !== normalizeCell(desired.vessel)
        || normalizeCell(cloudRecord.note) !== normalizeCell(desired.note)
        || normalizeAreaCloudDate(cloudRecord.date) !== desired.date
        || cloudRecord.areas.length !== desired.areas.length) return false;
    return desired.areas.every((area, index) => {
        const storedArea = cloudRecord.areas[index];
        return storedArea
            && normalizeCell(storedArea.location) === normalizeCell(area.location)
            && Math.abs(storedArea.length - area.length) < 0.0001
            && Math.abs(storedArea.width - area.width) < 0.0001
            && Math.abs(storedArea.area - area.area) < 0.0001
            && (Number(storedArea.initialDays) || 0) === (Number(area.initialDays) || 0)
            && normalizeAreaCloudDate(storedArea.daysCountedOn) === normalizeAreaCloudDate(area.daysCountedOn);
    });
}

async function confirmAreaCloudMutation(action, record) {
    for (let attempt = 0; attempt < 5; attempt++) {
        const cloudRecords = await fetchAreaMeasurementsFromCloud();
        const storedRecord = cloudRecords.find(item => item.id === String(record.id));
        if ((action === "delete" && !storedRecord) || (action === "save" && storedRecord && isAreaCloudRecordEquivalent(storedRecord, record))) return cloudRecords;
        if (attempt < 4) await new Promise(resolve => setTimeout(resolve, 450));
    }
    return null;
}

function syncAreaMeasurementMutation(action, record, successMessage, failureMessage, onSuccess) {
    if (!areaMeasurementsApiUrl || !currentAuthUser) {
        showActionToast("Google Sheets məlumatları üçün tətbiqə daxil olun.");
        return Promise.resolve(false);
    }
    showActionToast("Google Sheets yenilənir…");
    return enqueueAreaCloudTask(async () => {
        try {
            await postAreaMeasurementMutation(action, record);
            const cloudRecords = await confirmAreaCloudMutation(action, record);
            if (!cloudRecords) throw new Error("Google Sheets dəyişiklik təsdiqləmədi.");

            areaMeasurementRecords = cloudRecords;
            areaMeasurementsCloudLoaded = true;
            areaMeasurementsLoading = false;
            renderAreaMeasurements();
            if (typeof onSuccess === "function") onSuccess(cloudRecords);
            showActionToast(successMessage);
            return true;
        } catch (error) {
            console.warn("Sahə ölçüsü Google Sheets-ə sinxronlaşdırıla bilmədi:", error);
            try {
                areaMeasurementRecords = await fetchAreaMeasurementsFromCloud();
                areaMeasurementsCloudLoaded = true;
            } catch (_) {
                areaMeasurementsCloudLoaded = false;
            }
            areaMeasurementsLoading = false;
            renderAreaMeasurements();
            showActionToast(failureMessage);
            return false;
        }
    });
}

async function synchronizeAreaMeasurementsOnStart() {
    if (!areaMeasurementsApiUrl) {
        areaMeasurementsLoading = false;
        renderAreaMeasurements();
        return;
    }

    areaMeasurementsLoading = true;
    areaMeasurementsCloudLoaded = false;
    areaMeasurementRecords = [];
    renderAreaMeasurements();
    try {
        areaMeasurementRecords = await fetchAreaMeasurementsFromCloud();
        areaMeasurementsCloudLoaded = true;
    } catch (error) {
        areaMeasurementRecords = [];
        areaMeasurementsCloudLoaded = false;
        console.warn("Sahə ölçüləri Google Sheets-dən yüklənə bilmədi:", error);
        showActionToast(error?.message || "Sahə ölçülərini Google Sheets-dən yükləmək olmadı.");
    } finally {
        areaMeasurementsLoading = false;
        renderAreaMeasurements();
    }
}

function loadAreaMeasurements() {
    // Köhnə cihaz yaddaşındakı siyahı və növbədə qalmış dəyişikliklər artıq istifadə olunmur.
    try {
        localStorage.removeItem(areaMeasurementStorageKey);
        localStorage.removeItem(areaCloudMigrationKey);
        localStorage.removeItem(areaCloudPendingKey);
    } catch (error) {
        console.warn("Köhnə yerli sahə ölçüsü yaddaşı təmizlənmədi:", error);
    }

    areaMeasurementRecords = [];
    areaMeasurementsLoading = true;
    areaMeasurementsCloudLoaded = false;
    if (areaMeasurementList.children.length === 0) areaMeasurementList.appendChild(createAreaMeasurementBlock(0));
    renderAreaMeasurements();
    if (areaMeasurementsApiUrl) enqueueAreaCloudTask(synchronizeAreaMeasurementsOnStart);
}

addAreaMeasurementButton.addEventListener("click", () => {
    const count = areaMeasurementList.querySelectorAll("[data-area-block]").length;
    areaMeasurementList.appendChild(createAreaMeasurementBlock(count));
    updateAreaBlockNumbers();
    areaMeasurementList.querySelector("[data-area-block]:last-child [data-area-value='location']")?.focus();
});

areaMeasurementList.addEventListener("input", event => {
    if (event.target.matches("[data-area-value]")) updateAreaCalculation();
});

areaMeasurementList.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove-area]");
    if (!removeButton) return;
    removeButton.closest("[data-area-block]").remove();
    updateAreaBlockNumbers();
    updateAreaCalculation();
});

areaRecordList.addEventListener("click", event => {
    const deleteAreaButton = event.target.closest("[data-delete-area]");
    const deleteRecordButton = event.target.closest("[data-delete-record]");
    if (!deleteAreaButton && !deleteRecordButton) return;

    const card = event.target.closest("[data-record-id]");
    const recordIndex = areaMeasurementRecords.findIndex(record => record.id === card?.dataset.recordId);
    if (recordIndex < 0) return;
    const record = areaMeasurementRecords[recordIndex];

    if (deleteRecordButton) {
        const confirmed = window.confirm(`${record.company} qeydi və bütün sahələri silinsin?`);
        if (!confirmed) return;
        syncAreaMeasurementMutation(
            "delete",
            { id: record.id },
            "Qeyd və sahələri Google Sheets-dən silindi.",
            "Qeyd Google Sheets-dən silinmədi. İnterneti yoxlayıb yenidən cəhd edin."
        );
        return;
    }

    const areaIndex = Number(deleteAreaButton.dataset.deleteArea);
    const targetArea = record.areas?.[areaIndex];
    if (!targetArea) return;
    const confirmed = window.confirm(`${targetArea.location || `Sahə ${areaIndex + 1}`} ölçüsü silinsin?`);
    if (!confirmed) return;

    const remainingAreas = record.areas.filter((_, index) => index !== areaIndex);
    if (remainingAreas.length) {
        const updatedRecord = {
            ...record,
            areas: remainingAreas,
            area: remainingAreas.reduce((sum, measurement) => sum + measurement.area, 0)
        };
        syncAreaMeasurementMutation(
            "save",
            updatedRecord,
            "Sahə silindi və Google Sheets yeniləndi.",
            "Sahə Google Sheets-də silinmədi. İnterneti yoxlayıb yenidən cəhd edin."
        );
    } else {
        syncAreaMeasurementMutation(
            "delete",
            { id: record.id },
            "Son sahə və qeyd Google Sheets-dən silindi.",
            "Qeyd Google Sheets-dən silinmədi. İnterneti yoxlayıb yenidən cəhd edin."
        );
    }
});

areaMeasurementForm.addEventListener("submit", event => {
    event.preventDefault();
    if (!areaMeasurementForm.reportValidity()) return;

    const areas = getAreaMeasurementValues();
    const invalidAreaIndex = areas.findIndex(area => !area.location || !Number.isFinite(area.length) || !Number.isFinite(area.width) || area.length <= 0 || area.width <= 0 || !Number.isInteger(area.initialDays) || area.initialDays < 1);
    if (invalidAreaIndex >= 0) {
        const invalidBlock = areaMeasurementList.querySelectorAll("[data-area-block]")[invalidAreaIndex];
        const invalidField = !areas[invalidAreaIndex].location
            ? invalidBlock.querySelector('[data-area-value="location"]')
            : !Number.isFinite(areas[invalidAreaIndex].length) || areas[invalidAreaIndex].length <= 0
                ? invalidBlock.querySelector('[data-area-value="length"]')
                : !Number.isFinite(areas[invalidAreaIndex].width) || areas[invalidAreaIndex].width <= 0
                    ? invalidBlock.querySelector('[data-area-value="width"]')
                    : invalidBlock.querySelector('[data-area-value="initialDays"]');
        invalidField.focus();
        showActionToast("Hər sahənin yerini, ölçülərini və yığılma gün sayını düzgün yazın.");
        return;
    }

    const countedOn = localDateInputValue();
    const measuredAreas = areas.map(area => ({ ...area, area: area.length * area.width, daysCountedOn: countedOn }));

    const record = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        company: areaCompanyInput.value.trim(),
        vessel: areaVesselInput.value.trim(),
        areas: measuredAreas,
        area: measuredAreas.reduce((sum, area) => sum + area.area, 0),
        date: areaDateInput.value || localDateInputValue(),
        note: areaNoteInput.value.trim()
    };

    syncAreaMeasurementMutation(
        "save",
        record,
        "Sahə ölçüsü Google Sheets-də yadda saxlanıldı.",
        "Google Sheets-ə yazılmadı. Qeyd bu cihazda saxlanmayıb.",
        () => {
            areaMeasurementForm.reset();
            areaMeasurementList.replaceChildren(createAreaMeasurementBlock(0));
            areaDateInput.value = localDateInputValue();
            updateAreaCalculation();
        }
    );
});

function normalizeCell(value) {
    return String(value ?? "")
        .replace(/^\uFEFF/, "")
        .trim()
        .replace(/\s+/g, " ")
        .toLocaleLowerCase("az-AZ");
}

function getInventoryRows(rows) {
    // Anbar Qalığı vərəqində başlıq cədvəlin əvvəlində deyil; onu adı ilə tapırıq.
    const headerIndex = rows.findIndex(row => {
        if (!Array.isArray(row)) return false;
        const cells = row.map(normalizeCell);
        return cells.some(value => value === "malın adı və təsviri" || value === "malın adı")
            && cells.some(value => value === "cari qalıq" || value === "say")
            && cells.some(value => value === "rəflər" || value === "rəf");
    });

    if (headerIndex < 0) {
        return { data: [], error: "CSV-də Malın Adı və Təsviri, Cari Qalıq və Rəflər başlıqları tapılmadı." };
    }

    const headers = rows[headerIndex].map(normalizeCell);
    const nameIndex = headers.findIndex(value => value === "malın adı və təsviri" || value === "malın adı");
    const quantityIndex = headers.findIndex(value => value === "cari qalıq" || value === "say");
    const shelfIndex = headers.findIndex(value => value === "rəflər" || value === "rəf");
    const codeIndex = headers.findIndex(value => value === "malın kodu" || value === "mal kodu" || value === "kod");
    const unitIndex = headers.findIndex(value => value === "ölçü vahidi" || value === "ölçü vahidi (ədəd)");

    const data = rows.slice(headerIndex + 1)
        .filter(Array.isArray)
        .map(row => ({
            "Rəf": String(row[shelfIndex] ?? "").trim(),
            "Malın Adı": String(row[nameIndex] ?? "").trim(),
            "Say": String(row[quantityIndex] ?? "").trim(),
            "Kod": codeIndex >= 0 ? String(row[codeIndex] ?? "").trim() : "",
            "Ölçü vahidi": unitIndex >= 0 ? String(row[unitIndex] ?? "").trim() : ""
        }))
        .filter(item => item["Malın Adı"] !== "");

    return { data, error: "" };
}

// Cədvəl məlumatlarını arxa planda yüklə.
if (googleSheetsCSVLink && !googleSheetsCSVLink.includes("BURAYA") && window.Papa) {
    Papa.parse(googleSheetsCSVLink, {
        download: true,
        header: false,
        skipEmptyLines: false,
        complete: function (results) {
            const parsed = getInventoryRows(results.data || []);
            anbarData = parsed.data;
            if (!issueGoodsApiUrl && issueStockRecords.length === 0) {
                issueStockRecords = anbarData.slice();
                if (issueGoodsView && !issueGoodsView.hidden) renderIssueGoodsList();
            }
            if (parsed.error) {
                dataStatus.textContent = parsed.error;
                dataStatus.hidden = false;
                return;
            }
            console.log("Anbar məlumatları yükləndi.");
        },
        error: function () {
            dataStatus.textContent = "Anbar məlumatlarını yükləmək mümkün olmadı. İnternet bağlantısını yoxlayın.";
            dataStatus.hidden = false;
        }
    });
}

function parseIssueQuantity(value) {
    const text = String(value ?? "").trim().replace(/[^\d,.-]/g, "");
    if (!text) return 0;
    let normalized = text;
    const comma = normalized.lastIndexOf(",");
    const dot = normalized.lastIndexOf(".");
    if (comma >= 0 && dot >= 0) {
        const decimal = comma > dot ? "," : ".";
        const grouping = decimal === "," ? "." : ",";
        normalized = normalized.split(grouping).join("");
        if (decimal === ",") normalized = normalized.replace(",", ".");
    } else if (comma >= 0) {
        normalized = normalized.replace(",", ".");
    }
    const number = Number(normalized);
    return Number.isFinite(number) ? number : 0;
}

function formatIssueQuantity(value) {
    return Number(value || 0).toLocaleString("az-AZ", { maximumFractionDigits: 9 });
}

function normalizeIssueStockRows(payload) {
    if (!payload?.ok || !Array.isArray(payload.records)) {
        throw new Error(payload?.error || "Anbar siyahısı oxunmadı.");
    }
    if (payload.records.some(record => !record || typeof record.name !== "string")) {
        throw new Error("Apps Script-i yeniləyib yenidən yayımlayın; köhnə server anbar siyahısını qaytarmadı.");
    }
    renderStockValueSummary(payload.stockValue || null,
        payload.stockValue ? "" : "Dəyəri görmək üçün Apps Script-in yeni versiyasını yayımlayın.");
    const rows = payload.records.map(record => ({
        "Cədvəl sətri": Number(record.sheetRow),
        "Rəf": String(record.shelf || ""),
        "Malın Adı": String(record.name || ""),
        "Say": String(Number.isFinite(record.quantityValue) ? record.quantityValue : (record.quantity ?? "0")),
        "Kod": String(record.code || ""),
        "Ölçü vahidi": String(record.unit || "")
    })).filter(record => record["Malın Adı"]);
    if (rows.some(record => !Number.isInteger(record["Cədvəl sətri"]) || record["Cədvəl sətri"] < 1)) {
        throw new Error("Apps Script-i yeniləyib yayımlayın; anbar sətrinin nömrəsi alınmadı.");
    }
    return rows;
}

function formatStockValueCurrency(value) {
    return new Intl.NumberFormat("az-AZ", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(Number(value)) + " ₼";
}

function renderStockValueSummary(summary, errorMessage = "") {
    const isAdmin = currentAuthUser?.uid === LIMAN_ADMIN_UID;
    renderDashboardStockBreakdown(isAdmin ? summary : null);
    if (dashboardStockValueCard) dashboardStockValueCard.hidden = !isAdmin;
    if (issueStockValueCard) issueStockValueCard.hidden = !isAdmin;
    if (!isAdmin) {
        if (dashboardStockValueLabel) dashboardStockValueLabel.textContent = "ANBARDA QALAN MALIN DƏYƏRİ";
        if (dashboardStockValue) dashboardStockValue.textContent = "—";
        if (dashboardStockValueStatus) dashboardStockValueStatus.textContent = "";
        if (issueStockValueLabel) issueStockValueLabel.textContent = "ANBARDA QALAN MALIN DƏYƏRİ";
        if (issueStockValue) issueStockValue.textContent = "—";
        if (issueStockValueStatus) issueStockValueStatus.textContent = "";
        renderStockValueDiagnostics(null);
        [dashboardStockValueCard, issueStockValueCard].forEach(card => card?.classList.remove("is-incomplete"));
        return;
    }

    const complete = Boolean(summary?.complete
        && summary.totalValue !== null && summary.totalValue !== undefined
        && Number.isFinite(Number(summary.totalValue)));
    const hasPartialValue = Boolean(summary
        && summary.partialValue !== null && summary.partialValue !== undefined
        && Number.isFinite(Number(summary.partialValue)));
    const valueText = complete
        ? formatStockValueCurrency(summary.totalValue)
        : hasPartialValue ? formatStockValueCurrency(summary.partialValue) : "—";
    const labelText = complete
        ? "ANBARDA QALAN MALIN DƏYƏRİ"
        : summary ? "MƏLUM ALIŞLARA GÖRƏ QİSMƏN DƏYƏR" : "ANBARDA QALAN MALIN DƏYƏRİ";
    const statusText = complete
        ? (summary.message || "Alış və təhvil qeydlərinə əsasən FIFO ilə hesablanıb.")
        : SHOW_STOCK_VALUE_DIAGNOSTICS
            ? summary
                ? "Qismən cəmdir: məlum FIFO alışlarından qiymətləndirilən " + Number(summary.valuedProductCount || 0)
                    + " mal qrupu; alış qiyməti məlum olmayan " + Number(summary.unpricedProductCount || 0)
                    + " mal qrupu. " + (summary.message || "")
                : (errorMessage || "Anbar dəyərini hesablamaq olmadı.")
            : "";
    if (dashboardStockValueLabel) dashboardStockValueLabel.textContent = labelText;
    if (dashboardStockValue) dashboardStockValue.textContent = valueText;
    if (dashboardStockValueStatus) dashboardStockValueStatus.textContent = statusText;
    if (issueStockValueLabel) {
        issueStockValueLabel.textContent = complete ? "Stok dəyəri" : summary ? "Qismən dəyər" : "Stok dəyəri";
        issueStockValueLabel.title = labelText;
    }
    if (issueStockValue) issueStockValue.textContent = valueText;
    if (issueStockValueStatus) issueStockValueStatus.textContent = statusText;
    renderStockValueDiagnostics(summary);
    [dashboardStockValueCard, issueStockValueCard].forEach(card => {
        if (card) card.classList.toggle("is-incomplete", !complete);
    });
}

function renderStockValueDiagnostics(summary) {
    if (!SHOW_STOCK_VALUE_DIAGNOSTICS) {
        document.querySelectorAll(".stock-value-diagnostics").forEach(details => {
            details.open = false;
            details.hidden = true;
        });
        return;
    }
    const diagnostics = summary?.diagnostics || {};
    const mismatches = Array.isArray(diagnostics.mismatchItems) ? diagnostics.mismatchItems : [];
    const invalidRows = Array.isArray(diagnostics.invalidRows) ? diagnostics.invalidRows : [];
    document.querySelectorAll(".stock-value-diagnostics").forEach(details => {
        const mismatchList = details.querySelector("[data-stock-value-mismatches]");
        const invalidList = details.querySelector("[data-stock-value-invalid-rows]");
        const summaryLabel = details.querySelector("summary");
        if (mismatchList) mismatchList.replaceChildren();
        if (invalidList) invalidList.replaceChildren();
        details.hidden = Boolean(summary?.complete) || (!mismatches.length && !invalidRows.length);
        if (summaryLabel) {
            summaryLabel.textContent = "Problemli mallar: " + mismatches.length
                + " · Natamam sətirlər: " + invalidRows.length + " — siyahını aç";
        }
        if (mismatchList) mismatches.forEach(item => {
            const row = document.createElement("li");
            const label = item.name && item.code ? item.name + " [" + item.code + "]"
                : (item.name || item.code || "Adsız mal");
            const difference = Number(item.difference || 0);
            const signedDifference = difference > 0
                ? "+" + formatIssueQuantity(difference)
                : formatIssueQuantity(difference);
            let text = label + " · cədvəldə " + formatIssueQuantity(item.quantity)
                + " · tarixçədə " + formatIssueQuantity(item.historyQuantity)
                + " · fərq " + signedDifference;
            if (Number(item.unmatchedIssueQuantity || 0) > 0) {
                text += " · alış tarixçəsi çatmayan təhvil "
                    + formatIssueQuantity(item.unmatchedIssueQuantity);
            }
            const refs = (caption, sheetName, rows, count) => {
                if (!Number(count || 0)) return "";
                const rowText = (Array.isArray(rows) ? rows : []).map(String).join(", ");
                const extraCount = Math.max(0, Number(count || 0) - (Array.isArray(rows) ? rows.length : 0));
                return " · " + caption + " " + sheetName + " sətir " + (rowText || "tapılmadı")
                    + (extraCount ? " və daha " + extraCount : "");
            };
            text += refs("anbar:", "Anbar Qalığı", item.stockRows, item.stockRowCount);
            text += refs("alış:", "Mal Girişi", item.purchaseRows, item.purchaseRowCount);
            text += refs("təhvil:", "Paylanma Jurnalı", item.issueRows, item.issueRowCount);
            if (Array.isArray(item.shortIssueRows) && item.shortIssueRows.length) {
                const shortRows = item.shortIssueRows.slice(0, 3).map(entry =>
                    (entry.sheet || "Paylanma Jurnalı") + " sətir " + entry.row
                    + " (" + formatIssueQuantity(entry.unmatched) + ")"
                );
                const extraShortCount = item.shortIssueRows.length - shortRows.length;
                text += " · alışsız təhvil: " + shortRows.join(", ")
                    + (extraShortCount ? " və daha " + extraShortCount : "");
            }
            row.textContent = text;
            mismatchList.appendChild(row);
        });
        if (invalidList) invalidRows.forEach(item => {
            const row = document.createElement("li");
            const product = item.product ? " · " + item.product : "";
            const missing = Array.isArray(item.missing) ? item.missing.join(", ") : "məlumat";
            row.textContent = (item.sheet || "Cədvəl") + " · sətir " + item.row
                + product + " — çatışmır: " + missing;
            invalidList.appendChild(row);
        });
    });
}

async function loadDashboardStockValue() {
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID || stockValueLoading) return;
    stockValueLoading = true;
    if (dashboardStockValueRefreshButton) dashboardStockValueRefreshButton.disabled = true;
    try {
        const payload = await requestIssueGoodsApi("stock-value");
        renderStockValueSummary(payload.stockValue || null,
            payload.stockValue ? "" : "Anbar dəyəri serverdən alınmadı.");
    } catch (error) {
        renderStockValueSummary(null, error.message || "Anbar dəyərini yeniləmək olmadı.");
    } finally {
        stockValueLoading = false;
        if (dashboardStockValueRefreshButton) dashboardStockValueRefreshButton.disabled = false;
    }
}

async function requestIssueGoodsApi(mode, extra = {}) {
    if (!issueGoodsApiUrl) throw new Error("Mal vermə serveri hələ qoşulmayıb.");
    if (!currentAuthUser) throw new Error("Davam etmək üçün tətbiq hesabınıza daxil olun.");
    const idToken = await currentAuthUser.getIdToken();
    return new Promise((resolve, reject) => {
        const callbackName = `__limanIssueCallback_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const script = document.createElement("script");
        let settled = false;
        const cleanup = () => {
            clearTimeout(timeout);
            script.remove();
            try { delete window[callbackName]; } catch { window[callbackName] = undefined; }
        };
        const finish = (error, payload) => {
            if (settled) return;
            settled = true;
            cleanup();
            if (error) reject(error);
            else if (!payload?.ok) {
                const rejected = new Error(payload?.error || "Mal vermə sorğusu təsdiqlənmədi.");
                rejected.serverRejected = true;
                reject(rejected);
            }
            else resolve(payload);
        };
        const timeout = setTimeout(() => finish(new Error("Serverdən cavab gecikdi. İnterneti yoxlayıb yenidən cəhd edin.")), 20000);
        window[callbackName] = payload => finish(null, payload);
        script.async = true;
        script.onerror = () => finish(new Error("Mal vermə serverinə qoşulmaq olmadı."));
        const params = new URLSearchParams({ mode, callback: callbackName, idToken, _: String(Date.now()), ...extra });
        script.src = `${issueGoodsApiUrl}${issueGoodsApiUrl.includes("?") ? "&" : "?"}${params.toString()}`;
        document.head.appendChild(script);
    });
}

// Code 128 bar widths, indexed by symbol value.
const stockBarcodePatterns = [
    "212222","222122","222221","121223","121322","131222","122213","122312","132212","221213","221312","231212",
    "112232","122132","122231","113222","123122","123221","223211","221132","221231","213212","223112","312131",
    "311222","321122","321221","312212","322112","322211","212123","212321","232121","111323","131123","131321",
    "112313","132113","132311","211313","231113","231311","112133","112331","132131","113123","113321","133121",
    "313121","211331","231131","213113","213311","213131","311123","311321","331121","312113","312311","332111",
    "314111","221411","431111","111224","111422","121124","121421","141122","141221","112214","112412","122114",
    "122411","142112","142211","241211","221114","413111","241112","134111","111242","121142","121241","114212",
    "124112","124211","411212","421112","421211","212141","214121","412121","111143","111341","131141","114113",
    "114311","411113","411311","113141","114131","311141","411131","211412","211214","211232","2331112"
];

function createStockBarcode(value) {
    const code = String(value ?? "");
    const wrap = document.createElement("span");
    wrap.className = "issue-stock-barcode";
    if (!code) return wrap;
    if (/^[\x20-\x7e]+$/.test(code) && code.length <= 80) {
        const numeric = /^\d+$/.test(code) && code.length % 2 === 0;
        const symbols = [numeric ? 105 : 104];
        if (numeric) {
            for (let i = 0; i < code.length; i += 2) symbols.push(Number(code.slice(i, i + 2)));
        } else {
            for (const character of code) symbols.push(character.charCodeAt(0) - 32);
        }
        const checksum = symbols.reduce((sum, symbol, index) => sum + symbol * (index || 1), 0) % 103;
        symbols.push(checksum, 106);
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("aria-hidden", "true");
        svg.setAttribute("shape-rendering", "crispEdges");
        let x = 10;
        symbols.forEach(symbol => {
            const pattern = stockBarcodePatterns[symbol];
            for (let i = 0; i < pattern.length; i++) {
                const width = Number(pattern[i]);
                if (i % 2 === 0) {
                    const bar = document.createElementNS(ns, "rect");
                    bar.setAttribute("x", String(x));
                    bar.setAttribute("y", "0");
                    bar.setAttribute("width", String(width));
                    bar.setAttribute("height", "42");
                    bar.setAttribute("fill", "#000");
                    svg.appendChild(bar);
                }
                x += width;
            }
        });
        svg.setAttribute("viewBox", `0 0 ${x + 10} 42`);
        svg.setAttribute("preserveAspectRatio", "none");
        wrap.appendChild(svg);
    }
    return wrap.children.length ? wrap : null;
}

function showStockBarcodePreview(code, name) {
    let dialog = document.getElementById("stock-barcode-preview");
    if (!dialog) {
        dialog = document.createElement("dialog");
        dialog.id = "stock-barcode-preview";
        dialog.className = "stock-barcode-preview";
        const heading = document.createElement("h2");
        heading.id = "stock-barcode-preview-title";
        dialog.setAttribute("aria-labelledby", heading.id);
        const image = document.createElement("div");
        image.className = "stock-barcode-preview-image";
        const caption = document.createElement("p");
        caption.className = "stock-barcode-preview-code";
        const close = document.createElement("button");
        close.type = "button";
        close.textContent = "Bağla";
        close.addEventListener("click", () => dialog.close());
        dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
        dialog.append(heading, image, caption, close);
        document.body.appendChild(dialog);
    }
    dialog.querySelector("h2").textContent = name || "Barkod";
    dialog.querySelector(".stock-barcode-preview-code").textContent = code;
    const image = dialog.querySelector(".stock-barcode-preview-image");
    const barcode = createStockBarcode(code);
    image.replaceChildren(...(barcode ? [barcode] : []));
    if (!dialog.open) dialog.showModal();
}

function renderIssueGoodsList() {
    if (!issueGoodsList) return;
    const query = normalizeSearchText(issueGoodsSearchInput.value);
    const matches = issueStockRecords
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => !query || [item["Malın Adı"], item["Kod"], item["Rəf"]].some(value => normalizeSearchText(value).includes(query)))
        .sort((a, b) => {
            const aHasStock = parseIssueQuantity(a.item["Say"]) > 0;
            const bHasStock = parseIssueQuantity(b.item["Say"]) > 0;
            return Number(bHasStock) - Number(aHasStock) || a.index - b.index;
        });
    issueGoodsList.replaceChildren();
    if (!matches.length) {
        const empty = document.createElement("li");
        empty.className = "issue-goods-empty";
        empty.textContent = issueStockRecords.length ? "Axtarışa uyğun mal tapılmadı." : "Anbar siyahısı boşdur və ya hələ yüklənməyib.";
        issueGoodsList.appendChild(empty);
        return;
    }

    matches.forEach(({ item, index }) => {
        const available = parseIssueQuantity(item["Say"]);
        const card = document.createElement("div");
        card.className = "issue-stock-card";
        const button = document.createElement("button");
        button.type = "button";
        button.className = "issue-stock-open";
        button.disabled = available <= 0;
        button.setAttribute("aria-label", `${item["Malın Adı"]}, qalıq ${formatIssueQuantity(available)}`);

        const copy = document.createElement("span");
        copy.className = "issue-stock-copy";
        const name = document.createElement("strong");
        name.textContent = item["Malın Adı"] || "Adsız mal";
        const meta = document.createElement("span");
        meta.textContent = [item["Kod"] ? `Kod: ${item["Kod"]}` : "", item["Rəf"] ? `Rəf: ${item["Rəf"]}` : ""]
            .filter(Boolean).join(" · ") || "Anbar qalığı";
        copy.append(name, meta);
        const barcode = item["Kod"] ? createStockBarcode(item["Kod"]) : null;
        if (barcode) {
            const previewButton = document.createElement("button");
            previewButton.type = "button";
            previewButton.className = "issue-stock-barcode-button";
            previewButton.setAttribute("aria-label", `Barkodu böyüt: ${item["Kod"]}`);
            previewButton.title = "Barkodu böyüt";
            previewButton.append(barcode);
            previewButton.addEventListener("click", () => showStockBarcodePreview(item["Kod"], item["Malın Adı"]));
            copy.append(previewButton);
        }

        const balance = document.createElement("span");
        balance.className = "issue-stock-balance";
        const balanceValue = document.createElement("strong");
        balanceValue.textContent = formatIssueQuantity(available);
        const unit = document.createElement("small");
        unit.textContent = item["Ölçü vahidi"] || "qalıq";
        balance.append(balanceValue, unit);

        const arrow = document.createElement("span");
        arrow.className = "issue-stock-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = available > 0 ? "↗" : "—";
        card.append(button, copy, balance, arrow);
        button.addEventListener("click", () => openIssueGoodsDialog(item, index, { barcode: item["Kod"] }));

        const row = document.createElement("li");
        row.appendChild(card);
        issueGoodsList.appendChild(row);
    });
}

function openIssueGoodsDialog(item, _index, barcodeProduct = null) {
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID) {
        showActionToast("Mal vermək yalnız administrator hesabı ilə mümkündür.");
        return;
    }
    barcodeIssueBatchMode = false;
    barcodeIssueProduct = barcodeProduct;
    issueGoodsQuantityField.hidden = false;
    issueGoodsQuantityInput.required = true;
    issueGoodsSubmitButton.textContent = "Təhvil ver →";
    selectedIssueStockItem = item;
    const available = parseIssueQuantity(item["Say"]);
    issueGoodsSelected.replaceChildren();
    const name = document.createElement("strong");
    name.textContent = item["Malın Adı"] || "Adsız mal";
    const details = document.createElement("span");
    details.textContent = item["Kod"] ? `Kod: ${item["Kod"]}` : "Kod göstərilməyib";
    const shelfLocation = document.createElement("div");
    shelfLocation.className = "issue-goods-shelf-location";
    const shelfLabel = document.createElement("span");
    shelfLabel.textContent = "RƏF / YER";
    const shelfValue = document.createElement("strong");
    shelfValue.textContent = item["Rəf"] || "Rəf qeyd olunmayıb";
    shelfLocation.append(shelfLabel, shelfValue);
    const balance = document.createElement("b");
    balance.textContent = `Qalıq: ${formatIssueQuantity(available)} ${item["Ölçü vahidi"] || ""}`.trim();
    issueGoodsSelected.append(name, details, shelfLocation, balance);
    issueGoodsQuantityInput.value = "";
    issueGoodsQuantityInput.max = String(available);
    issueGoodsDateInput.value = localDateInputValue();
    const writeReady = barcodeIssueProduct ? barcodeApiReady : issueGoodsApiReady;
    issueGoodsFormStatus.textContent = writeReady ? "" : "Apps Script yenilənib yayımlandıqdan sonra bu malı cədvələ yazmaq mümkün olacaq.";
    issueGoodsSubmitButton.disabled = !writeReady || available <= 0;
    issueGoodsSubmitButton.title = writeReady ? "" : "Apps Script yenilənib anbar siyahısı yüklənəndən sonra aktiv olacaq";
    issueGoodsDialog.showModal();
    requestAnimationFrame(() => issueGoodsQuantityInput.focus());
}
async function loadIssueGoodsInventory() {
    if (!issueGoodsView || issueGoodsView.hidden) return;
    issueGoodsRefreshButton.disabled = true;
    issueGoodsStatus.textContent = "Ştrix-kod üzrə stok yenilənir…";
    try {
        const payload = await requestIssueGoodsApi("barcode-view-stock");
        if (payload.source !== "barcode-movements" || !Array.isArray(payload.records)) throw new Error("Apps Script-in yeni versiyasını yayımlayın.");
        issueStockRecords = payload.records.filter(item => item && item.barcode && item.name).map(item => ({
            "Malın Adı": item.name, "Kod": item.barcode, "Say": String(item.quantity ?? 0),
            "Ölçü vahidi": item.unit || "", "Rəf": ""
        }));
        barcodeApiReady = true;
        issueGoodsStatus.textContent = `Ştrix-kod üzrə stok yeniləndi · ${issueStockRecords.length} mal`;
    } catch (error) {
        issueStockRecords = [];
        barcodeApiReady = false;
        issueGoodsStatus.textContent = error.message || "Ştrix-kod üzrə stoku yükləmək olmadı.";
    } finally {
        renderIssueGoodsList();
        issueGoodsRefreshButton.disabled = false;
    }
}

function formatTodayBalanceDate(date = new Date()) {
    return `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}`;
}

function renderTodayBalanceReport() {
    const records = issueStockRecords.slice().sort((a, b) => {
        const aName = String(a["Malın Adı"] || "");
        const bName = String(b["Malın Adı"] || "");
        return aName.localeCompare(bName, "az");
    });
    const stocked = records.filter(item => parseIssueQuantity(item["Say"]) > 0);
    const now = new Date();
    todayBalanceReportDate.textContent = `Bu günə olan cari anbar qalığı · ${formatTodayBalanceDate(now)} · ${now.toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" })}`;
    todayBalanceReportGoodsCount.textContent = String(stocked.length);
    todayBalanceReportRecordCount.textContent = String(records.length);
    todayBalanceReportList.replaceChildren();
    if (!records.length) {
        const empty = document.createElement("li");
        empty.className = "monthly-report-empty";
        empty.textContent = "Anbar qalığı məlumatı yüklənməyib.";
        todayBalanceReportList.append(empty);
        todayBalanceReportDownloadButton.disabled = true;
        return;
    }

    records.forEach(item => {
        const row = document.createElement("li");
        row.className = "monthly-report-item";
        const copy = document.createElement("div");
        copy.className = "monthly-report-item-copy";
        const name = document.createElement("strong");
        name.textContent = item["Malın Adı"] || "Adsız mal";
        const details = document.createElement("span");
        details.textContent = [item["Kod"] ? `Kod: ${item["Kod"]}` : "", item["Rəf"] ? `Rəf: ${item["Rəf"]}` : ""]
            .filter(Boolean).join(" · ") || "Anbar qalığı";
        copy.append(name, details);
        const quantity = document.createElement("strong");
        quantity.className = "monthly-report-item-amount";
        quantity.textContent = `${formatIssueQuantity(parseIssueQuantity(item["Say"]))}${item["Ölçü vahidi"] ? ` ${item["Ölçü vahidi"]}` : ""}`;
        row.append(copy, quantity);
        todayBalanceReportList.append(row);
    });
    todayBalanceReportDownloadButton.disabled = !todayBalanceReportReady;
}

async function refreshTodayBalanceReport() {
    if (todayBalanceReportLoading) return;
    todayBalanceReportLoading = true;
    todayBalanceReportRefreshButton.disabled = true;
    todayBalanceReportStatus.textContent = "Anbar qalığı yenilənir…";
    try {
        if (issueGoodsApiUrl && currentAuthUser?.uid === LIMAN_ADMIN_UID) {
            const payload = await requestIssueGoodsApi("inventory");
            issueStockRecords = normalizeIssueStockRows(payload);
            issueGoodsApiReady = true;
        } else {
            if (!googleSheetsCSVLink || !window.Papa) throw new Error("Anbar məlumatı yüklənə bilmədi.");
            const response = await fetch(googleSheetsCSVLink, { cache: "no-store" });
            if (!response.ok) throw new Error("Anbar cədvəlindən məlumat alınmadı.");
            const parsedCsv = Papa.parse(await response.text(), { header: false, skipEmptyLines: false });
            const parsed = getInventoryRows(parsedCsv.data || []);
            if (parsed.error) throw new Error(parsed.error);
            issueStockRecords = parsed.data;
            issueGoodsApiReady = false;
        }
        anbarData = issueStockRecords.slice();
        todayBalanceReportReady = true;
        todayBalanceReportStatus.textContent = "Bugünkü cari qalıq yeniləndi. Miqdarlar anbar cədvəlindəki son vəziyyəti göstərir.";
        renderTodayBalanceReport();
        if (!issueGoodsView.hidden) renderIssueGoodsList();
    } catch (error) {
        todayBalanceReportReady = false;
        todayBalanceReportStatus.textContent = error.message || "Anbar qalığını yeniləmək olmadı. İnterneti yoxlayıb yenidən cəhd edin.";
        todayBalanceReportDownloadButton.disabled = true;
        if (issueStockRecords.length) renderTodayBalanceReport();
    } finally {
        todayBalanceReportLoading = false;
        todayBalanceReportRefreshButton.disabled = false;
    }
}

async function downloadTodayBalanceWorkbook() {
    if (typeof window.JSZip !== "function") throw new Error("Excel faylını yaratmaq üçün lazım olan hissə yüklənmədi.");
    const allRecords = issueStockRecords.slice().sort((a, b) => String(a["Malın Adı"] || "").localeCompare(String(b["Malın Adı"] || ""), "az"));
    const records = allRecords.filter(item => parseIssueQuantity(item["Say"]) > 0);
    const today = new Date();
    const dateLabel = formatTodayBalanceDate(today);
    const rows = [
        `<row r="1" ht="34" customHeight="1">${inlineExcelCell("A1", `BUGÜNKÜ ANBAR QALIĞI · ${dateLabel}`, 1)}</row>`,
        `<row r="2" ht="26" customHeight="1">${inlineExcelCell("A2", "Anbardakı mal sayı", 2)}${numberExcelCell("B2", allRecords.length, 3)}${inlineExcelCell("D2", "Qalıq olan mallar", 2)}${numberExcelCell("E2", records.length, 3)}</row>`,
        `<row r="3" ht="9" customHeight="1"></row>`,
        `<row r="4" ht="29" customHeight="1">${inlineExcelCell("A4", "№", 4)}${inlineExcelCell("B4", "Rəf", 4)}${inlineExcelCell("C4", "Malın adı", 4)}${inlineExcelCell("D4", "Cari qalıq", 4)}${inlineExcelCell("E4", "Ölçü vahidi", 4)}</row>`
    ];
    records.forEach((item, index) => {
        const row = index + 5;
        rows.push(`<row r="${row}" ht="25" customHeight="1">${numberExcelCell(`A${row}`, index + 1, 5)}${inlineExcelCell(`B${row}`, item["Rəf"] || "—", 5)}${inlineExcelCell(`C${row}`, item["Malın Adı"] || "Adsız mal", 5)}${numberExcelCell(`D${row}`, parseIssueQuantity(item["Say"]), 6)}${inlineExcelCell(`E${row}`, item["Ölçü vahidi"] || "—", 5)}</row>`);
    });
    const lastRow = Math.max(4, records.length + 4);
    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
    zip.folder("_rels").file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.folder("xl").file("workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Bugünkü qalıq" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    zip.folder("xl").folder("_rels").file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    zip.folder("xl").file("styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.###"/></numFmts><fonts count="4"><font><sz val="11"/><name val="Aptos"/></font><font><b/><sz val="16"/><color rgb="FF1F5A4B"/><name val="Aptos Display"/></font><font><b/><sz val="10"/><color rgb="FF40566E"/><name val="Aptos"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Aptos"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F5A4B"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF3EF"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFDCE4EB"/></left><right style="thin"><color rgb="FFDCE4EB"/></right><top style="thin"><color rgb="FFDCE4EB"/></top><bottom style="thin"><color rgb="FFDCE4EB"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="3" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    zip.folder("xl").folder("worksheets").file("sheet1.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:E${lastRow}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="22"/><cols><col min="1" max="1" width="7" customWidth="1"/><col min="2" max="2" width="18" customWidth="1"/><col min="3" max="3" width="42" customWidth="1"/><col min="4" max="4" width="18" customWidth="1"/><col min="5" max="5" width="16" customWidth="1"/></cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A4:E${lastRow}"/><mergeCells count="1"><mergeCell ref="A1:E1"/></mergeCells><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`);
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 }, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bugunku-anbar-qaligi-${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}.xlsx`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

todayBalanceReportOpenButton.addEventListener("click", () => {
    closeMenu();
    showView("today-balance-report");
    todayBalanceReportStatus.textContent = "Anbar siyahısı yüklənir…";
    renderTodayBalanceReport();
    void refreshTodayBalanceReport();
});
todayBalanceReportRefreshButton.addEventListener("click", () => { void refreshTodayBalanceReport(); });
document.getElementById("today-balance-report-back").addEventListener("click", () => showView("issue-goods"));
todayBalanceReportDownloadButton.addEventListener("click", async () => {
    todayBalanceReportDownloadButton.disabled = true;
    todayBalanceReportStatus.textContent = "Bugünkü qalıq hesabatı hazırlanır…";
    try {
        await downloadTodayBalanceWorkbook();
        todayBalanceReportStatus.textContent = `Bugünkü qalıq hesabatı Excel kimi endirildi · ${formatTodayBalanceDate()}.`;
        showActionToast("Bugünkü qalıq hesabatı Excel kimi endirildi.");
    } catch (error) {
        todayBalanceReportStatus.textContent = error.message || "Excel hesabatını yaratmaq olmadı.";
        showActionToast(error.message || "Excel hesabatını yaratmaq olmadı.");
    } finally {
        todayBalanceReportDownloadButton.disabled = !todayBalanceReportReady;
    }
});


function openIssueGoods() {
    if (!currentAuthUser) {
        openAccountPage("login");
        showActionToast("Stok siyahısına baxmaq üçün hesabınıza daxil olun.");
        return;
    }
    issueReturnView = distributionView.hidden ? "home" : "distribution";
    closeMenu();
    showView("issue-goods");
    issueGoodsSearchInput.value = "";
    void loadIssueGoodsInventory();
}

async function submitIssueGoods(event) {
    event.preventDefault();
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID) {
        issueGoodsDialog.close();
        showActionToast("Mal vermək yalnız administrator hesabı ilə mümkündür.");
        return;
    }
    const barcodeBatch = barcodeIssueBatchMode;
    if (issueGoodsSaving || !selectedIssueStockItem || !issueGoodsForm.reportValidity()) return;
    const barcodeIssue = !barcodeBatch && Boolean(barcodeIssueProduct && barcodeIssueProduct.barcode === selectedIssueStockItem["Kod"]);
    const quantity = Number(issueGoodsQuantityInput.value);
    const available = parseIssueQuantity(selectedIssueStockItem["Say"]);
    if (!barcodeBatch && (!Number.isFinite(quantity) || quantity <= 0 || quantity > available)) {
        issueGoodsFormStatus.textContent = `Miqdar 0-dan çox və ${formatIssueQuantity(available)}-dan artıq olmamalıdır.`;
        issueGoodsQuantityInput.focus();
        return;
    }
    if (barcodeBatch && !barcodeIssueCart.length) {
        issueGoodsFormStatus.textContent = "Təhvil siyahısı boşdur. Əvvəl mal skan edib siyahıya əlavə edin.";
        return;
    }
    if (barcodeBatch ? !barcodeApiReady : (barcodeIssue ? !barcodeApiReady : !issueGoodsApiReady)) {
        issueGoodsFormStatus.textContent = "Mal vermə serveri hazır deyil; cədvələ heç nə yazılmadı.";
        return;
    }
    const commonRecord = {
        department: issueGoodsDepartmentInput.value.trim(),
        recipient: issueGoodsRecipientInput.value.trim(),
        purpose: issueGoodsPurposeInput.value.trim(),
        date: issueGoodsDateInput.value || localDateInputValue()
    };
    const record = barcodeBatch && barcodeIssuePendingRecord ? barcodeIssuePendingRecord : barcodeBatch ? {
        id: barcodeIssueCartRequestId || `bc-batch-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        ...commonRecord,
        items: barcodeIssueCart.map(item => ({ barcode: item.barcode, name: item.name, unit: item.unit, quantity: item.quantity }))
    } : {
        id: `${barcodeIssue ? "bc-issue" : "issue"}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        code: selectedIssueStockItem["Kod"],
        barcode: barcodeIssue ? barcodeIssueProduct.barcode : undefined,
        name: selectedIssueStockItem["Malın Adı"],
        shelf: selectedIssueStockItem["Rəf"],
        sheetRow: selectedIssueStockItem["Cədvəl sətri"],
        unit: selectedIssueStockItem["Ölçü vahidi"],
        quantity,
        ...commonRecord
    };
    if (barcodeBatch) {
        barcodeIssueCartRequestId = record.id;
        if (!barcodeIssueSubmissionPending) {
            barcodeIssuePendingRecord = record;
            setBarcodeIssueSubmissionPending(true);
        }
    }
    issueGoodsSaving = true;
    issueGoodsSubmitButton.disabled = true;
    issueGoodsFormStatus.textContent = barcodeBatch ? "Bütün mallar eyni təhvil kimi Google Sheets-ə yazılır…" : "Təhvil Google Sheets-ə yazılır…";
    try {
        if (!currentAuthUser) throw new Error("Hesabdan çıxmısınız. Yenidən daxil olun.");
        const idToken = await currentAuthUser.getIdToken();
        await fetch(issueGoodsApiUrl, {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: barcodeBatch ? "barcode-issue-batch" : (barcodeIssue ? "barcode-issue" : "issue"), record, idToken })
        });

        let confirmed = false;
        let confirmationError = null;
        for (let attempt = 0; attempt < 5 && !confirmed; attempt++) {
            if (attempt) await new Promise(resolve => setTimeout(resolve, 500));
            try {
                const result = await requestIssueGoodsApi(barcodeIssue || barcodeBatch ? "barcode-status" : "status", { requestId: record.id });
                confirmed = result.processed === true;
                if (result.error) throw new Error(result.error);
            } catch (error) {
                confirmationError = error;
                if (error.serverRejected) break;
            }
        }
        if (!confirmed) throw confirmationError || new Error("Server əməliyyatı təsdiqləmədi. Jurnalı yeniləyib yoxlayın.");

        issueGoodsDialog.close();
        issueGoodsForm.reset();
        issueGoodsFormStatus.textContent = "";
        if (barcodeBatch) {
            setBarcodeIssueSubmissionPending(false);
            barcodeIssuePendingRecord = null;
            barcodeIssueCart = [];
            barcodeIssueCartRequestId = "";
            barcodeIssueBatchMode = false;
            barcodeIssueProduct = null;
            selectedIssueStockItem = null;
            renderBarcodeIssueCart();
            barcodeScanResult.hidden = true;
            barcodeScanAgainButton.hidden = false;
            barcodeCameraCard.hidden = true;
            try { await requestIssueGoodsApi("barcode-inventory"); } catch (_) {}
            showActionToast("Bütün mallar seçdiyiniz işçiyə təhvil verildi.");
        } else if (barcodeIssue) {
            barcodeIssueProduct = null;
            showActionToast("Mal təhvil verildi, ştrix-kod qalığı və paylama jurnalı yeniləndi.");
            await onBarcodeScanSuccessRefresh(record.barcode);
            if (!issueGoodsView.hidden) await loadIssueGoodsInventory();
        } else {
            showActionToast("Mal təhvil verildi, qalıq və paylama jurnalı yeniləndi.");
            await loadIssueGoodsInventory();
        }
        resetIssueGoodsDialogMode();
        void loadDistributionJournal();
    } catch (error) {
        if (barcodeBatch && error.serverRejected) {
            setBarcodeIssueSubmissionPending(false);
            barcodeIssuePendingRecord = null;
            barcodeIssueCartRequestId = "";
        }
        console.error("Mal təhvil verilmədi:", error);
        issueGoodsFormStatus.textContent = error.message || "Mal vermə alınmadı. İnterneti yoxlayıb yenidən cəhd edin.";
        showActionToast(error.message || "Mal vermək olmadı.");
    } finally {
        issueGoodsSaving = false;
        issueGoodsSubmitButton.disabled = barcodeIssueBatchMode
            ? (!barcodeApiReady || !barcodeIssueCart.length)
            : (barcodeIssueProduct ? !barcodeApiReady : !issueGoodsApiReady)
                || !selectedIssueStockItem || parseIssueQuantity(selectedIssueStockItem["Say"]) <= 0;
    }
}

async function stopBarcodeScanner() {
    const scanner = barcodeScanner;
    const video = document.querySelector("#barcode-reader video");
    const stream = video?.srcObject;
    try {
        if (scanner && barcodeScannerRunning) await scanner.stop();
    } catch (error) {
        console.warn("Ştrix-kod kamerası dayandırılarkən xəta:", error);
    }
    barcodeScannerRunning = false;
    try { scanner?.clear(); } catch (_) {}
    if (stream && typeof stream.getTracks === "function") {
        stream.getTracks().forEach(function (track) { track.stop(); });
        if (video) video.srcObject = null;
    }
    barcodeScanner = null;
}

function openBarcodeInventory() {
    if (!currentAuthUser) {
        openAccountPage("login");
        showActionToast("Ştrix-kodlu anbar üçün tətbiq hesabınıza daxil olun.");
        return;
    }
    closeMenu();
    barcodeCurrentProduct = null;
    barcodeApiReady = false;
    barcodeScanResult.hidden = true;
    barcodeScanAgainButton.hidden = true;
    barcodeScanError.hidden = true;
    renderBarcodeIssueCart();
    void startBarcodeScan();
}

async function startBarcodeScan() {
    const scanSequence = ++barcodeLookupSequence;
    barcodeScanHandled = false;
    barcodeCurrentProduct = null;
    barcodeCameraCard.hidden = false;
    barcodeScanError.hidden = true;
    barcodeScanError.textContent = "";
    barcodeScanResult.hidden = true;
    barcodeScanAgainButton.hidden = true;
    barcodeCameraStatus.textContent = "Kamera hazırlanır";
    await stopScanner();
    if (scanSequence !== barcodeLookupSequence) return;
    showView("barcode");
    await new Promise(resolve => requestAnimationFrame(resolve));
    if (scanSequence !== barcodeLookupSequence) return;
    try {
        if (!window.Html5Qrcode || !window.Html5QrcodeSupportedFormats) throw new Error("Ştrix-kod skaner kitabxanası yüklənmədi.");
        const activeScanner = new Html5Qrcode("barcode-reader", {
            formatsToSupport: [
                Html5QrcodeSupportedFormats.EAN_13,
                Html5QrcodeSupportedFormats.EAN_8,
                Html5QrcodeSupportedFormats.UPC_A,
                Html5QrcodeSupportedFormats.UPC_E,
                Html5QrcodeSupportedFormats.CODE_128,
                Html5QrcodeSupportedFormats.CODE_39,
                Html5QrcodeSupportedFormats.ITF,
                Html5QrcodeSupportedFormats.CODABAR
            ],
            verbose: false
        });
        barcodeScanner = activeScanner;
        await activeScanner.start(
            { facingMode: "environment" },
            { fps: 12, qrbox: { width: 300, height: 150 }, aspectRatio: 1.8 },
            decodedText => void onBarcodeScanSuccess(decodedText),
            function () { /* Ştrix-kod görünənədək oxumağa davam et. */ }
        );
        if (scanSequence !== barcodeLookupSequence || barcodeScanHandled) {
            try { await activeScanner.stop(); } catch (_) {}
            return;
        }
        barcodeScannerRunning = true;
        barcodeCameraStatus.textContent = "Kamera aktivdir";
    } catch (error) {
        if (scanSequence !== barcodeLookupSequence) return;
        barcodeScannerRunning = false;
        barcodeCameraStatus.textContent = "Kamera açılmadı";
        barcodeScanError.textContent = error?.message || "Telefon kamerası açılmadı. Kamera icazəsini yoxlayıb səhifəni HTTPS ünvanından açın.";
        barcodeScanError.hidden = false;
        console.error("Ştrix-kod kamerası açılmadı:", error);
    }
}

async function onBarcodeScanSuccess(decodedText, manual = false) {
    if (barcodeScanHandled) return;
    const barcode = String(decodedText || "").trim();
    if (!barcode) return;
    barcodeScanHandled = true;
    const lookupSequence = ++barcodeLookupSequence;
    barcodeApiReady = false;
    barcodeScanResult.hidden = true;
    barcodeScanError.hidden = true;
    await stopBarcodeScanner();
    if (lookupSequence !== barcodeLookupSequence) return;
    barcodeCameraCard.hidden = true;
    barcodeCameraStatus.textContent = "Kod oxundu";
    try {
        const payload = await requestIssueGoodsApi("barcode-lookup", { barcode });
        if (lookupSequence !== barcodeLookupSequence) return;
        if (!Object.prototype.hasOwnProperty.call(payload, "product")) {
            throw new Error("Ştrix-kod serveri hazır deyil. Apps Script-in yeni versiyasını yayımlayın.");
        }
        barcodeApiReady = true;
        barcodeCurrentProduct = payload.product || { barcode, name: "", unit: "ədəd", quantity: 0, totalValue: 0, unitCost: 0 };
        const measuredUnit = /^(kq|kg|kiloqram|kilogram|metr|m)$/i.test(barcodeCurrentProduct.unit || "");
        const automaticallyAdded = !manual && !measuredUnit && currentAuthUser?.uid === LIMAN_ADMIN_UID
            && Boolean(barcodeCurrentProduct.name) && Number(barcodeCurrentProduct.quantity) >= 1
            && addBarcodeIssueCartItem(barcodeCurrentProduct, 1);
        renderBarcodeIssueCart();
        renderBarcodeScanResult(barcodeCurrentProduct, { automaticallyAdded });
    } catch (error) {
        if (lookupSequence !== barcodeLookupSequence) return;
        barcodeApiReady = false;
        barcodeScanError.textContent = error.message || "Mal məlumatını almaq olmadı. İnternet bağlantısını yoxlayın.";
        barcodeScanError.hidden = false;
        barcodeScanAgainButton.hidden = false;
    }
}

function formatBarcodeMoney(value) {
    return new Intl.NumberFormat("az-AZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0) + " ₼";
}

function renderBarcodeScanResult(product, scanResult = {}) {
    barcodeScanResult.replaceChildren();
    barcodeScanResult.hidden = false;
    barcodeScanAgainButton.hidden = false;
    const isKnown = Boolean(product?.name);
    const title = document.createElement("h3");
    title.textContent = isKnown ? product.name : "Yeni ştrix-kod tapıldı";
    const code = document.createElement("span");
    code.className = "barcode-result-code";
    code.textContent = "Ştrix-kod · " + product.barcode;
    const details = document.createElement("p");
    if (isKnown) {
        const unknownQuantity = Number(product.unknownPriceQuantity) || 0;
        details.textContent = unknownQuantity > 0
            ? `Anbarda ${formatIssueQuantity(product.quantity)} ${product.unit || "ədəd"} var · qiyməti məlum olan hissə ${formatBarcodeMoney(product.totalValue)} · qiyməti məlum olmayan ${formatIssueQuantity(unknownQuantity)} ${product.unit || "ədəd"}`
            : `Anbarda ${formatIssueQuantity(product.quantity)} ${product.unit || "ədəd"} var · dəyəri ${formatBarcodeMoney(product.totalValue)}`;
    } else {
        details.textContent = "Bu kod hələ yeni sistemdə yoxdur. Mal məlumatını bir dəfə yazıb ilk qalığı əlavə edin.";
    }
    barcodeScanResult.append(title, code, details);

    if (isKnown) {
        const quantityInCart = barcodeIssueCart.find(item => item.barcode === product.barcode)?.quantity || 0;
        const scanStatus = document.createElement("strong");
        scanStatus.className = scanResult.automaticallyAdded ? "barcode-scan-added" : "barcode-scan-count";
        scanStatus.textContent = scanResult.automaticallyAdded
            ? `Bu skanla 1 ${product.unit || "ədəd"} əlavə olundu · siyahıda ${formatIssueQuantity(quantityInCart)} ${product.unit || "ədəd"} var`
            : `Təhvil siyahısında: ${formatIssueQuantity(quantityInCart)} ${product.unit || "ədəd"}`;
        barcodeScanResult.append(scanStatus);
    }

    const actions = document.createElement("div");
    actions.className = "barcode-result-actions";
    const receive = document.createElement("button");
    receive.type = "button";
    receive.className = "primary-button";
    receive.textContent = isKnown ? "Anbara əlavə et" : "Yeni malı qeyd et";
    receive.disabled = currentAuthUser?.uid !== LIMAN_ADMIN_UID;
    receive.addEventListener("click", openBarcodeReceiptDialog);
    actions.append(receive);
    if (isKnown && currentAuthUser?.uid === LIMAN_ADMIN_UID) {
        const inCart = barcodeIssueCart.find(item => item.barcode === product.barcode)?.quantity || 0;
        const remaining = Math.max(0, Math.round((Number(product.quantity) - inCart) * 1e9) / 1e9);
        const quantityField = document.createElement("label");
        quantityField.className = "issue-goods-field barcode-result-quantity";
        const label = document.createElement("span");
        label.textContent = `Veriləcək miqdar (${product.unit || "ədəd"})`;
        const quantity = document.createElement("input");
        quantity.type = "number";
        quantity.min = "0";
        quantity.step = "any";
        quantity.inputMode = "decimal";
        quantity.max = String(remaining);
        quantity.value = remaining > 0 ? String(Math.min(1, remaining)) : "";
        quantity.disabled = remaining <= 0;
        quantityField.append(label, quantity);
        const issue = document.createElement("button");
        issue.type = "button";
        issue.className = "secondary-button";
        issue.textContent = "Təhvil siyahısına əlavə et";
        issue.disabled = remaining <= 0 || barcodeIssueSubmissionPending;
        issue.addEventListener("click", () => {
            if (!quantity.reportValidity()) return;
            const value = Number(quantity.value);
            if (!Number.isFinite(value) || value <= 0 || value > remaining) {
                showActionToast("Miqdarı 0-dan çox və qalıqdan artıq olmayacaq şəkildə yazın.");
                return;
            }
            if (addBarcodeIssueCartItem(product, value)) renderBarcodeScanResult(product);
        });
        actions.append(quantityField, issue);
    }
    barcodeScanResult.append(actions);

    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID) {
        const notice = document.createElement("small");
        notice.className = "barcode-admin-notice";
        notice.textContent = "Anbara əlavə və təhvil əməliyyatları administrator hesabı ilə edilir.";
        barcodeScanResult.append(notice);
    }
}

function addBarcodeIssueCartItem(product, quantity) {
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID) return false;
    if (!Number.isFinite(quantity) || quantity <= 0) return false;
    if (barcodeIssueSubmissionPending) {
        showActionToast("Əvvəl serverdə gözləyən təhvilin nəticəsini dəqiqləşdirin.");
        return false;
    }
    const existing = barcodeIssueCart.find(item => item.barcode === product.barcode);
    const available = Number(product.quantity) || 0;
    const nextQuantity = (existing?.quantity || 0) + quantity;
    if (nextQuantity > available + 0.0000001) {
        showActionToast(`Qalıq kifayət etmir. Bu maldan ${formatIssueQuantity(available)} ${product.unit || "ədəd"} var.`);
        return false;
    }
    if (existing) {
        existing.quantity = nextQuantity;
        existing.available = available;
        existing.name = product.name;
        existing.unit = product.unit || existing.unit || "ədəd";
    }
    else {
        if (barcodeIssueCart.length >= 50) {
            showActionToast("Bir təhvildə ən çox 50 fərqli mal seçmək olar.");
            return false;
        }
        barcodeIssueCart.push({ barcode: product.barcode, name: product.name, unit: product.unit || "ədəd", quantity, available });
    }
    barcodeIssueCartRequestId = "";
    renderBarcodeIssueCart();
    showActionToast(`${product.name} · siyahıda ${formatIssueQuantity(nextQuantity)} ${product.unit || "ədəd"}.`);
    return true;
}

function renderBarcodeIssueCart() {
    if (!barcodeIssueCartElement) return;
    barcodeIssueCartList.replaceChildren();
    barcodeIssueCartElement.hidden = barcodeIssueCart.length === 0;
    let totalQuantity = 0;
    barcodeIssueCart.forEach((item, index) => {
        totalQuantity += item.quantity;
        const row = document.createElement("li");
        row.className = "barcode-issue-cart-item";
        const copy = document.createElement("div");
        copy.className = "barcode-issue-cart-copy";
        const name = document.createElement("strong");
        name.textContent = item.name;
        const code = document.createElement("span");
        code.textContent = `Kod: ${item.barcode}`;
        copy.append(name, code);
        const amountWrap = document.createElement("div");
        amountWrap.className = "barcode-issue-cart-amount";
        const amount = document.createElement("input");
        amount.className = "barcode-issue-cart-quantity";
        amount.type = "number";
        amount.min = "0";
        amount.step = "any";
        amount.inputMode = "decimal";
        amount.max = String(item.available);
        amount.value = String(item.quantity);
        amount.setAttribute("aria-label", `${item.name} təhvil miqdarı`);
        amount.disabled = barcodeIssueSubmissionPending;
        const unit = document.createElement("span");
        unit.textContent = item.unit;
        amountWrap.append(amount, unit);
        amount.addEventListener("change", () => {
            const nextQuantity = Number(amount.value);
            if (!Number.isFinite(nextQuantity) || nextQuantity <= 0 || nextQuantity > item.available) {
                showActionToast(`Miqdar 0-dan çox və ${formatIssueQuantity(item.available)}-dan artıq olmamalıdır.`);
                amount.value = String(item.quantity);
                return;
            }
            item.quantity = nextQuantity;
            barcodeIssueCartRequestId = "";
            barcodeIssuePendingRecord = null;
            renderBarcodeIssueCart();
        });
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "barcode-issue-cart-remove";
        remove.setAttribute("aria-label", `${item.name} siyahıdan sil`);
        remove.textContent = "×";
        remove.disabled = barcodeIssueSubmissionPending;
        remove.addEventListener("click", () => {
            if (barcodeIssueSubmissionPending) return;
            barcodeIssueCart.splice(index, 1);
            barcodeIssueCartRequestId = "";
            renderBarcodeIssueCart();
        });
        row.append(copy, amountWrap, remove);
        barcodeIssueCartList.append(row);
    });
    barcodeIssueCartCount.textContent = `${barcodeIssueCart.length} fərqli mal`;
    barcodeIssueCartTotal.textContent = `${formatIssueQuantity(totalQuantity)} vahid`;
    barcodeIssueCartClearButton.disabled = barcodeIssueSubmissionPending || barcodeIssueCart.length === 0;
    barcodeIssueCartSubmitButton.disabled = barcodeIssueSubmissionPending || barcodeIssueCart.length === 0 || !barcodeApiReady || currentAuthUser?.uid !== LIMAN_ADMIN_UID;
}

function setBarcodeIssueSubmissionPending(pending) {
    barcodeIssueSubmissionPending = Boolean(pending);
    [issueGoodsDepartmentInput, issueGoodsRecipientInput, issueGoodsPurposeInput, issueGoodsDateInput]
        .forEach(input => { input.disabled = barcodeIssueSubmissionPending; });
    barcodeIssueCartClearButton.disabled = barcodeIssueSubmissionPending || barcodeIssueCart.length === 0;
    renderBarcodeIssueCart();
}

function openBarcodeIssueBatchDialog() {
    if (barcodeIssueSubmissionPending || currentAuthUser?.uid !== LIMAN_ADMIN_UID || !barcodeApiReady || !barcodeIssueCart.length) {
        showActionToast("Təhvil siyahısı boşdur və ya server bağlantısı hazır deyil.");
        return;
    }
    barcodeIssueBatchMode = true;
    barcodeIssueProduct = null;
    selectedIssueStockItem = { "Malın Adı": "Bir neçə mal", "Kod": "Ştrix-kodlu səbət", "Say": "1" };
    issueGoodsForm.reset();
    issueGoodsQuantityField.hidden = true;
    issueGoodsQuantityInput.required = false;
    issueGoodsQuantityInput.value = "";
    issueGoodsSelected.replaceChildren();
    const list = document.createElement("ul");
    list.className = "barcode-batch-review-list";
    barcodeIssueCart.forEach(item => {
        const row = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = item.name;
        const quantity = document.createElement("span");
        quantity.textContent = `${formatIssueQuantity(item.quantity)} ${item.unit}`;
        row.append(name, quantity);
        list.append(row);
    });
    const note = document.createElement("span");
    note.className = "barcode-batch-review-note";
    note.textContent = `${barcodeIssueCart.length} fərqli mal eyni işçiyə və eyni tarixlə təhvil veriləcək.`;
    issueGoodsSelected.append(list, note);
    issueGoodsDateInput.value = localDateInputValue();
    issueGoodsFormStatus.textContent = "";
    issueGoodsSubmitButton.textContent = "Təhvili təsdiqlə →";
    issueGoodsSubmitButton.disabled = false;
    issueGoodsDialog.showModal();
}

function resetIssueGoodsDialogMode() {
    barcodeIssueBatchMode = false;
    barcodeIssueProduct = null;
    issueGoodsQuantityField.hidden = false;
    issueGoodsQuantityInput.required = true;
    issueGoodsSubmitButton.textContent = "Təhvil ver →";
}

function openBarcodeReceiptDialog() {
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID) {
        showActionToast("Anbara əlavə etmək yalnız administrator hesabı ilə mümkündür.");
        return;
    }
    if (!barcodeCurrentProduct?.barcode || !barcodeApiReady) {
        showActionToast("Əvvəl ştrix-kodu oxudun.");
        return;
    }
    const known = Boolean(barcodeCurrentProduct.name);
    barcodeReceiptForm.reset();
    barcodeProductUnitInput.querySelectorAll("[data-legacy-unit]").forEach(option => option.remove());
    barcodeReceiptTitle.textContent = known ? "Anbara mal əlavə et" : "Yeni malı qeyd et";
    barcodeReceiptCodeValue.textContent = barcodeCurrentProduct.barcode;
    barcodeProductNameInput.value = known ? barcodeCurrentProduct.name : "";
    barcodeProductNameInput.readOnly = known;
    const unit = known ? (barcodeCurrentProduct.unit || "ədəd") : "ədəd";
    if (![...barcodeProductUnitInput.options].some(option => option.value === unit)) {
        const legacyOption = document.createElement("option");
        legacyOption.value = unit;
        legacyOption.textContent = unit;
        legacyOption.dataset.legacyUnit = "true";
        barcodeProductUnitInput.append(legacyOption);
    }
    barcodeProductUnitInput.value = unit;
    barcodeProductUnitInput.disabled = known;
    barcodeReceiptDateInput.value = localDateInputValue();
    barcodeReceiptUnitPriceInput.value = "";
    barcodeReceiptTypeInput.value = "purchase";
    barcodeReceiptUnitPriceInput.required = true;
    barcodeReceiptUnitPriceInput.placeholder = "Vahid alış qiyməti";
    barcodeSupplierInput.value = "";
    barcodeReceiptQuantityInput.value = "";
    barcodeReceiptStatus.textContent = "";
    barcodeReceiptNote.textContent = "Məbləğ miqdar × vahid qiyməti kimi hesablanacaq.";
    updateBarcodeReceiptTotal();
    barcodeReceiptDialog.showModal();
    requestAnimationFrame(() => (known ? barcodeSupplierInput : barcodeProductNameInput).focus());
}

function updateBarcodeReceiptTotal() {
    if (!barcodeReceiptUnitPriceInput.value.trim()) {
        barcodeReceiptTotal.textContent = barcodeReceiptTypeInput.value === "opening" ? "Qiyməti məlum deyil" : "Qiyməti daxil edin";
        return;
    }
    const quantity = Number(barcodeReceiptQuantityInput.value);
    const price = Number(barcodeReceiptUnitPriceInput.value);
    barcodeReceiptTotal.textContent = formatBarcodeMoney((Number.isFinite(quantity) ? quantity : 0) * (Number.isFinite(price) ? price : 0));
}

async function submitBarcodeReceipt(event) {
    event.preventDefault();
    if (barcodeReceiptSaving || !barcodeReceiptForm.reportValidity()) return;
    if (!Number.isFinite(Number(barcodeReceiptQuantityInput.value)) || Number(barcodeReceiptQuantityInput.value) <= 0) {
        barcodeReceiptStatus.textContent = "Miqdar 0-dan çox olmalıdır.";
        return;
    }
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID || !barcodeApiReady || !barcodeCurrentProduct) {
        barcodeReceiptStatus.textContent = "Server bağlantısı hazır deyil və ya bu hesabın yazma icazəsi yoxdur.";
        return;
    }
    const isNew = !barcodeCurrentProduct.name;
    const record = {
        id: `bc-${isNew ? "register" : "receive"}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
        barcode: barcodeCurrentProduct.barcode,
        name: barcodeProductNameInput.value.trim(),
        unit: barcodeProductUnitInput.value.trim(),
        supplier: barcodeSupplierInput.value.trim(),
        date: barcodeReceiptDateInput.value || localDateInputValue(),
        quantity: Number(barcodeReceiptQuantityInput.value),
        unitPrice: barcodeReceiptUnitPriceInput.value.trim() === "" ? null : Number(barcodeReceiptUnitPriceInput.value),
        movementType: barcodeReceiptTypeInput.value
    };
    barcodeReceiptSaving = true;
    barcodeReceiptSubmitButton.disabled = true;
    barcodeReceiptStatus.textContent = "Mal qəbulu Google Sheets-ə yazılır…";
    try {
        const idToken = await currentAuthUser.getIdToken();
        await fetch(issueGoodsApiUrl, {
            method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify({ action: isNew ? "barcode-register" : "barcode-receive", record, idToken })
        });
        let confirmed = false;
        let confirmationError = null;
        for (let attempt = 0; attempt < 5 && !confirmed; attempt++) {
            if (attempt) await new Promise(resolve => setTimeout(resolve, 500));
            try {
                const result = await requestIssueGoodsApi("barcode-status", { requestId: record.id });
                confirmed = result.processed === true;
                if (result.error) throw new Error(result.error);
            } catch (error) { confirmationError = error; }
        }
        if (!confirmed) throw confirmationError || new Error("Server əməliyyatı təsdiqləmədi. Tarixçəni yeniləyib yoxlayın.");
        barcodeReceiptDialog.close();
        showActionToast("Malın girişi yadda saxlanıldı.");
        await onBarcodeScanSuccessRefresh(record.barcode);
    } catch (error) {
        barcodeReceiptStatus.textContent = error.message || "Mal girişini yadda saxlamaq olmadı.";
        showActionToast(error.message || "Mal girişini yadda saxlamaq olmadı.");
    } finally {
        barcodeReceiptSaving = false;
        barcodeReceiptSubmitButton.disabled = false;
    }
}

async function onBarcodeScanSuccessRefresh(barcode) {
    try {
        const payload = await requestIssueGoodsApi("barcode-lookup", { barcode });
        if (payload?.product) {
            barcodeCurrentProduct = payload.product;
            renderBarcodeScanResult(payload.product);
        }
    } catch (error) {
        console.warn("Ştrix-kod qalığı yenilənmədi:", error);
    }
}

async function stopScanner() {
    if (!scanner) return;

    try {
        if (scannerRunning) await scanner.stop();
    } catch (error) {
        console.warn("Kamera dayandırılarkən xəta:", error);
    }

    scannerRunning = false;
    try {
        scanner.clear();
    } catch (error) {
        // Skaner artıq təmizlənibsə, davam et.
    }
    scanner = null;
}

async function startScan() {
    scanHandled = false;
    scanError.hidden = true;
    scanError.textContent = "";
    scanCameraStatus.textContent = "Kamera hazırlanır";
    showView("scan");

    // Skaner görünən olduqdan sonra kameranı başladırıq.
    await new Promise(resolve => requestAnimationFrame(resolve));

    try {
        if (!window.Html5Qrcode) throw new Error("QR skaner kitabxanası yüklənmədi.");

        scanner = new Html5Qrcode("reader", {
            formatsToSupport: [Html5QrcodeSupportedFormats.QR_CODE],
            verbose: false
        });

        await scanner.start(
            { facingMode: "environment" },
            { fps: 10, qrbox: { width: 250, height: 250 }, aspectRatio: 1 },
            onScanSuccess,
            function () { /* Kod tapılana qədər skan etməyə davam et. */ }
        );
        scannerRunning = true;
        scanCameraStatus.textContent = "Kamera aktivdir";
    } catch (error) {
        scannerRunning = false;
        scanCameraStatus.textContent = "Kamera açılmadı";
        scanError.textContent = "Arxa kameranı açmaq mümkün olmadı. Kamera icazəsini yoxlayıb yenidən cəhd edin.";
        scanError.hidden = false;
        console.error(error);
    }
}

async function onScanSuccess(decodedText) {
    if (scanHandled) return;
    scanHandled = true;

    const ref = decodedText.trim();
    await stopScanner();
    renderResult(ref);
    showView("result");
}

function renderResult(ref) {
    document.getElementById("ref-title").textContent = "Rəf: " + ref;
    const listContainer = document.getElementById("product-list");
    listContainer.replaceChildren();

    const found = anbarData.filter(item => (item["Rəf"] || "").trim() === ref);
    if (found.length === 0) {
        const empty = document.createElement("li");
        empty.className = "empty-result";
        empty.textContent = anbarData.length === 0
            ? "Cədvəl məlumatları yüklənməyib. Google Sheets CSV linkini yoxlayın."
            : "Bu rəfdə heç bir mal tapılmadı.";
        listContainer.appendChild(empty);
        return;
    }

    found.forEach(item => {
        const row = document.createElement("li");
        row.className = "product-row";

        const name = document.createElement("strong");
        name.textContent = item["Malın Adı"] || "Adsız mal";

        const count = document.createElement("span");
        count.className = "count-badge";
        count.textContent = "Say: " + (item["Say"] || "0");

        row.append(name, count);
        listContainer.appendChild(row);
    });
}

async function returnHome() {
    await stopScanner();
    scanHandled = false;
    showView("home");
}

function readMarayWaterCache() {
    try {
        const records = JSON.parse(localStorage.getItem(marayWaterStorageKey) || "[]");
        return Array.isArray(records) ? records : [];
    } catch { return []; }
}

function readPendingMarayWaterRecords() {
    try {
        const records = JSON.parse(localStorage.getItem(marayWaterPendingKey) || "[]");
        return Array.isArray(records) ? records : [];
    } catch { return []; }
}

function saveMarayWaterCache(records) {
    marayWaterRecords = records;
    localStorage.setItem(marayWaterStorageKey, JSON.stringify(records));
    renderMarayWaterRecords();
}

function formatMarayWaterDate(value) {
    const [year, month, day] = String(value || "").split("-").map(Number);
    if (!year || !month || !day) return "Tarix qeyd edilməyib";
    return new Date(year, month - 1, day).toLocaleDateString("az-AZ", { day: "2-digit", month: "long", year: "numeric" });
}

function refreshMarayWaterAllocationRowNumbers() {
    const rows = [...marayWaterAllocationRows.querySelectorAll(".maray-water-allocation-row")];
    rows.forEach((row, index) => {
        const placeInput = row.querySelector("[data-allocation-place]");
        placeInput.setAttribute("aria-label", `${index + 1}-ci təhvil yeri`);
        if (!placeInput.value) placeInput.placeholder = index === 0 ? "1-ci post" : index === 1 ? "2-ci post" : index === 2 ? "İdarə" : "Təhvil yeri";
        const quantityInput = row.querySelector("[data-allocation-quantity]");
        quantityInput.setAttribute("aria-label", `${index + 1}-ci yer üçün butulka sayı`);
    });
    marayWaterAddAllocationButton.disabled = rows.length >= 20;
    marayWaterAddAllocationButton.setAttribute("aria-disabled", String(rows.length >= 20));
}

function addMarayWaterAllocationRow(values = {}, removable = false) {
    const row = document.createElement("div");
    row.className = "maray-water-allocation-row";

    const quantityLabel = document.createElement("label");
    quantityLabel.className = "maray-water-allocation-quantity";
    const quantityName = document.createElement("span");
    quantityName.className = "visually-hidden";
    quantityName.textContent = "Butulka sayı";
    const quantityInput = document.createElement("input");
    quantityInput.type = "number";
    quantityInput.min = "1";
    quantityInput.max = "100000";
    quantityInput.step = "1";
    quantityInput.inputMode = "numeric";
    quantityInput.placeholder = "0";
    quantityInput.dataset.allocationQuantity = "";
    quantityInput.value = values.bottles || "";
    quantityLabel.append(quantityName, quantityInput);

    const placeLabel = document.createElement("label");
    placeLabel.className = "maray-water-allocation-place";
    const placeName = document.createElement("span");
    placeName.className = "visually-hidden";
    placeName.textContent = "Təhvil yeri";
    const placeInput = document.createElement("input");
    placeInput.type = "text";
    placeInput.maxLength = 100;
    placeInput.autocomplete = "off";
    placeInput.dataset.allocationPlace = "";
    placeInput.value = values.destination || "";
    placeLabel.append(placeName, placeInput);

    row.append(quantityLabel, placeLabel);
    if (removable) {
        const removeButton = document.createElement("button");
        removeButton.type = "button";
        removeButton.className = "maray-water-remove-allocation";
        removeButton.setAttribute("aria-label", "Bu təhvil yerini sil");
        removeButton.textContent = "×";
        removeButton.addEventListener("click", () => {
            row.remove();
            refreshMarayWaterAllocationRowNumbers();
        });
        row.appendChild(removeButton);
    }
    marayWaterAllocationRows.appendChild(row);
    refreshMarayWaterAllocationRowNumbers();
}

function resetMarayWaterAllocationRows() {
    marayWaterAllocationRows.replaceChildren();
    addMarayWaterAllocationRow();
    addMarayWaterAllocationRow();
    addMarayWaterAllocationRow();
}

function clearMarayWaterEditMode() {
    editingMarayWaterId = null;
    marayWaterForm.classList.remove("is-editing");
    marayWaterSaveButton.innerHTML = '<span aria-hidden="true">＋</span> Qaiməni yadda saxla';
    marayWaterCancelEditButton.hidden = true;
}

function resetMarayWaterForm() {
    marayWaterForm.reset();
    resetMarayWaterAllocationRows();
    marayWaterDateInput.value = localDateInputValue();
    clearMarayWaterEditMode();
}

function beginMarayWaterEdit(record) {
    if (!currentAuthUser) {
        showActionToast("Qaiməni redaktə etmək üçün təsdiqlənmiş hesabınıza daxil olun.");
        return;
    }
    if (marayWaterSaving) return;
    editingMarayWaterId = record.id;
    marayWaterDateInput.value = record.date || localDateInputValue();
    marayWaterAllocationRows.replaceChildren();
    (record.allocations || []).forEach((allocation, index) => addMarayWaterAllocationRow(allocation, index > 0));
    if (!record.allocations?.length) addMarayWaterAllocationRow();
    marayWaterRecipientInput.value = record.recipient || "";
    marayWaterNoteInput.value = record.note || "";
    marayWaterSaveButton.innerHTML = '<span aria-hidden="true">✓</span> Dəyişikliyi yadda saxla';
    marayWaterCancelEditButton.hidden = false;
    marayWaterForm.classList.add("is-editing");
    marayWaterSyncNote.textContent = `${formatMarayWaterDate(record.date)} tarixli qaiməni redaktə edirsiniz.`;
    marayWaterForm.scrollIntoView({ behavior: "smooth", block: "start" });
    marayWaterDateInput.focus({ preventScroll: true });
}

function marayWaterRecordsMatch(first, second) {
    if (!first || !second) return false;
    if (String(first.date) !== String(second.date)
        || String(first.recipient || "") !== String(second.recipient || "")
        || String(first.note || "") !== String(second.note || "")) return false;
    const firstAllocations = first.allocations || [];
    const secondAllocations = second.allocations || [];
    return firstAllocations.length === secondAllocations.length
        && firstAllocations.every((item, index) =>
            String(item.destination || "") === String(secondAllocations[index].destination || "")
            && Number(item.bottles) === Number(secondAllocations[index].bottles));
}

function collectMarayWaterAllocations() {
    const rows = [...marayWaterAllocationRows.querySelectorAll(".maray-water-allocation-row")];
    const allocations = [];
    for (const row of rows) {
        const destinationInput = row.querySelector("[data-allocation-place]");
        const quantityInput = row.querySelector("[data-allocation-quantity]");
        const destination = destinationInput.value.trim();
        const rawQuantity = quantityInput.value.trim();
        if (!destination && !rawQuantity) continue;
        const bottles = Number(rawQuantity);
        if (!destination || !Number.isInteger(bottles) || bottles < 1 || bottles > 100000) {
            showActionToast("Hər sətirdə təhvil yerini və butulka sayını tamamlayın.");
            (destination ? quantityInput : destinationInput).focus();
            return null;
        }
        allocations.push({ destination, bottles });
    }
    if (!allocations.length) {
        showActionToast("Ən azı bir təhvil yeri və butulka sayı yazın.");
        marayWaterAllocationRows.querySelector("[data-allocation-place]")?.focus();
        return null;
    }
    return allocations;
}

function renderMarayWaterRecords() {
    const savedDestination = marayWaterDestinationFilter.value;
    const destinations = [...new Map(marayWaterRecords.flatMap(record => record.allocations || [])
        .map(item => String(item.destination || "").trim())
        .filter(Boolean)
        .map(name => [name.replace(/\s+/g, " ").toLocaleLowerCase("az-AZ"), name])).values()]
        .sort((a, b) => a.localeCompare(b, "az-AZ"));
    marayWaterDestinationFilter.replaceChildren(new Option("Bütün yerlər", ""));
    destinations.forEach(name => marayWaterDestinationFilter.add(new Option(name, name)));
    marayWaterDestinationFilter.value = destinations.includes(savedDestination) ? savedDestination : "";

    const month = marayWaterMonthFilter.value;
    const destinationKey = marayWaterDestinationFilter.value.trim().replace(/\s+/g, " ").toLocaleLowerCase("az-AZ");
    const records = marayWaterRecords.map(record => ({
        ...record,
        reportAllocations: (record.allocations || []).filter(item => {
            const sameMonth = !month || String(record.date || "").slice(0, 7) === month;
            const sameDestination = !destinationKey || String(item.destination || "").trim().replace(/\s+/g, " ").toLocaleLowerCase("az-AZ") === destinationKey;
            return sameMonth && sameDestination;
        })
    })).filter(record => record.reportAllocations.length)
        .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
    const totalBottles = records.reduce((sum, record) => sum + record.reportAllocations.reduce((total, item) => total + (Number(item.bottles) || 0), 0), 0);
    marayWaterCount.textContent = `${records.length} qaimə`;
    marayWaterTotal.textContent = `${totalBottles} butulka`;
    marayWaterRecordList.replaceChildren();
    if (!records.length) {
        const empty = document.createElement("li");
        empty.className = "maray-water-empty";
        empty.textContent = marayWaterRecords.length
            ? "Seçilmiş ay və təhvil yeri üçün qeyd tapılmadı."
            : "Hələ Məray Su təhvili qeyd edilməyib.";
        marayWaterRecordList.appendChild(empty);
        return;
    }
    records.forEach(record => {
        const card = document.createElement("li");
        card.className = "maray-water-record-card";
        const top = document.createElement("div");
        top.className = "maray-water-record-top";
        const heading = document.createElement("div");
        heading.className = "maray-water-record-heading";
        const kicker = document.createElement("span");
        kicker.className = "maray-water-record-kicker";
        kicker.textContent = "MƏRAY SU  ·  TƏHVİL QAİMƏSİ";
        const destination = document.createElement("strong");
        destination.className = "maray-water-record-destination";
        destination.textContent = formatMarayWaterDate(record.date);
        heading.append(kicker, destination);

        const actions = document.createElement("div");
        actions.className = "maray-water-record-actions";
        const quantity = document.createElement("span");
        quantity.className = "maray-water-record-quantity";
        const bottleTotal = record.reportAllocations.reduce((sum, item) => sum + (Number(item.bottles) || 0), 0);
        quantity.textContent = `${bottleTotal} butulka`;
        const editButton = document.createElement("button");
        editButton.className = "maray-water-edit-button";
        editButton.type = "button";
        editButton.dataset.editMarayWater = record.id;
        editButton.setAttribute("aria-label", "Məray Su qaiməsini redaktə et");
        editButton.title = "Qaiməni redaktə et";
        editButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"/></svg>';
        const deleteButton = document.createElement("button");
        deleteButton.className = "maray-water-delete-button";
        deleteButton.type = "button";
        deleteButton.dataset.deleteMarayWater = record.id;
        deleteButton.setAttribute("aria-label", "Məray Su qaiməsini sil");
        deleteButton.title = "Qaiməni sil";
        deleteButton.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5"/></svg>';
        actions.append(quantity, editButton, deleteButton);
        top.append(heading, actions);

        const allocationList = document.createElement("div");
        allocationList.className = "maray-water-record-allocations";
        record.reportAllocations.forEach(allocation => {
            const allocationLine = document.createElement("div");
            allocationLine.className = "maray-water-record-allocation";
            const place = document.createElement("span");
            place.textContent = allocation.destination || "Təhvil yeri qeyd edilməyib";
            const amount = document.createElement("strong");
            amount.textContent = `${Number(allocation.bottles) || 0} butulka`;
            allocationLine.append(place, amount);
            allocationList.appendChild(allocationLine);
        });

        const details = document.createElement("div");
        details.className = "maray-water-record-details";
        const recipient = document.createElement("span");
        recipient.textContent = `Qəbul edən: ${record.recipient || "—"}`;
        details.append(recipient);
        card.append(top, allocationList, details);
        if (record.note) {
            const note = document.createElement("p");
            note.className = "maray-water-record-note";
            note.textContent = record.note;
            card.appendChild(note);
        }
        marayWaterRecordList.appendChild(card);
    });
}

function normalizeMarayWaterRecords(payload) {
    if (payload?.ok === false || payload?.success === false) {
        throw new Error(payload.error || payload.message || "Məray Su cədvəlindən cavab alınmadı.");
    }
    const source = Array.isArray(payload) ? payload : payload?.records;
    if (!Array.isArray(source)) throw new Error("Məray Su cədvəlində qeydlər tapılmadı.");
    return source.map(record => ({
        id: String(record.id || record.recordId || ""),
        date: String(record.date || ""),
        allocations: Array.isArray(record.allocations)
            ? record.allocations.map(item => ({ destination: String(item.destination || ""), bottles: Math.max(0, Math.floor(Number(item.bottles) || 0)) }))
            : record.destination ? [{ destination: String(record.destination), bottles: Math.max(0, Math.floor(Number(record.bottles) || 0)) }] : [],
        recipient: String(record.recipient || ""),
        note: String(record.note || "")
    })).filter(record => record.id);
}

async function fetchMarayWaterRecordsFromCloud() {
    if (!marayWaterApiUrl) throw new Error("Məray Su üçün Google Sheets bağlantısı qurulmayıb.");
    if (!currentAuthUser) throw new Error("Məray Su qeydləri üçün təsdiqlənmiş hesaba daxil olun.");
    const idToken = await currentAuthUser.getIdToken();
    return new Promise((resolve, reject) => {
        const callbackName = `__limanMarayCallback_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        const script = document.createElement("script");
        let settled = false;
        const cleanup = () => {
            clearTimeout(timeout);
            script.remove();
            try { delete window[callbackName]; } catch { window[callbackName] = undefined; }
        };
        const finish = (error, result) => {
            if (settled) return;
            settled = true;
            cleanup();
            if (error) reject(error);
            else resolve(result);
        };
        const timeout = setTimeout(() => finish(new Error("Google Sheets-dən cavab gecikdi.")), 20000);
        window[callbackName] = payload => {
            try { finish(null, normalizeMarayWaterRecords(payload)); }
            catch (error) { finish(error); }
        };
        script.async = true;
        script.onerror = () => finish(new Error("Məray Su Google Sheets bağlantısı açıla bilmədi."));
        const separator = marayWaterApiUrl.includes("?") ? "&" : "?";
        script.src = `${marayWaterApiUrl}${separator}callback=${encodeURIComponent(callbackName)}&idToken=${encodeURIComponent(idToken)}&_=${Date.now()}`;
        document.head.appendChild(script);
    });
}

async function postMarayWaterMutation(action, record) {
    if (!currentAuthUser) throw new Error("Məray Su qaiməsi üçün hesaba daxil olun.");
    const idToken = await currentAuthUser.getIdToken();
    await fetch(marayWaterApiUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify({ action, record, idToken })
    });
}

async function deleteMarayWaterRecord(recordId) {
    try {
        await postMarayWaterMutation("delete", { id: recordId });
        const cloudRecords = await fetchMarayWaterRecordsFromCloud();
        if (cloudRecords.some(record => record.id === recordId)) {
            throw new Error("Qaimənin silinməsi Google Sheets-də təsdiqlənmədi. İnterneti yoxlayıb yenidən cəhd edin.");
        }
        saveMarayWaterCache(marayWaterRecords.filter(record => record.id !== recordId));
        removePendingMarayWaterRecord(recordId);
        marayWaterSyncNote.textContent = "Qaimə tətbiqdən və Google Sheets-dən silindi.";
        pendingMarayWaterDelete = null;
        areaRecordDialog.close();
        showActionToast("Məray Su qaiməsi silindi.");
        return true;
    } catch (error) {
        console.error("Məray Su qaiməsi silinmədi", error);
        marayWaterSyncNote.textContent = "Qaimə silinmədi. Google Sheets ilə bağlantını yoxlayın.";
        showActionToast(error.message || "Qaiməni silmək olmadı. İnterneti yoxlayın.");
        return false;
    }
}

async function loadMarayWaterRecords() {
    if (!currentAuthUser) {
        marayWaterRecords = [];
        renderMarayWaterRecords();
        marayWaterSyncNote.textContent = "Qaimələri görmək və yazmaq üçün təsdiqlənmiş hesabınıza daxil olun.";
        return;
    }
    if (!marayWaterApiUrl) {
        marayWaterRecords = [];
        renderMarayWaterRecords();
        marayWaterSyncNote.textContent = "Google Sheets bağlantısı qurulandan sonra qeydlər Excel-ə də yazılacaq.";
        return;
    }
    marayWaterRecords = readMarayWaterCache();
    renderMarayWaterRecords();
    marayWaterSyncNote.textContent = "Məray Su qaimələri yüklənir…";
    try {
        for (const record of readPendingMarayWaterRecords()) {
            try { await postMarayWaterMutation("save", record); } catch (_) { /* İnternet qayıdanda yenidən yoxlanacaq. */ }
        }
        const records = await fetchMarayWaterRecordsFromCloud();
        const cloudIds = new Set(records.map(record => record.id));
        const remainingPending = readPendingMarayWaterRecords().filter(record => !cloudIds.has(record.id));
        const pendingIds = new Set(remainingPending.map(record => record.id));
        const pending = readMarayWaterCache().filter(record => pendingIds.has(record.id));
        const merged = [...records];
        pending.forEach(record => { if (!merged.some(item => item.id === record.id)) merged.push(record); });
        saveMarayWaterCache(merged);
        localStorage.setItem(marayWaterPendingKey, JSON.stringify(remainingPending));
        marayWaterSyncNote.textContent = remainingPending.length
            ? `${remainingPending.length} qaimə internet bərpa olunanda cədvələ göndəriləcək.`
            : "Qeydlər Google Sheets-lə sinxronlaşdırıldı.";
    } catch (error) {
        marayWaterSyncNote.textContent = error.message || "Məray Su qeydləri yüklənmədi.";
    }
}

function addPendingMarayWaterRecord(record) {
    const pending = readPendingMarayWaterRecords().filter(item => item.id !== record.id);
    pending.push(record);
    localStorage.setItem(marayWaterPendingKey, JSON.stringify(pending));
}

function removePendingMarayWaterRecord(recordId) {
    localStorage.setItem(marayWaterPendingKey, JSON.stringify(readPendingMarayWaterRecords().filter(item => item.id !== recordId)));
}

async function openMarayWaterPage() {
    await stopScanner();
    showView("maray-water");
    if (!marayWaterDateInput.value) marayWaterDateInput.value = localDateInputValue();
    await loadMarayWaterRecords();
}

marayWaterForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (marayWaterSaving) return;
    if (!marayWaterForm.reportValidity()) return;
    if (!currentAuthUser) {
        showActionToast("Qaimə yazmaq üçün təsdiqlənmiş hesabınıza daxil olun.");
        openAccountPage("login");
        return;
    }
    if (!marayWaterApiUrl) {
        marayWaterSyncNote.textContent = "Google Sheets bağlantısı hələ qurulmayıb. Tətbiq ayarlarına Web App linki əlavə edilməlidir.";
        showActionToast("Google Sheets bağlantısı hələ qurulmayıb.");
        return;
    }
    const allocations = collectMarayWaterAllocations();
    if (!allocations) return;
    const isEditing = Boolean(editingMarayWaterId);
    const recordId = editingMarayWaterId || `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const record = {
        id: recordId,
        date: marayWaterDateInput.value,
        allocations,
        recipient: marayWaterRecipientInput.value.trim(),
        note: marayWaterNoteInput.value.trim()
    };
    marayWaterSaving = true;
    marayWaterSaveButton.disabled = true;
    marayWaterCancelEditButton.disabled = true;
    addPendingMarayWaterRecord(record);
    saveMarayWaterCache([record, ...marayWaterRecords.filter(item => item.id !== record.id)]);
    if (!isEditing) resetMarayWaterForm();
    marayWaterSyncNote.textContent = isEditing
        ? "Qaimədəki dəyişikliklər Google Sheets-ə göndərilir…"
        : "Qaimə Google Sheets-ə göndərilir…";
    try {
        await postMarayWaterMutation("save", record);
        let confirmed = false;
        for (let attempt = 0; attempt < 4; attempt++) {
            const cloudRecords = await fetchMarayWaterRecordsFromCloud();
            const cloudRecord = cloudRecords.find(item => item.id === record.id);
            if (cloudRecord && (!isEditing || marayWaterRecordsMatch(cloudRecord, record))) {
                saveMarayWaterCache(cloudRecords);
                confirmed = true;
                break;
            }
            if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 500));
        }
        if (!confirmed) throw new Error(isEditing
            ? "Dəyişiklik Google Sheets-də təsdiqlənmədi. Qaimə cihazda saxlanıldı."
            : "Qaimə cədvəldə təsdiqlənmədi.");
        removePendingMarayWaterRecord(record.id);
        if (isEditing) {
            resetMarayWaterForm();
            marayWaterSyncNote.textContent = "Qaimədəki dəyişikliklər Google Sheets-də yadda saxlanıldı.";
            showActionToast("Məray Su qaiməsi yeniləndi.");
        } else {
            marayWaterSyncNote.textContent = "Qaimə Google Sheets-də yadda saxlanıldı.";
            showActionToast("Məray Su qaiməsi yadda saxlanıldı.");
        }
    } catch (error) {
        addPendingMarayWaterRecord(record);
        marayWaterSyncNote.textContent = isEditing
            ? "Dəyişiklik cihazda saxlanıldı, Google Sheets-lə sinxronizasiya gözləyir."
            : "Qaimə cihazda qaldı, amma Google Sheets-ə göndərilməsi təsdiqlənmədi.";
        showActionToast(error.message || (isEditing
            ? "Dəyişiklikləri Google Sheets-ə göndərmək olmadı."
            : "Qaiməni Google Sheets-ə göndərmək olmadı."));
    } finally {
        marayWaterSaving = false;
        marayWaterSaveButton.disabled = false;
        marayWaterCancelEditButton.disabled = false;
    }
});

document.querySelectorAll(".maray-water-open").forEach(button => button.addEventListener("click", () => void openMarayWaterPage()));
marayWaterRecordList.addEventListener("click", event => {
    const editButton = event.target.closest("[data-edit-maray-water]");
    if (editButton) {
        const record = marayWaterRecords.find(item => item.id === editButton.dataset.editMarayWater);
        if (record) beginMarayWaterEdit(record);
        return;
    }
    const deleteButton = event.target.closest("[data-delete-maray-water]");
    if (!deleteButton || !currentAuthUser) return;
    const record = marayWaterRecords.find(item => item.id === deleteButton.dataset.deleteMarayWater);
    if (!record) return;
    pendingMarayWaterDelete = { record, busy: false };
    areaDialogKicker.textContent = "MƏRAY SU QAİMƏSİ";
    renderMarayWaterDeleteConfirmation(record);
    if (!areaRecordDialog.open) areaRecordDialog.showModal();
});
marayWaterCancelEditButton.addEventListener("click", () => {
    if (marayWaterSaving) return;
    resetMarayWaterForm();
    marayWaterSyncNote.textContent = "Yeni Məray Su qaiməsi əlavə edə bilərsiniz.";
});
document.getElementById("maray-water-home").addEventListener("click", () => showView("home"));
marayWaterAddAllocationButton.addEventListener("click", () => {
    if (marayWaterAllocationRows.querySelectorAll(".maray-water-allocation-row").length < 20) addMarayWaterAllocationRow({}, true);
});
marayWaterMonthFilter.addEventListener("input", renderMarayWaterRecords);
marayWaterDestinationFilter.addEventListener("change", renderMarayWaterRecords);
marayWaterFilterClear.addEventListener("click", () => {
    marayWaterMonthFilter.value = "";
    marayWaterDestinationFilter.value = "";
    renderMarayWaterRecords();
});
resetMarayWaterAllocationRows();

function makeAreaCountField(labelText, key, placeholder, type = "text") {
    const label = document.createElement("label");
    label.className = "area-field";
    const caption = document.createElement("span");
    caption.textContent = labelText;
    const input = document.createElement("input");
    input.type = type;
    input.dataset.areaCountValue = key;
    input.placeholder = placeholder;
    input.autocomplete = "off";
    input.required = true;
    if (key === "quantity") {
        input.min = "0";
        input.step = "1";
        input.inputMode = "numeric";
    } else {
        input.maxLength = "120";
    }
    label.append(caption, input);
    return label;
}

function addAreaCountRow(values = {}, focusNew = false) {
    const entry = document.createElement("div");
    entry.className = "area-count-entry";
    entry.dataset.areaCountRow = "";

    const heading = document.createElement("div");
    heading.className = "area-count-entry-heading";
    const title = document.createElement("strong");
    title.className = "area-count-entry-title";
    const remove = document.createElement("button");
    remove.className = "area-count-remove-row";
    remove.type = "button";
    remove.dataset.removeAreaCountRow = "";
    remove.setAttribute("aria-label", "Sayım qeydini sil");
    remove.title = "Bu qeydi sil";
    remove.textContent = "×";
    heading.append(title, remove);

    const fields = document.createElement("div");
    fields.className = "area-count-row-fields";
    const nameField = makeAreaCountField("Əşyanın adı", "name", "Məsələn, yanğın balonu");
    const locationField = makeAreaCountField("Yer / zona", "location", "Məsələn, Post 1");
    const quantityField = makeAreaCountField("Miqdar", "quantity", "0", "number");
    nameField.querySelector("input").value = values.name || "";
    locationField.querySelector("input").value = values.location || "";
    quantityField.querySelector("input").value = values.quantity ?? "";
    fields.append(nameField, locationField, quantityField);
    entry.append(heading, fields);
    areaCountRows.append(entry);
    updateAreaCountRows();
    if (focusNew) nameField.querySelector("input").focus();
}

function updateAreaCountRows() {
    const entries = [...areaCountRows.querySelectorAll("[data-area-count-row]")];
    entries.forEach((entry, index) => {
        entry.querySelector(".area-count-entry-title").textContent = `QEYD ${index + 1}`;
        const remove = entry.querySelector("[data-remove-area-count-row]");
        remove.disabled = entries.length === 1;
    });
    const hasInput = entries.some(entry => [...entry.querySelectorAll("input")].some(input => input.value.trim() !== ""))
        || Boolean(areaCountNoteInput.value.trim());
    areaCountActions.hidden = !hasInput;
    areaCountSaveButton.textContent = editingAreaCountReportId ? "Dəyişiklikləri saxla" : "Yadda saxla";
}

function readAreaCountReports() {
    try {
        const parsed = JSON.parse(localStorage.getItem(areaCountReportsStorageKey) || "[]");
        if (!Array.isArray(parsed)) return [];
        return parsed.filter(report => report && typeof report.id === "string" && Array.isArray(report.items));
    } catch (_) {
        return [];
    }
}

function persistAreaCountReports() {
    try {
        localStorage.setItem(areaCountReportsStorageKey, JSON.stringify(areaCountReports));
        return true;
    } catch (error) {
        console.error("Ərazi sayımlarını cihazda saxlamaq olmadı:", error);
        return false;
    }
}

function collectAreaCountForm() {
    if (!areaCountForm.reportValidity()) return null;
    const items = [...areaCountRows.querySelectorAll("[data-area-count-row]")].map(entry => ({
        name: entry.querySelector('[data-area-count-value="name"]').value.trim(),
        location: entry.querySelector('[data-area-count-value="location"]').value.trim(),
        quantity: Number(entry.querySelector('[data-area-count-value="quantity"]').value)
    }));
    if (!items.length || items.some(item => !item.name || !item.location || !Number.isInteger(item.quantity) || item.quantity < 0)) {
        showActionToast("Hər qeyddə əşyanın adını, yerini və tam miqdarını yazın.");
        return null;
    }
    return { date: areaCountDateInput.value, note: areaCountNoteInput.value.trim(), items };
}

function createAreaCountId() {
    return globalThis.crypto?.randomUUID?.() || `sayim-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function formatAreaCountDate(value) {
    const parts = String(value || "").split("-");
    return parts.length === 3 ? `${parts[2]}.${parts[1]}.${parts[0]}` : value || "Tarix yoxdur";
}

function renderAreaCountReports() {
    const query = areaCountSearchInput.value.trim().toLocaleLowerCase("az");
    const reports = [...areaCountReports].sort((a, b) => String(b.savedAt || "").localeCompare(String(a.savedAt || "")));
    areaCountSavedCount.textContent = `${reports.length} qeyd`;
    areaCountSavedList.replaceChildren();

    const filtered = query ? reports.filter(report => {
        const searchable = [report.date, report.note, ...(report.items || []).flatMap(item => [item.name, item.location, item.quantity])]
            .join(" ").toLocaleLowerCase("az");
        return searchable.includes(query);
    }) : reports;

    if (!filtered.length) {
        const empty = document.createElement("p");
        empty.className = "area-count-saved-empty";
        empty.textContent = reports.length ? "Axtarışa uyğun sayım tapılmadı." : "Hələ sayım yadda saxlanmayıb.";
        areaCountSavedList.append(empty);
        return;
    }

    filtered.forEach(report => {
        const card = document.createElement("article");
        card.className = "area-count-saved-card";
        const heading = document.createElement("div");
        heading.className = "area-count-saved-card-heading";
        const title = document.createElement("strong");
        title.textContent = `Sayım · ${formatAreaCountDate(report.date)}`;
        const total = (report.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0);
        const meta = document.createElement("span");
        meta.textContent = `${report.items.length} qeyd · cəmi ${total} ədəd`;
        heading.append(title, meta);

        const preview = document.createElement("p");
        preview.className = "area-count-saved-preview";
        const visibleItems = report.items.slice(0, 3).map(item => `${item.name} · ${item.location} · ${item.quantity}`);
        if (report.items.length > 3) visibleItems.push(`+ ${report.items.length - 3} başqa qeyd`);
        preview.textContent = visibleItems.join("  |  ");

        const actions = document.createElement("div");
        actions.className = "area-count-saved-actions";
        [
            ["open", "Aç / redaktə et"],
            ["excel", "Excel"],
            ["delete", "Sil"]
        ].forEach(([action, label]) => {
            const button = document.createElement("button");
            button.type = "button";
            button.dataset.areaCountAction = action;
            button.dataset.areaCountId = report.id;
            button.textContent = label;
            actions.append(button);
        });
        card.append(heading, preview, actions);
        areaCountSavedList.append(card);
    });
}

function resetAreaCountForm() {
    editingAreaCountReportId = null;
    areaCountDateInput.value = localDateInputValue();
    areaCountNoteInput.value = "";
    areaCountRows.replaceChildren();
    addAreaCountRow();
}

function saveAreaCountReport() {
    const formData = collectAreaCountForm();
    if (!formData) return;
    const existing = areaCountReports.find(report => report.id === editingAreaCountReportId);
    const report = {
        ...formData,
        id: existing?.id || createAreaCountId(),
        savedAt: new Date().toISOString()
    };
    const previous = areaCountReports;
    areaCountReports = existing
        ? areaCountReports.map(item => item.id === report.id ? report : item)
        : [...areaCountReports, report];
    if (!persistAreaCountReports()) {
        areaCountReports = previous;
        showActionToast("Cihaz yaddaşına yazmaq olmadı. Brauzer yaddaşını yoxlayın.");
        return;
    }
    renderAreaCountReports();
    resetAreaCountForm();
    areaCountStatus.textContent = "Sayım bu cihazda yadda saxlanıldı. Sonra siyahıdan aça və Excel kimi endirə bilərsiniz.";
    showActionToast("Sayım yadda saxlanıldı.");
}

function openSavedAreaCountReport(report) {
    editingAreaCountReportId = report.id;
    areaCountDateInput.value = report.date || localDateInputValue();
    areaCountNoteInput.value = report.note || "";
    areaCountRows.replaceChildren();
    (report.items || []).forEach(item => addAreaCountRow(item));
    if (!report.items?.length) addAreaCountRow();
    updateAreaCountRows();
    areaCountStatus.textContent = "Saxlanılan sayım açıldı. Dəyişiklikləri yadda saxlaya və ya Excel kimi endirə bilərsiniz.";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

areaCountSaveButton.addEventListener("click", saveAreaCountReport);
areaCountExportButton.addEventListener("click", async () => {
    const formData = collectAreaCountForm();
    if (!formData) return;
    areaCountExportButton.disabled = true;
    areaCountStatus.textContent = "Excel hesabatı hazırlanır…";
    try {
        await downloadAreaCountWorkbook(formData.items, formData.date, formData.note);
        areaCountStatus.textContent = "Excel faylı endirildi. Qeydi siyahıda saxlamaq üçün “Yadda saxla” düyməsinə basın.";
        showActionToast("Ərazi sayımı Excel faylı kimi endirildi.");
    } catch (error) {
        console.error("Ərazi sayımı Excel faylı yaradıla bilmədi:", error);
        areaCountStatus.textContent = error.message || "Excel faylını yaratmaq olmadı.";
        showActionToast(error.message || "Excel faylını yaratmaq olmadı.");
    } finally {
        areaCountExportButton.disabled = false;
    }
});

areaCountSavedList.addEventListener("click", async event => {
    const button = event.target.closest("[data-area-count-action]");
    if (!button) return;
    const report = areaCountReports.find(item => item.id === button.dataset.areaCountId);
    if (!report) return;
    if (button.dataset.areaCountAction === "open") {
        openSavedAreaCountReport(report);
    } else if (button.dataset.areaCountAction === "excel") {
        try {
            await downloadAreaCountWorkbook(report.items, report.date, report.note || "");
            showActionToast("Saxlanılan sayım Excel kimi endirildi.");
        } catch (error) {
            showActionToast(error.message || "Excel faylını yaratmaq olmadı.");
        }
    } else if (button.dataset.areaCountAction === "delete") {
        if (!window.confirm(`${formatAreaCountDate(report.date)} tarixli sayım silinsin?`)) return;
        const previous = areaCountReports;
        areaCountReports = areaCountReports.filter(item => item.id !== report.id);
        if (!persistAreaCountReports()) {
            areaCountReports = previous;
            showActionToast("Sayımı cihaz yaddaşından silmək olmadı.");
            return;
        }
        if (editingAreaCountReportId === report.id) resetAreaCountForm();
        renderAreaCountReports();
        showActionToast("Sayım yaddaşdan silindi.");
    }
});

areaCountSearchInput.addEventListener("input", renderAreaCountReports);
areaCountNoteInput.addEventListener("input", updateAreaCountRows);
areaCountForm.addEventListener("submit", event => event.preventDefault());

function xmlEscape(value) {
    return String(value ?? "")
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function inlineExcelCell(reference, value, style = 4) {
    return `<c r="${reference}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
}

function numberExcelCell(reference, value, style = 5) {
    return `<c r="${reference}" s="${style}" t="n"><v>${Number(value)}</v></c>`;
}

function buildAreaCountWorksheet(records, date, note) {
    const lastRow = records.length + 4;
    const dateText = String(date || "").split("-").reverse().join(".");
    const rows = [
        `<row r="1" ht="30" customHeight="1">${inlineExcelCell("A1", "ƏRAZİ SAYIM HESABATI", 1)}</row>`,
        `<row r="2" ht="23" customHeight="1">${inlineExcelCell("A2", "Sayım tarixi", 3)}${inlineExcelCell("B2", dateText, 4)}${inlineExcelCell("C2", "Qeyd sayı", 3)}${numberExcelCell("D2", records.length, 5)}</row>`,
        `<row r="3" ht="24" customHeight="1">${inlineExcelCell("A3", note ? `Ümumi qeyd: ${note}` : "Ümumi qeyd: —", 4)}</row>`,
        `<row r="4" ht="28" customHeight="1">${inlineExcelCell("A4", "№", 2)}${inlineExcelCell("B4", "Əşyanın adı", 2)}${inlineExcelCell("C4", "Yer / zona", 2)}${inlineExcelCell("D4", "Miqdar", 2)}</row>`
    ];
    records.forEach((record, index) => {
        const row = index + 5;
        rows.push(`<row r="${row}" ht="24" customHeight="1">${numberExcelCell(`A${row}`, index + 1, 6)}${inlineExcelCell(`B${row}`, record.name, 4)}${inlineExcelCell(`C${row}`, record.location, 4)}${numberExcelCell(`D${row}`, record.quantity, 6)}</row>`);
    });

    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
        `<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:D${lastRow}"/>` +
        `<sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews>` +
        `<sheetFormatPr defaultRowHeight="21"/><cols><col min="1" max="1" width="8" customWidth="1"/><col min="2" max="2" width="36" customWidth="1"/><col min="3" max="3" width="30" customWidth="1"/><col min="4" max="4" width="14" customWidth="1"/></cols>` +
        `<sheetData>${rows.join("")}</sheetData><autoFilter ref="A4:D${lastRow}"/><mergeCells count="2"><mergeCell ref="A1:D1"/><mergeCell ref="A3:D3"/></mergeCells>` +
        `<pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}

async function downloadAreaCountWorkbook(records, date, note) {
    if (typeof window.JSZip !== "function") throw new Error("Excel faylını yaratmaq üçün lazım olan hissə yüklənmədi.");
    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
    zip.folder("_rels").file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.folder("xl").file("workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Ərazi sayımı" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    zip.folder("xl").folder("_rels").file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    zip.folder("xl").file("styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Aptos"/></font><font><b/><sz val="16"/><color rgb="FF24364A"/><name val="Aptos Display"/></font><font><b/><sz val="11"/><color rgb="FF24364A"/><name val="Aptos"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFEAF0F5"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="3"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD7E0E8"/></left><right style="thin"><color rgb="FFD7E0E8"/></right><top style="thin"><color rgb="FFD7E0E8"/></top><bottom style="thin"><color rgb="FFD7E0E8"/></bottom><diagonal/></border><border><left/><right/><top/><bottom style="medium"><color rgb="FFB9C7D4"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="2" applyFont="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="0" applyFont="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="1" applyFont="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    zip.folder("xl").folder("worksheets").file("sheet1.xml", buildAreaCountWorksheet(records, date, note));
    const blob = await zip.generateAsync({
        type: "blob",
        compression: "DEFLATE",
        compressionOptions: { level: 6 },
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `erazi-sayimi-${date || localDateInputValue()}.xlsx`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function openAreaCountPage() {
    scanHandled = false;
    void stopScanner();
    if (!areaCountDateInput.value) areaCountDateInput.value = localDateInputValue();
    if (!areaCountRows.children.length) addAreaCountRow();
    updateAreaCountRows();
    showView("area-count");
}

areaCountRows.addEventListener("input", updateAreaCountRows);
areaCountRows.addEventListener("click", event => {
    const removeButton = event.target.closest("[data-remove-area-count-row]");
    if (!removeButton) return;
    const entry = removeButton.closest("[data-area-count-row]");
    if (areaCountRows.children.length > 1) entry.remove();
    else entry.querySelectorAll("input").forEach(input => { input.value = ""; });
    updateAreaCountRows();
});
areaCountAddRowButton.addEventListener("click", () => {
    if (areaCountRows.children.length >= 30) {
        showActionToast("Bir hesabatda ən çox 30 qeyd əlavə etmək olar.");
        return;
    }
    addAreaCountRow({}, true);
});
areaCountDateInput.value = localDateInputValue();
addAreaCountRow();
renderAreaCountReports();
document.querySelectorAll(".area-count-open").forEach(button => button.addEventListener("click", openAreaCountPage));
document.getElementById("area-count-home").addEventListener("click", () => showView("home"));

document.getElementById("start-scan").addEventListener("click", startScan);
document.getElementById("home-barcode-inventory").addEventListener("click", openBarcodeInventory);
barcodeManualForm.addEventListener("submit", event => {
    event.preventDefault();
    const code = barcodeManualCode.value.trim();
    if (!code) {
        barcodeManualCode.focus();
        return;
    }
    barcodeScanHandled = false;
    void onBarcodeScanSuccess(code, true);
});
barcodeIssueCartSubmitButton.addEventListener("click", openBarcodeIssueBatchDialog);
barcodeIssueCartClearButton.addEventListener("click", () => {
    if (barcodeIssueSubmissionPending) return;
    barcodeIssueCart = [];
    barcodeIssueCartRequestId = "";
    barcodeIssuePendingRecord = null;
    renderBarcodeIssueCart();
});
barcodeScanAgainButton.addEventListener("click", () => void startBarcodeScan());
barcodeBackHomeButton.addEventListener("click", returnHome);
barcodeReceiptQuantityInput.addEventListener("input", updateBarcodeReceiptTotal);
barcodeReceiptUnitPriceInput.addEventListener("input", updateBarcodeReceiptTotal);
barcodeReceiptTypeInput.addEventListener("change", () => {
    const opening = barcodeReceiptTypeInput.value === "opening";
    barcodeReceiptUnitPriceInput.required = !opening;
    barcodeReceiptUnitPriceInput.placeholder = opening ? "Qiyməti məlum deyilsə boş saxlayın" : "Vahid alış qiyməti";
    if (opening && !barcodeSupplierInput.value.trim()) barcodeSupplierInput.value = "Köhnə sistemdən köçürmə";
    else if (!opening && barcodeSupplierInput.value.trim() === "Köhnə sistemdən köçürmə") barcodeSupplierInput.value = "";
    barcodeReceiptNote.textContent = opening
        ? "Köhnə qalıqdırsa və qiyməti tapılmırsa, boş saxlayın. Sistem miqdarı qoruyacaq, məbləği isə uydurmayacaq."
        : "Məbləğ miqdar × vahid qiyməti kimi hesablanacaq və alış kimi qeydə alınacaq.";
    updateBarcodeReceiptTotal();
});
barcodeReceiptForm.addEventListener("submit", submitBarcodeReceipt);
barcodeReceiptCloseButton.addEventListener("click", () => barcodeReceiptDialog.close());
barcodeReceiptCancelButton.addEventListener("click", () => barcodeReceiptDialog.close());
function openPortMap() {
    if (!portMapDialog || portMapDialog.open) return;
    try {
        if (typeof portMapDialog.showModal === "function") portMapDialog.showModal();
        else portMapDialog.setAttribute("open", "");
    } catch (error) {
        console.warn("Liman xəritəsi modal rejimdə açılmadı; adi pəncərə kimi göstərilir.", error);
        portMapDialog.setAttribute("open", "");
    }
}
function closePortMap() {
    if (!portMapDialog) return;
    try { portMapDialog.close(); } catch { portMapDialog.removeAttribute("open"); }
}
portMapOpenButton?.addEventListener("click", openPortMap);
portMapCloseButton?.addEventListener("click", closePortMap);
portMapDialog?.addEventListener("click", event => {
    if (event.target === portMapDialog) closePortMap();
});
document.getElementById("home-area-measurement").addEventListener("click", function () {
    scanHandled = false;
    void stopScanner();
    showView("area-measurement");
    renderAreaMeasurements();
});
document.getElementById("cancel-scan").addEventListener("click", returnHome);
document.getElementById("return-home").addEventListener("click", returnHome);
document.getElementById("about-home").addEventListener("click", returnHome);
document.getElementById("recent-distribution-open").addEventListener("click", () => {
    showView("distribution");
    loadDistributionJournal();
});
document.getElementById("area-summary-open").addEventListener("click", () => {
    scanHandled = false;
    void stopScanner();
    showView("area-measurement");
    renderAreaMeasurements();
});
function showDistributionError(message) {
    distributionStatus.textContent = message;
    distributionStatus.classList.add("journal-status-error");
    journalMatchCount.textContent = "—";
    renderRecentMessage("Paylama məlumatları yüklənmədi.");
    dashboardRecordCount.textContent = "—";
    dashboardQuantityTotal.textContent = "—";
}

async function loadDistributionJournal() {
    if (distributionLoading) {
        distributionRefreshQueued = true;
        return;
    }
    distributionLoading = true;
    distributionStatus.classList.remove("journal-status-error");
    distributionStatus.textContent = "Ştrix-kod üzrə paylama jurnalı yüklənir…";
    distributionResults.hidden = true;
    try {
        const payload = await requestIssueGoodsApi("barcode-view-journal");
        if (payload.source !== "barcode-movements" || !Array.isArray(payload.records)) throw new Error("Apps Script-in yeni versiyasını yayımlayın.");
        const rows = [["Tarix", "Malın kodu", "Malın adı", "Verilən miqdar", "Ölçü vahidi", "Hansı şöbəyə verildi", "Malı götürən işçi", "İstifadə məqsədi"]];
        payload.records.forEach(item => rows.push([item.date, item.barcode, item.name, item.quantity, item.unit, item.department, item.recipient, item.purpose]));
        renderDistributionRows(rows);
        distributionResults.hidden = false;
        distributionStatus.textContent = "Ştrix-kod jurnalı yeniləndi · " + new Date().toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" });
    } catch (error) {
        distributionRecords = [];
        renderRecentMessage("Ştrix-kod jurnalı yüklənmədi.");
        showDistributionError(error.message || "Ştrix-kod jurnalını yükləmək olmadı.");
    } finally {
        distributionLoading = false;
        if (distributionRefreshQueued) {
            distributionRefreshQueued = false;
            void loadDistributionJournal();
        }
    }
}

distributionRefreshButton.addEventListener("click", loadDistributionJournal);
distributionSearchForm.addEventListener("submit", event => {
    event.preventDefault();
    renderFilteredDistribution();
});
distributionSearchClear.addEventListener("click", () => {
    distributionSearchInput.value = "";
    renderFilteredDistribution();
    distributionSearchInput.focus();
});
distributionSearchInput.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        distributionSearchInput.value = "";
        renderFilteredDistribution();
    }
});
issueGoodsButton.addEventListener("click", function () {
    openIssueGoods();
});
document.getElementById("home-issue-goods").addEventListener("click", function () {
    openIssueGoods();
});
document.getElementById("home-meters").addEventListener("click", () => void openMetersPage());
metersHomeButton.addEventListener("click", () => showView("home"));
metersMonthInput.addEventListener("change", () => void loadMeterDashboard());
metersSearchInput.addEventListener("input", renderMeterDashboard);
metersFilters.addEventListener("click", event => {
    const button = event.target.closest("[data-meter-filter]");
    if (!button) return;
    meterActiveFilter = button.dataset.meterFilter;
    metersFilters.querySelectorAll("[data-meter-filter]").forEach(item => item.classList.toggle("is-active", item === button));
    renderMeterDashboard();
});
metersAddOpenButton.addEventListener("click", () => openMeterDialog());
metersTariffsOpenButton.addEventListener("click", openMeterTariffsDialog);
meterDialogCloseButton.addEventListener("click", () => meterEditDialog.close());
meterDialogCancelButton.addEventListener("click", () => meterEditDialog.close());
meterEditForm.addEventListener("submit", saveMeterDefinition);
meterTariffsCloseButton.addEventListener("click", () => meterTariffsDialog.close());
meterTariffsCancelButton.addEventListener("click", () => meterTariffsDialog.close());
meterTariffsForm.addEventListener("submit", saveMeterTariffs);
metersList.addEventListener("input", event => {
    if (event.target.matches("[data-meter-reading]")) updateMeterCardPreview(event.target.closest("[data-meter-card]"));
});
metersList.addEventListener("click", event => {
    const saveButton = event.target.closest("[data-save-meter-reading]");
    const editButton = event.target.closest("[data-edit-meter]");
    const archiveButton = event.target.closest("[data-toggle-meter-active]");
    if (saveButton) void saveMeterReading(saveButton.dataset.saveMeterReading);
    else if (editButton) openMeterDialog(meterRecords.find(meter => meter.id === editButton.dataset.editMeter));
    else if (archiveButton) void toggleMeterActive(archiveButton.dataset.toggleMeterActive);
});
issueGoodsBackButton.addEventListener("click", () => showView(issueReturnView));
issueGoodsSearchInput.addEventListener("input", renderIssueGoodsList);
issueGoodsRefreshButton.addEventListener("click", () => void loadIssueGoodsInventory());
dashboardStockValueRefreshButton?.addEventListener("click", () => void loadDashboardStockValue());
issueGoodsForm.addEventListener("submit", submitIssueGoods);
function closeIssueGoodsDialogFromUser() {
    if (barcodeIssueBatchMode && barcodeIssueSubmissionPending) {
        showActionToast("Təhvilin serverdəki nəticəsi yoxlanır. Təsdiqlənənədək siyahını bağlamayın və dəyişməyin.");
        return;
    }
    resetIssueGoodsDialogMode();
    issueGoodsDialog.close();
}
issueGoodsCancelButton.addEventListener("click", closeIssueGoodsDialogFromUser);
issueGoodsDialogCloseButton.addEventListener("click", closeIssueGoodsDialogFromUser);
issueGoodsDialog.addEventListener("cancel", event => {
    if (barcodeIssueBatchMode && barcodeIssueSubmissionPending) {
        event.preventDefault();
        showActionToast("Təhvilin serverdəki nəticəsi yoxlanır. Bir az sonra yenidən yoxlayın.");
        return;
    }
    resetIssueGoodsDialogMode();
});
loginPlaceholder.addEventListener("click", function () {
    if (!firebaseAuth) {
        showActionToast("Hesab xidməti açıla bilmədi. Səhifəni yeniləyin.");
        return;
    }
    if (currentAuthUser) {
        accountLogoutMenu.hidden = !accountLogoutMenu.hidden;
        loginPlaceholder.setAttribute("aria-expanded", String(!accountLogoutMenu.hidden));
        return;
    }
    openAccountPage("login");
});

accountLogoutButton.addEventListener("click", async () => {
    closeAccountLogoutMenu();
    try {
        try { await removeCurrentDeviceToken(); } catch (error) { console.warn("Cihaz bildiriş əlaqəsi silinmədi", error); }
        await firebaseAuth.signOut();
        showActionToast("Hesabdan çıxdınız.");
    } catch {
        showActionToast("Hesabdan çıxmaq olmadı.");
    }
});

document.addEventListener("click", event => {
    if (!accountControl.contains(event.target)) closeAccountLogoutMenu();
});

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeAccountLogoutMenu();
});

accountBackButton.addEventListener("click", () => showView("home"));

function selectAccountAvatar(avatar) {
    const selected = Object.prototype.hasOwnProperty.call(profileAvatars, avatar) ? avatar : "box";
    accountAvatarInput.value = selected;
    accountAvatarOptions.querySelectorAll("[data-account-avatar]").forEach(button => {
        const isSelected = button.dataset.accountAvatar === selected;
        button.classList.toggle("is-selected", isSelected);
        button.setAttribute("aria-pressed", String(isSelected));
    });
    renderProfileAvatar(accountAvatarPickerPreview, selected);
    accountAvatarPickerLabel.textContent = profileAvatars[selected].label;
    accountAvatarOptions.hidden = true;
    accountAvatarPickerToggle.setAttribute("aria-expanded", "false");
}

accountAvatarPickerToggle.addEventListener("click", () => {
    const opening = accountAvatarOptions.hidden;
    accountAvatarOptions.hidden = !opening;
    accountAvatarPickerToggle.setAttribute("aria-expanded", String(opening));
});

accountAvatarOptions.addEventListener("click", event => {
    const button = event.target.closest("[data-account-avatar]");
    if (button) selectAccountAvatar(button.dataset.accountAvatar);
});

accountLoginForm.addEventListener("submit", async event => {
    event.preventDefault();
    if (!firebaseAuth) return;
    const submit = accountLoginForm.querySelector('button[type="submit"]');
    submit.disabled = true;
    accountLoginError.hidden = true;
    try {
        if (accountDialogMode === "register") {
            const displayName = accountNameInput.value.trim();
            if (displayName.length < 2) throw new Error("Ad və soyadı daxil edin.");
            accountRegistrationInProgress = true;
            const credential = await firebaseAuth.createUserWithEmailAndPassword(
                accountEmailInput.value.trim(),
                accountPasswordInput.value
            );
            try {
                await credential.user.updateProfile({ displayName });
                await firebaseDb.collection("users").doc(credential.user.uid).set({
                    displayName,
                    email: credential.user.email || accountEmailInput.value.trim(),
                    avatar: accountAvatarInput.value,
                    status: "pending",
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                try { await credential.user.delete(); } catch (cleanupError) { console.warn("Yarımçıq qeydiyyat təmizlənmədi", cleanupError); }
                throw error;
            } finally {
                await firebaseAuth.signOut();
            }
            accountLoginForm.reset();
            selectAccountAvatar("box");
            setAccountDialogMode("login");
            showView("account");
            showActionToast("Qeydiyyat sorğunuz göndərildi. Təsdiqi gözləyin.");
        } else {
            await firebaseAuth.signInWithEmailAndPassword(accountEmailInput.value.trim(), accountPasswordInput.value);
            accountLoginForm.reset();
            showActionToast("Hesab yoxlanılır…");
        }
    } catch (error) {
        console.error("Hesaba giriş alınmadı", error);
        accountLoginError.textContent = error.message === "Ad və soyadı daxil edin."
            ? error.message
            : error.code === "auth/invalid-credential" || error.code === "auth/wrong-password" || error.code === "auth/user-not-found"
                ? "E-poçt və ya şifrə düzgün deyil."
                : error.code === "auth/email-already-in-use"
                    ? "Bu e-poçtla artıq hesab yaradılıb. Daxil olma bölməsindən yoxlayın."
                    : error.code === "auth/weak-password"
                        ? "Şifrə ən azı 6 simvol olmalıdır."
                        : error.code === "auth/invalid-email"
                            ? "E-poçt ünvanını düzgün yazın."
                            : accountDialogMode === "register"
                                ? "Qeydiyyat sorğusu göndərilmədi. İnterneti yoxlayıb yenidən cəhd edin."
                                : "Daxil olmaq alınmadı. İnterneti yoxlayıb yenidən cəhd edin.";
        accountLoginError.hidden = false;
    } finally {
        accountRegistrationInProgress = false;
        submit.disabled = false;
    }
});

function setAccountDialogMode(mode) {
    accountDialogMode = mode === "register" ? "register" : "login";
    const isRegistration = accountDialogMode === "register";
    accountDialogTitle.textContent = isRegistration ? "Qeydiyyat sorğusu" : "Hesaba daxil ol";
    accountDialogDescription.textContent = isRegistration
        ? "Hesabınız administrator təsdiqindən sonra aktiv olacaq."
        : "Xatırlatmalarınız bu hesabda ayrıca saxlanacaq.";
    accountLoginFootnote.textContent = isRegistration
        ? "Sorğu təsdiqlənənədək hesabla daxil olmaq mümkün olmayacaq."
        : "Hesabınız yoxdursa, qeydiyyat sorğusu göndərin.";
    accountModeToggle.textContent = isRegistration ? "Artıq hesabım var · Daxil ol" : "Qeydiyyat sorğusu göndər";
    accountNameField.hidden = !isRegistration;
    accountNameInput.disabled = !isRegistration;
    accountNameInput.required = isRegistration;
    accountAvatarField.hidden = !isRegistration;
    accountLoginForm.autocomplete = isRegistration ? "off" : "on";
    accountEmailInput.autocomplete = isRegistration ? "off" : "username";
    accountPasswordInput.autocomplete = isRegistration ? "new-password" : "current-password";
    accountAvatarOptions.hidden = true;
    accountAvatarPickerToggle.setAttribute("aria-expanded", "false");
    if (isRegistration) {
        accountNameInput.value = "";
        accountEmailInput.value = "";
        accountPasswordInput.value = "";
        const selected = accountAvatarInput.value || "box";
        renderProfileAvatar(accountAvatarPickerPreview, selected);
        accountAvatarPickerLabel.textContent = "Avatar seç";
    }
    accountLoginForm.querySelector('button[type="submit"]').textContent = isRegistration ? "Sorğu göndər" : "Daxil ol";
}

accountModeToggle.addEventListener("click", () => {
    accountLoginError.hidden = true;
    setAccountDialogMode(accountDialogMode === "register" ? "login" : "register");
});

approvalRefreshButton.addEventListener("click", () => void loadRegistrationRequests());
approvalList.addEventListener("click", async event => {
    const approveButton = event.target.closest("[data-approve-user]");
    if (!approveButton || currentAuthUser?.uid !== LIMAN_ADMIN_UID) return;

    const uid = approveButton.dataset.approveUser;
    if (!uid) return;
    approveButton.disabled = true;
    approvalStatus.textContent = "Hesab təsdiqlənir…";
    try {
        await firebaseDb.collection("users").doc(uid).update({
            status: "approved",
            approvedAt: firebase.firestore.FieldValue.serverTimestamp(),
            approvedBy: currentAuthUser.uid
        });
        showActionToast("Hesab təsdiqləndi.");
        await loadRegistrationRequests();
    } catch (error) {
        console.error("Hesab təsdiqlənmədi", error);
        approvalStatus.textContent = "Təsdiq alınmadı. Firebase qaydalarını yoxlayın və yenidən cəhd edin.";
        approveButton.disabled = false;
    }
});

async function loadRegistrationRequests() {
    if (currentAuthUser?.uid !== LIMAN_ADMIN_UID || !firebaseDb) return;
    approvalRefreshButton.disabled = true;
    approvalStatus.textContent = "Sorğular yüklənir…";
    approvalList.replaceChildren();
    try {
        const snapshot = await firebaseDb.collection("users")
            .where("status", "==", "pending")
            .limit(50)
            .get();
        const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        requests.sort((a, b) => {
            const aTime = a.createdAt?.toMillis ? a.createdAt.toMillis() : 0;
            const bTime = b.createdAt?.toMillis ? b.createdAt.toMillis() : 0;
            return aTime - bTime;
        });
        approvalCount.textContent = String(requests.length);
        if (!requests.length) {
            approvalStatus.textContent = "Hazırda təsdiq gözləyən qeydiyyat yoxdur.";
            return;
        }

        approvalStatus.textContent = "Təsdiqləmək istədiyiniz hesabı seçin.";
        requests.forEach(request => {
            const item = document.createElement("li");
            item.className = "approval-card";
            const avatar = document.createElement("span");
            avatar.className = "approval-card-avatar";
            avatar.setAttribute("aria-hidden", "true");
            renderProfileAvatar(avatar, request.avatar);
            const copy = document.createElement("div");
            copy.className = "approval-card-copy";
            const name = document.createElement("strong");
            name.textContent = request.displayName || "Ad göstərilməyib";
            const email = document.createElement("span");
            email.textContent = request.email || "E-poçt göstərilməyib";
            copy.append(name, email);
            const button = document.createElement("button");
            button.type = "button";
            button.className = "primary-button approval-approve-button";
            button.dataset.approveUser = request.id;
            button.textContent = "Təsdiqlə";
            item.append(avatar, copy, button);
            approvalList.appendChild(item);
        });
    } catch (error) {
        console.error("Qeydiyyat sorğuları yüklənmədi", error);
        approvalCount.textContent = "—";
        approvalStatus.textContent = "Sorğuları yükləmək olmadı. Firebase qaydalarını və interneti yoxlayın.";
    } finally {
        approvalRefreshButton.disabled = false;
    }
}

const meterServiceTypes = Object.freeze({
    electricity: { label: "İşıq", icon: "⚡", unit: "kVt·s", tariffUnit: "AZN / kVt·s" },
    gas: { label: "Qaz", icon: "♨", unit: "m³", tariffUnit: "AZN / m³" },
    water: { label: "Su", icon: "💧", unit: "m³", tariffUnit: "AZN / m³" }
});

function meterCurrentMonthKey(date = new Date()) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function meterPreviousMonthKey(monthKey) {
    const [year, month] = String(monthKey || meterCurrentMonthKey()).split("-").map(Number);
    const date = new Date(year || new Date().getFullYear(), (month || 1) - 2, 1);
    return meterCurrentMonthKey(date);
}

function meterMonthLabel(monthKey) {
    const [year, month] = String(monthKey || "").split("-").map(Number);
    if (!year || !month) return "—";
    return new Date(year, month - 1, 1).toLocaleDateString("az-AZ", { month: "long", year: "numeric" });
}

function meterNumber(value, digits = 3) {
    return Number(value || 0).toLocaleString("az-AZ", { maximumFractionDigits: digits });
}

function meterMoney(value) {
    return `${Number(value || 0).toLocaleString("az-AZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₼`;
}

function meterRoundMoney(value) {
    return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function meterRoundUsage(value) {
    return Math.round((Number(value) + Number.EPSILON) * 1000) / 1000;
}

function meterNode(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = String(text);
    return node;
}

function meterReadingsCollection(meterId) {
    return firebaseDb.collection("meters").doc(meterId).collection("readings");
}

function isMeterAdministrator() {
    return Boolean(currentAuthUser && currentAuthUser.uid === LIMAN_ADMIN_UID && firebaseDb);
}

async function openMetersPage() {
    if (!currentAuthUser) {
        openAccountPage("login");
        showActionToast("Sayğaclar üçün administrator hesabına daxil olun.");
        return;
    }
    if (currentAuthUser.uid !== LIMAN_ADMIN_UID) {
        showActionToast("Sayğaclar bölməsi yalnız administrator üçündür.");
        return;
    }
    if (!firebaseDb) {
        showActionToast("Sayğacları saxlamaq üçün internet bağlantısını yoxlayın.");
        return;
    }
    if (!metersMonthInput.value) metersMonthInput.value = meterCurrentMonthKey();
    showView("meters");
    await loadMeterDashboard();
}

async function loadMeterDashboard() {
    if (meterLoading) return;
    if (!isMeterAdministrator()) {
        metersStatus.textContent = "Sayğaclar üçün administrator hesabına daxil olun.";
        return;
    }
    const month = metersMonthInput.value || meterCurrentMonthKey();
    metersMonthInput.value = month;
    meterLoading = true;
    metersStatus.textContent = `${meterMonthLabel(month)} oxunuşları yüklənir…`;
    metersList.setAttribute("aria-busy", "true");
    try {
        const [metersSnapshot, settingsSnapshot] = await Promise.all([
            firebaseDb.collection("meters").get(),
            firebaseDb.collection("meterSettings").doc("main").get()
        ]);
        meterRecords = metersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }))
            .filter(meter => meterServiceTypes[meter.type])
            .sort((a, b) => String(a.label || "").localeCompare(String(b.label || ""), "az"));
        const configuredTariffs = settingsSnapshot.exists ? settingsSnapshot.data().tariffs || {} : {};
        meterTariffs = Object.fromEntries(Object.keys(meterServiceTypes).map(type => {
            const value = configuredTariffs[type];
            return [type, value == null || value === "" || !Number.isFinite(Number(value)) ? null : Number(value)];
        }));

        meterMonthRecords = await Promise.all(meterRecords.map(async meter => {
            const baselineMonth = String(meter.initialMonth || "");
            const initialReading = Number(meter.initialReading);
            const readings = meterReadingsCollection(meter.id);
            const currentPromise = readings.doc(month).get();
            const previousPromise = month > baselineMonth
                ? readings.where("month", "<", month).orderBy("month", "desc").limit(1).get()
                : Promise.resolve(null);
            const [currentSnapshot, previousSnapshot] = await Promise.all([currentPromise, previousPromise]);
            const previousDoc = previousSnapshot && previousSnapshot.docs[0];
            const previousData = previousDoc ? previousDoc.data() : null;
            const previousReading = previousData ? Number(previousData.reading) : initialReading;
            const previousMonth = previousData ? String(previousData.month || previousDoc.id) : baselineMonth;
            const saved = currentSnapshot.exists ? currentSnapshot.data() : null;
            const reading = saved && Number.isFinite(Number(saved.reading)) ? Number(saved.reading) : null;
            const savedRate = saved && saved.rate != null && Number.isFinite(Number(saved.rate)) ? Number(saved.rate) : null;
            const rate = savedRate != null ? savedRate : meterTariffs[meter.type];
            const usage = reading != null ? meterRoundUsage(reading - previousReading) : null;
            const amount = usage != null && rate != null && usage >= 0 ? meterRoundMoney(usage * rate) : null;
            return {
                meter,
                month,
                saved: Boolean(saved),
                savedRate,
                reading,
                previousReading,
                previousMonth,
                rate,
                usage,
                amount,
                invalidPeriod: !baselineMonth || month <= baselineMonth,
                invalidPrevious: !Number.isFinite(previousReading) || previousReading < 0
            };
        }));
        metersStatus.textContent = meterRecords.length
            ? `${meterMonthLabel(month)} · ${meterRecords.filter(meter => meter.active !== false).length} aktiv sayğac`
            : "Hələ sayğac əlavə edilməyib. İlk sayğacı əlavə edib başlayın.";
        renderMeterDashboard();
    } catch (error) {
        console.error("Sayğaclar yüklənmədi:", error);
        metersStatus.textContent = "Sayğac məlumatları yüklənmədi. Firestore bağlantısını və qaydalarını yoxlayın.";
        metersMonthTotal.textContent = "—";
        metersMonthProgress.textContent = error.message || "Məlumatı yükləmək olmadı.";
        metersServiceSummaries.replaceChildren();
        metersList.replaceChildren();
    } finally {
        meterLoading = false;
        metersList.setAttribute("aria-busy", "false");
    }
}

function renderMeterDashboard() {
    const activeMeters = meterRecords.filter(meter => meter.active !== false);
    const savedReadings = meterMonthRecords.filter(record => record.saved && record.meter.active !== false && !record.invalidPeriod);
    const pricedReadings = savedReadings.filter(record => record.rate != null && record.amount != null);
    const allSavedArePriced = savedReadings.length === pricedReadings.length;
    const totalAmount = pricedReadings.reduce((sum, record) => sum + record.amount, 0);
    metersMonthTotal.textContent = savedReadings.length
        ? allSavedArePriced ? meterMoney(totalAmount) : "Tarif gözləyir"
        : meterMoney(0);
    metersMonthProgress.textContent = activeMeters.length
        ? `${savedReadings.length} / ${activeMeters.length} oxunuş yazılıb · ${meterMonthLabel(metersMonthInput.value)}`
        : "Sayğac əlavə edəndə aylıq hesab burada görünəcək.";

    metersServiceSummaries.replaceChildren();
    Object.entries(meterServiceTypes).forEach(([type, meta]) => {
        const meters = activeMeters.filter(meter => meter.type === type);
        const readings = savedReadings.filter(record => record.meter.type === type);
        const priced = readings.filter(record => record.amount != null);
        const amountKnown = priced.length === readings.length;
        const amount = priced.reduce((sum, record) => sum + record.amount, 0);
        const usage = readings.reduce((sum, record) => sum + Math.max(0, record.usage || 0), 0);
        const card = meterNode("article", `meters-summary-card meters-summary-${type}`);
        const top = meterNode("div", "meters-summary-top");
        top.append(meterNode("span", "meters-service-icon", meta.icon), meterNode("span", "meters-summary-label", meta.label));
        const price = meterNode("strong", "meters-summary-amount", readings.length
            ? amountKnown ? meterMoney(amount) : "Tarif gözləyir"
            : meters.length ? "—" : "Sayğac yoxdur");
        const foot = meterNode("span", "meters-summary-foot", readings.length
            ? `${meterNumber(usage)} ${meta.unit} sərfiyyat · ${readings.length}/${meters.length} oxunuş`
            : `${meters.length} sayğac · ${meterTariffs[type] == null ? "tarif daxil edilməyib" : `${meterNumber(meterTariffs[type], 4)} ${meta.tariffUnit}`}`);
        card.append(top, price, foot);
        metersServiceSummaries.appendChild(card);
    });

    const query = normalizeSearchText(metersSearchInput.value);
    const filteredMeters = meterRecords.filter(meter => {
        const archived = meter.active === false;
        if (meterActiveFilter === "archived" ? !archived : archived) return false;
        if (meterActiveFilter !== "all" && meterActiveFilter !== "archived" && meter.type !== meterActiveFilter) return false;
        return !query || [meter.label, meter.serialNumber, meter.type]
            .some(value => normalizeSearchText(value).includes(query));
    });
    metersList.replaceChildren();
    if (!filteredMeters.length) {
        const empty = meterNode("div", "meters-empty-state");
        empty.append(meterNode("span", "meters-empty-icon", meterActiveFilter === "archived" ? "◷" : "＋"),
            meterNode("strong", "", meterActiveFilter === "archived" ? "Arxivdə sayğac yoxdur" : query ? "Uyğun sayğac tapılmadı" : "Sayğac siyahısı boşdur"),
            meterNode("p", "", meterActiveFilter === "archived" ? "Arxivə köçürülən sayğaclar burada görünəcək." : query ? "Axtarış sözünü dəyişib yenidən yoxlayın." : "İşıq, qaz və su sayğaclarını bir dəfə əlavə edin; aylıq oxunuşları buradan qeyd edin."));
        if (meterActiveFilter !== "archived" && !query) {
            const addButton = meterNode("button", "meters-primary-button", "＋ Sayğac əlavə et");
            addButton.type = "button";
            addButton.addEventListener("click", () => openMeterDialog());
            empty.appendChild(addButton);
        }
        metersList.appendChild(empty);
        return;
    }

    Object.entries(meterServiceTypes).forEach(([type, meta]) => {
        const meters = filteredMeters.filter(meter => meter.type === type);
        if (!meters.length) return;
        const group = meterNode("section", `meters-service-group meters-group-${type}`);
        const heading = meterNode("header", "meters-group-heading");
        heading.append(meterNode("span", "meters-service-icon", meta.icon));
        const title = meterNode("div", "meters-group-title");
        title.append(meterNode("h3", "", meta.label), meterNode("span", "", `${meters.length} sayğac · ${meterTariffs[type] == null ? "tarif təyin edilməyib" : `${meterNumber(meterTariffs[type], 4)} ${meta.tariffUnit}`}`));
        heading.append(title, meterNode("span", "meters-group-unit", meta.unit));
        const grid = meterNode("div", "meters-card-grid");
        meters.forEach(meter => {
            const state = meterMonthRecords.find(record => record.meter.id === meter.id);
            if (state) grid.appendChild(renderMeterCard(state));
        });
        group.append(heading, grid);
        metersList.appendChild(group);
    });
}

function renderMeterCard(state) {
    const { meter, month } = state;
    const meta = meterServiceTypes[meter.type];
    const archived = meter.active === false;
    const card = meterNode("article", `meter-card meter-card-${meter.type}${archived ? " is-archived" : ""}`);
    card.dataset.meterCard = meter.id;
    const header = meterNode("header", "meter-card-header");
    const identity = meterNode("div", "meter-card-identity");
    identity.appendChild(meterNode("span", "meters-service-icon", meta.icon));
    const copy = meterNode("div", "meter-card-copy");
    copy.append(meterNode("span", "meter-card-service", meta.label.toLocaleUpperCase("az-AZ")), meterNode("h3", "", meter.label || "Adsız yer"));
    copy.appendChild(meterNode("p", "", meter.serialNumber ? `№ ${meter.serialNumber}` : "Sayğac nömrəsi qeyd edilməyib"));
    identity.appendChild(copy);
    const actions = meterNode("div", "meter-card-actions");
    const editButton = meterNode("button", "meter-icon-button", "✎");
    editButton.type = "button";
    editButton.dataset.editMeter = meter.id;
    editButton.setAttribute("aria-label", `${meter.label || "Sayğac"} məlumatını dəyiş`);
    editButton.title = "Məlumatı dəyiş";
    const activeButton = meterNode("button", archived ? "meter-icon-button is-restore" : "meter-icon-button is-archive", archived ? "↶" : "⋯");
    activeButton.type = "button";
    activeButton.dataset.toggleMeterActive = meter.id;
    activeButton.setAttribute("aria-label", archived ? "Sayğacı bərpa et" : "Sayğacı arxivə köçür");
    activeButton.title = archived ? "Bərpa et" : "Arxivə köçür";
    actions.append(editButton, activeButton);
    header.append(identity, actions);

    const readings = meterNode("div", "meter-reading-grid");
    const previous = meterNode("div", "meter-previous-reading");
    previous.append(meterNode("span", "meter-field-label", `Əvvəlki oxunuş · ${meterMonthLabel(state.previousMonth)}`),
        meterNode("strong", "", state.invalidPrevious ? "—" : `${meterNumber(state.previousReading)} ${meta.unit}`));
    const current = meterNode("label", "meter-current-reading");
    current.appendChild(meterNode("span", "meter-field-label", `${meterMonthLabel(month)} göstəricisi`));
    const input = document.createElement("input");
    input.type = "number";
    input.min = "0";
    input.step = "any";
    input.inputMode = "decimal";
    input.placeholder = "Sayğacdakı rəqəm";
    input.setAttribute("aria-label", `${meter.label} ${meterMonthLabel(month)} göstəricisi`);
    input.dataset.meterReading = meter.id;
    input.value = state.reading == null ? "" : String(state.reading);
    input.disabled = archived || state.invalidPeriod || state.invalidPrevious;
    current.appendChild(input);
    readings.append(previous, current);

    const calculation = meterNode("div", "meter-calculation");
    const usage = meterNode("div", "meter-calculation-cell meter-usage-cell");
    usage.append(meterNode("span", "", "Sərfiyyat"), meterNode("strong", "meter-usage-value", state.saved && state.usage >= 0 ? `${meterNumber(state.usage)} ${meta.unit}` : "—"));
    const rateValue = state.rate == null ? "Tarif yoxdur" : `${meterNumber(state.rate, 4)} ₼ / ${meta.unit}`;
    const rate = meterNode("div", "meter-calculation-cell");
    rate.append(meterNode("span", "", "Vahid qiymət"), meterNode("strong", "meter-rate-value", rateValue));
    const amount = meterNode("div", "meter-calculation-cell meter-amount-cell");
    amount.append(meterNode("span", "", "Aylıq xərc"), meterNode("strong", "meter-amount-value", state.saved && state.amount != null ? meterMoney(state.amount) : "—"));
    calculation.append(usage, rate, amount);

    const footer = meterNode("footer", "meter-card-footer");
    const status = meterNode("span", "meter-card-status", archived ? "Arxivdədir" : state.invalidPeriod
        ? `Başlanğıc ayından (${meterMonthLabel(meter.initialMonth)}) sonrakı ayı seçin`
        : state.invalidPrevious ? "Əvvəlki oxunuş məlumatını yoxlayın" : state.saved ? "Oxunuş yadda saxlanılıb" : "Aylıq oxunuş daxil edilməyib");
    status.dataset.meterStatus = meter.id;
    const saveButton = meterNode("button", "meters-save-reading", state.saved ? "Oxunuşu yenilə" : "Oxunuşu yadda saxla");
    saveButton.type = "button";
    saveButton.dataset.saveMeterReading = meter.id;
    saveButton.disabled = archived || state.invalidPeriod || state.invalidPrevious || meterSavingIds.has(meter.id);
    footer.append(status, saveButton);
    card.append(header, readings, calculation, footer);
    updateMeterCardPreview(card);
    return card;
}

function updateMeterCardPreview(card) {
    if (!card) return;
    const meterId = card.dataset.meterCard;
    const state = meterMonthRecords.find(record => record.meter.id === meterId);
    if (!state) return;
    const input = card.querySelector("[data-meter-reading]");
    const usageValue = card.querySelector(".meter-usage-value");
    const amountValue = card.querySelector(".meter-amount-value");
    const status = card.querySelector("[data-meter-status]");
    const saveButton = card.querySelector("[data-save-meter-reading]");
    if (!input || !usageValue || !amountValue || !saveButton) return;
    const raw = input.value.trim();
    if (!raw) {
        usageValue.textContent = state.saved && state.usage >= 0
            ? `${meterNumber(state.usage)} ${meterServiceTypes[state.meter.type].unit}` : "—";
        amountValue.textContent = state.saved && state.amount != null ? meterMoney(state.amount) : "—";
        if (status && !state.invalidPeriod) {
            status.classList.remove("is-error");
            status.textContent = state.saved ? "Oxunuş yadda saxlanılıb" : "Aylıq oxunuş daxil edilməyib";
        }
        saveButton.disabled = state.meter.active === false || state.invalidPeriod || state.invalidPrevious || meterSavingIds.has(meterId);
        return;
    }
    const reading = Number(raw);
    const invalid = !Number.isFinite(reading) || reading < state.previousReading;
    const meta = meterServiceTypes[state.meter.type];
    if (invalid) {
        usageValue.textContent = "—";
        amountValue.textContent = "—";
        if (status) {
            status.textContent = "Göstərici əvvəlki oxunuşdan az ola bilməz";
            status.classList.add("is-error");
        }
        saveButton.disabled = true;
        return;
    }
    if (status) {
        status.classList.remove("is-error");
        status.textContent = state.saved ? "Dəyişiklik yadda saxlamağa hazırdır" : "Hesablandı · yadda saxlamağa hazırdır";
    }
    const usage = meterRoundUsage(reading - state.previousReading);
    usageValue.textContent = `${meterNumber(usage)} ${meta.unit}`;
    amountValue.textContent = state.rate == null ? "Tarif daxil edilməyib" : meterMoney(meterRoundMoney(usage * state.rate));
    saveButton.disabled = state.meter.active === false || state.invalidPeriod || state.invalidPrevious || meterSavingIds.has(meterId);
}

async function saveMeterReading(meterId) {
    if (!isMeterAdministrator() || meterSavingIds.has(meterId)) return;
    const state = meterMonthRecords.find(record => record.meter.id === meterId);
    const card = metersList.querySelector(`[data-meter-card="${meterId}"]`);
    const input = card?.querySelector("[data-meter-reading]");
    if (!state || !input || state.invalidPeriod || state.invalidPrevious) return;
    const reading = Number(input.value);
    if (!input.value.trim() || !Number.isFinite(reading) || reading < state.previousReading) {
        updateMeterCardPreview(card);
        return;
    }
    meterSavingIds.add(meterId);
    updateMeterCardPreview(card);
    try {
        const readings = meterReadingsCollection(meterId);
        const nextSnapshot = await readings.where("month", ">", state.month).orderBy("month").limit(1).get();
        const nextReading = nextSnapshot.docs[0] ? Number(nextSnapshot.docs[0].data().reading) : null;
        if (Number.isFinite(nextReading) && reading > nextReading) {
            throw new Error(`Bu göstərici növbəti ayın (${meterMonthLabel(nextSnapshot.docs[0].data().month)}) oxunuşundan çox ola bilməz.`);
        }
        const rate = state.savedRate != null ? state.savedRate : meterTariffs[state.meter.type];
        const usage = meterRoundUsage(reading - state.previousReading);
        await readings.doc(state.month).set({
            month: state.month,
            reading,
            previousMonth: state.previousMonth,
            previousReading: state.previousReading,
            usage,
            rate,
            amount: rate == null ? null : meterRoundMoney(usage * rate),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedBy: currentAuthUser.uid
        }, { merge: true });
        await recalculateMeterReadingHistory(state.meter, state.month);
        showActionToast(`${state.meter.label}: aylıq oxunuş yadda saxlanıldı.`);
        await loadMeterDashboard();
    } catch (error) {
        console.error("Sayğac oxunuşu saxlanmadı:", error);
        showActionToast(error.message || "Oxunuşu yadda saxlamaq olmadı.");
    } finally {
        meterSavingIds.delete(meterId);
        const refreshedCard = metersList.querySelector(`[data-meter-card="${meterId}"]`);
        if (refreshedCard) updateMeterCardPreview(refreshedCard);
    }
}

async function recalculateMeterReadingHistory(meter, changedMonth) {
    const readings = meterReadingsCollection(meter.id);
    const [previousSnapshot, snapshots] = await Promise.all([
        readings.where("month", "<", changedMonth).orderBy("month", "desc").limit(1).get(),
        readings.where("month", ">=", changedMonth).orderBy("month", "asc").get()
    ]);
    const latestPrevious = previousSnapshot.docs[0];
    let previousReading = latestPrevious ? Number(latestPrevious.data().reading) : Number(meter.initialReading);
    let previousMonth = latestPrevious ? String(latestPrevious.data().month || latestPrevious.id) : String(meter.initialMonth || "");
    let batch = firebaseDb.batch();
    let writes = 0;
    for (const snapshot of snapshots.docs) {
        const data = snapshot.data();
        const reading = Number(data.reading);
        if (!Number.isFinite(reading) || reading < previousReading) {
            throw new Error(`${meter.label} sayğacında sonrakı oxunuş əvvəlkindən azdır. Göstəriciləri yoxlayın.`);
        }
        const rate = data.rate == null || !Number.isFinite(Number(data.rate)) ? null : Number(data.rate);
        const usage = meterRoundUsage(reading - previousReading);
        batch.update(snapshot.ref, {
            previousMonth,
            previousReading,
            usage,
            amount: rate == null ? null : meterRoundMoney(usage * rate)
        });
        previousReading = reading;
        previousMonth = String(data.month || snapshot.id);
        writes += 1;
        if (writes >= 400) {
            await batch.commit();
            batch = firebaseDb.batch();
            writes = 0;
        }
    }
    if (writes) await batch.commit();
}

function openMeterDialog(meter = null) {
    if (!isMeterAdministrator()) return;
    meterEditingId = meter?.id || "";
    meterEditForm.reset();
    meterDialogStatus.classList.remove("is-error");
    meterDialogTitle.textContent = meter ? "Sayğac məlumatı" : "Yeni sayğac əlavə et";
    meterServiceTypeInput.value = meter?.type || "electricity";
    meterServiceTypeInput.disabled = Boolean(meter);
    meterLocationInput.value = meter?.label || "";
    meterSerialInput.value = meter?.serialNumber || "";
    meterBaselineReadingInput.value = meter ? String(meter.initialReading ?? "") : "";
    meterBaselineMonthInput.value = meter?.initialMonth || meterPreviousMonthKey(metersMonthInput.value || meterCurrentMonthKey());
    meterBaselineReadingInput.disabled = Boolean(meter);
    meterBaselineMonthInput.disabled = Boolean(meter);
    meterBaselineFields.classList.toggle("is-locked", Boolean(meter));
    meterActiveField.hidden = !meter;
    meterActiveInput.checked = meter ? meter.active !== false : true;
    meterDialogStatus.textContent = meter
        ? "Yeri, adını və sayğac nömrəsini dəyişə bilərsiniz. Başlanğıc göstəricisi tarixçəni qorumaq üçün sabit saxlanır."
        : "Hər sayğacı bir dəfə əlavə edin. Başlanğıc oxunuşu seçilən hesabat ayından əvvəl olmalıdır.";
    meterEditDialog.showModal();
}

async function saveMeterDefinition(event) {
    event.preventDefault();
    if (!isMeterAdministrator() || !meterEditForm.reportValidity()) return;
    const label = meterLocationInput.value.trim();
    const serialNumber = meterSerialInput.value.trim();
    const submitButton = meterEditForm.querySelector("[type='submit']");
    if (!label || label.length > 100) return;
    submitButton.disabled = true;
    meterDialogStatus.classList.remove("is-error");
    meterDialogStatus.textContent = "Sayğac saxlanılır…";
    try {
        const stamp = firebase.firestore.FieldValue.serverTimestamp();
        if (meterEditingId) {
            await firebaseDb.collection("meters").doc(meterEditingId).update({
                label,
                serialNumber,
                active: meterActiveInput.checked,
                updatedAt: stamp,
                updatedBy: currentAuthUser.uid
            });
        } else {
            const type = meterServiceTypeInput.value;
            const initialReading = Number(meterBaselineReadingInput.value);
            const initialMonth = meterBaselineMonthInput.value;
            if (!meterServiceTypes[type] || !Number.isFinite(initialReading) || initialReading < 0) {
                throw new Error("Xidmət növünü və başlanğıc göstəricisini yoxlayın.");
            }
            if (!/^\d{4}-\d{2}$/.test(initialMonth) || initialMonth >= (metersMonthInput.value || meterCurrentMonthKey())) {
                throw new Error("Başlanğıc göstəricinin ayı hesabat ayından əvvəl olmalıdır.");
            }
            await firebaseDb.collection("meters").add({
                type,
                label,
                serialNumber,
                initialReading,
                initialMonth,
                active: true,
                createdAt: stamp,
                updatedAt: stamp,
                createdBy: currentAuthUser.uid,
                updatedBy: currentAuthUser.uid
            });
        }
        meterEditDialog.close();
        await loadMeterDashboard();
        showActionToast(meterEditingId ? "Sayğac məlumatı yeniləndi." : "Sayğac siyahıya əlavə edildi.");
    } catch (error) {
        console.error("Sayğac saxlanmadı:", error);
        meterDialogStatus.textContent = error.message || "Sayğacı yadda saxlamaq olmadı.";
        meterDialogStatus.classList.add("is-error");
    } finally {
        submitButton.disabled = false;
    }
}

function openMeterTariffsDialog() {
    if (!isMeterAdministrator()) return;
    meterTariffsStatus.classList.remove("is-error");
    meterTariffsStatus.textContent = "Qiymətlər dəyişdirilənə qədər qüvvədə qalır. Saxlanmış əvvəlki ayların tarifi dəyişmir.";
    Object.keys(meterServiceTypes).forEach(type => {
        meterTariffInputs[type].value = meterTariffs[type] == null ? "" : String(meterTariffs[type]);
    });
    meterTariffsDialog.showModal();
}

async function saveMeterTariffs(event) {
    event.preventDefault();
    if (!isMeterAdministrator() || !meterTariffsForm.reportValidity()) return;
    const tariffs = {};
    for (const type of Object.keys(meterServiceTypes)) {
        const value = Number(meterTariffInputs[type].value);
        if (!Number.isFinite(value) || value < 0) {
            meterTariffsStatus.textContent = "Hər xidmət üçün düzgün qiymət daxil edin.";
            meterTariffsStatus.classList.add("is-error");
            return;
        }
        tariffs[type] = value;
    }
    const submitButton = meterTariffsForm.querySelector("[type='submit']");
    submitButton.disabled = true;
    meterTariffsStatus.textContent = "Qiymətlər saxlanılır…";
    meterTariffsStatus.classList.remove("is-error");
    try {
        await firebaseDb.collection("meterSettings").doc("main").set({
            tariffs,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedBy: currentAuthUser.uid
        }, { merge: true });
        meterTariffs = tariffs;
        meterTariffsDialog.close();
        await loadMeterDashboard();
        showActionToast("İşıq, qaz və su tarifləri saxlanıldı.");
    } catch (error) {
        console.error("Sayğac tarifləri saxlanmadı:", error);
        meterTariffsStatus.textContent = error.message || "Tarifləri yadda saxlamaq olmadı.";
        meterTariffsStatus.classList.add("is-error");
    } finally {
        submitButton.disabled = false;
    }
}

async function toggleMeterActive(meterId) {
    if (!isMeterAdministrator()) return;
    const meter = meterRecords.find(item => item.id === meterId);
    if (!meter) return;
    const active = meter.active === false;
    const prompt = active ? `${meter.label} sayğacı yenidən aktivləşdirilsin?` : `${meter.label} sayğacı arxivə köçürülsün? Tarixçəsi saxlanacaq.`;
    if (!window.confirm(prompt)) return;
    try {
        await firebaseDb.collection("meters").doc(meterId).update({
            active,
            updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedBy: currentAuthUser.uid
        });
        await loadMeterDashboard();
        showActionToast(active ? "Sayğac aktivləşdirildi." : "Sayğac arxivə köçürüldü.");
    } catch (error) {
        showActionToast(error.message || "Sayğacın statusunu dəyişmək olmadı.");
    }
}

function normalizeJournalHeader(value) {
    return String(value || "").trim().toLocaleLowerCase("az-AZ").replace(/\s+/g, " ");
}

function renderDistributionRows(rows) {
    distributionRecords = [];
    
    const headerIndex = rows.findIndex(row => {
        const headers = row.map(normalizeJournalHeader);
        return headers.some(value => value.includes("tarix"))
            && headers.some(value => value.includes("malın adı"))
            && headers.some(value => value.includes("verilən miqdar"));
    });

    if (headerIndex < 0) {
        journalMatchCount.textContent = "0";
        distributionList.replaceChildren();
        appendJournalMessage("Paylanma Jurnalı vərəqində uyğun başlıq sətri tapılmadı.");
        renderRecentMessage("Paylama məlumatları oxuna bilmədi.");
        return;
    }

    const headers = rows[headerIndex].map(normalizeJournalHeader);
    const column = (...needles) => headers.findIndex(value => needles.some(needle => value.includes(needle)));
    distributionColumnIndexes = {
        date: column("tarix"),
        code: column("malın kodu"),
        name: column("malın adı"),
        quantity: column("verilən miqdar"),
        unit: column("ölçü vahidi"),
        department: column("hansı şöbəyə verildi"),
        recipient: column("malı götürən işçi", "mal götürən işçi", "işçi (ad, soyad)"),
        purpose: column("hara üçün istifadə olunacaq", "istifadə məqsədi", "istifadə yeri")
    };
    distributionRecords = rows.slice(headerIndex + 1).map((row, index) => {
        row._sheetRow = headerIndex + index + 2;
        return row;
    }).filter(row =>
        String(row[distributionColumnIndexes.name] || "").trim() || String(row[distributionColumnIndexes.code] || "").trim()
    ).reverse();

    if (distributionRecords.length === 0) {
        journalMatchCount.textContent = "0";
        distributionList.replaceChildren();
        appendJournalMessage("Paylama jurnalında hələ qeyd yoxdur.");
        renderRecentMessage("Hələ paylama qeydi yoxdur.");
        renderDailySummary();
        if (!distributionMonthlyReportView.hidden) renderDistributionMonthlyReport();
        return;
    }

    renderRecentDistribution();
    renderDailySummary();
    renderFilteredDistribution();
    if (!distributionMonthlyReportView.hidden) renderDistributionMonthlyReport();
}

function parseJournalDate(value) {
    const text = String(value || "").trim();
    let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/);
    if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));

    match = text.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/);
    if (match) {
        const first = Number(match[1]);
        const second = Number(match[2]);
        const month = text.includes(".") || first > 12 ? second : first;
        const day = text.includes(".") || first > 12 ? first : second;
        return new Date(Number(match[3]), month - 1, day);
    }

    const parsed = new Date(text);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function renderDailySummary() {
    const today = new Date();
    const todaysRecords = distributionRecords.filter(row => {
        const date = parseJournalDate(row[distributionColumnIndexes.date]);
        return date && date.getFullYear() === today.getFullYear()
            && date.getMonth() === today.getMonth() && date.getDate() === today.getDate();
    });
    const total = todaysRecords.reduce((sum, row) => {
        const value = Number.parseFloat(String(row[distributionColumnIndexes.quantity] || "0").replace(",", "."));
        return sum + (Number.isFinite(value) ? value : 0);
    }, 0);
    dashboardRecordCount.textContent = String(todaysRecords.length);
    dashboardQuantityTotal.textContent = Number.isInteger(total) ? String(total) : total.toLocaleString("az-AZ", { maximumFractionDigits: 2 });
}

function currentBarcodeDashboardMonth() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

function renderTopMovingGoods(emptyMessage = "Bu ay ştrix-kodla təhvil qeydi yoxdur.") {
    if (!dashboardTopGoodsList) return;
    dashboardTopGoodsList.replaceChildren();

    const items = new Map();
    barcodeTopGoodsRecords.forEach(record => {
        const name = String(record.name || "Adsız mal").trim();
        const code = String(record.code || "").trim();
        const unit = String(record.unit || "ədəd").trim() || "ədəd";
        const key = normalizeSearchText(code || name);
        const rawQuantity = String(record.quantity ?? "0").replace(/\s/g, "").replace(",", ".");
        const parsedQuantity = Number.parseFloat(rawQuantity);
        const quantity = Number.isFinite(parsedQuantity) ? parsedQuantity : 0;
        const item = items.get(key) || { name, code, movements: 0, quantitiesByUnit: new Map(), totalQuantity: 0 };
        item.movements += 1;
        item.quantitiesByUnit.set(unit, (item.quantitiesByUnit.get(unit) || 0) + quantity);
        item.totalQuantity += quantity;
        items.set(key, item);
    });

    const rankedItems = Array.from(items.values())
        .sort((first, second) => second.movements - first.movements || second.totalQuantity - first.totalQuantity)
        .slice(0, 3);

    if (rankedItems.length === 0) {
        const empty = document.createElement("li");
        empty.className = "dashboard-top-goods-empty";
        empty.textContent = emptyMessage;
        dashboardTopGoodsList.appendChild(empty);
        return;
    }

    const highestMovementCount = rankedItems[0].movements;
    rankedItems.forEach((item, index) => {
        const entry = document.createElement("li");
        entry.className = `dashboard-top-goods-item${index === 0 ? " is-first" : ""}`;

        const button = document.createElement("button");
        button.className = "dashboard-top-goods-row";
        button.type = "button";
        button.dataset.productQuery = item.code || item.name;
        const unitEntries = Array.from(item.quantitiesByUnit.entries());
        const quantityText = unitEntries.length === 1
            ? (Number.isInteger(unitEntries[0][1])
                ? String(unitEntries[0][1])
                : unitEntries[0][1].toLocaleString("az-AZ", { maximumFractionDigits: 2 }))
            : "Müxtəlif";
        const unitText = unitEntries.length === 1 ? unitEntries[0][0] : "vahidlər";
        button.setAttribute("aria-label", `${item.name}: ${item.movements} ştrix-kod təhvili, ${quantityText} ${unitText}`);

        const rank = document.createElement("span");
        rank.className = `dashboard-top-goods-rank${index === 0 ? " is-first" : ""}`;
        rank.textContent = String(index + 1).padStart(2, "0");
        rank.style.setProperty("--movement-progress", `${Math.max(12, (item.movements / highestMovementCount) * 100)}%`);

        const copy = document.createElement("span");
        copy.className = "dashboard-top-goods-copy";
        const name = document.createElement("strong");
        name.textContent = item.name;
        const movement = document.createElement("small");
        movement.textContent = `${item.movements} təhvil əməliyyatı`;
        copy.append(name, movement);

        const total = document.createElement("span");
        total.className = "dashboard-top-goods-total";
        const amount = document.createElement("strong");
        amount.textContent = quantityText;
        const unit = document.createElement("small");
        unit.textContent = unitText;
        total.append(amount, unit);

        const arrow = document.createElement("span");
        arrow.className = "dashboard-top-goods-arrow";
        arrow.setAttribute("aria-hidden", "true");
        arrow.textContent = "→";
        button.append(rank, copy, total, arrow);

        entry.appendChild(button);
        dashboardTopGoodsList.appendChild(entry);
    });
}

async function loadTopMovingBarcodeGoods() {
    if (barcodeTopGoodsLoading) {
        barcodeTopGoodsRefreshQueued = true;
        return;
    }
    if (!currentAuthUser) {
        barcodeTopGoodsRecords = [];
        if (dashboardTopGoodsStatus) dashboardTopGoodsStatus.textContent = "Göstərici üçün tətbiq hesabına daxil olun.";
        renderTopMovingGoods("Hesaba daxil olduqdan sonra ştrix-kod məlumatı görünəcək.");
        return;
    }
    if (!issueGoodsApiUrl) {
        barcodeTopGoodsRecords = [];
        if (dashboardTopGoodsStatus) dashboardTopGoodsStatus.textContent = "Google Sheets bağlantısı qurulmayıb.";
        renderTopMovingGoods("Ştrix-kod anbarı ilə bağlantı yoxdur.");
        return;
    }

    barcodeTopGoodsLoading = true;
    if (dashboardTopGoodsRefreshButton) dashboardTopGoodsRefreshButton.disabled = true;
    if (dashboardTopGoodsStatus) dashboardTopGoodsStatus.textContent = "Google Sheets-dən ştrix-kod hərəkətləri alınır…";
    const requestUser = currentAuthUser;
    try {
        const month = currentBarcodeDashboardMonth();
        const payload = await requestIssueGoodsApi("barcode-issues", { month });
        if (currentAuthUser !== requestUser) return;
        if (!Array.isArray(payload.barcodeIssues)) throw new Error("BARCODE_ISSUES_API_UNAVAILABLE");
        barcodeTopGoodsRecords = payload.barcodeIssues.map(record => ({
            date: String(record.date || ""),
            code: String(record.code || "").trim(),
            name: String(record.name || "").trim(),
            quantity: Number(record.quantity),
            unit: String(record.unit || "ədəd").trim() || "ədəd"
        })).filter(record => record.date.startsWith(month) && record.name && Number.isFinite(record.quantity));
        const monthDate = new Date(`${month}-01T12:00:00`);
        const monthLabel = monthDate.toLocaleDateString("az-AZ", { month: "long", year: "numeric" });
        if (dashboardTopGoodsStatus) {
            dashboardTopGoodsStatus.textContent = `Ceyhun anbarı · ${monthLabel} · Google Sheets`;
        }
        renderTopMovingGoods();
    } catch (error) {
        if (currentAuthUser !== requestUser) return;
        barcodeTopGoodsRecords = [];
        const apiNeedsPublish = error.message === "BARCODE_ISSUES_API_UNAVAILABLE"
            || /Sorğu növü tanınmadı|barcode-issues/i.test(error.message || "");
        if (dashboardTopGoodsStatus) {
            dashboardTopGoodsStatus.textContent = apiNeedsPublish
                ? "Ştrix-kod hesabatı üçün Apps Script yenilənməlidir."
                : "Google Sheets məlumatı yüklənmədi.";
        }
        renderTopMovingGoods(apiNeedsPublish
            ? "Apps Script-də yeni versiyanı yayımlayın."
            : (error.message || "Ştrix-kod məlumatlarını almaq olmadı."));
        console.warn("Ştrix-kod hərəkət xülasəsi yüklənmədi:", error);
    } finally {
        barcodeTopGoodsLoading = false;
        if (dashboardTopGoodsRefreshButton) dashboardTopGoodsRefreshButton.disabled = false;
        if (barcodeTopGoodsRefreshQueued) {
            barcodeTopGoodsRefreshQueued = false;
            void loadTopMovingBarcodeGoods();
        }
    }
}

dashboardTopGoodsList?.addEventListener("click", event => {
    const button = event.target.closest("[data-product-query]");
    if (!button || !dashboardTopGoodsList.contains(button)) return;
    distributionSearchInput.value = button.dataset.productQuery || "";
    showView("distribution");
    renderFilteredDistribution();
});

dashboardTopGoodsJournalButton?.addEventListener("click", () => {
    distributionSearchInput.value = "";
    showView("distribution");
    renderFilteredDistribution();
});

dashboardTopGoodsRefreshButton?.addEventListener("click", () => {
    void loadTopMovingBarcodeGoods();
});

function normalizeExpenseHeader(value) {
    return String(value ?? "")
        .trim()
        .toLocaleLowerCase("az-AZ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/ə/g, "e")
        .replace(/ı/g, "i")
        .replace(/\s+/g, " ");
}

function parseExpenseNumber(value) {
    let text = String(value ?? "").trim().replace(/[^\d,.-]/g, "");
    if (!/\d/.test(text)) return null;

    const commaIndex = text.lastIndexOf(",");
    const dotIndex = text.lastIndexOf(".");
    if (commaIndex >= 0 && dotIndex >= 0) {
        const decimalSeparator = commaIndex > dotIndex ? "," : ".";
        const thousandsSeparator = decimalSeparator === "," ? "." : ",";
        text = text.split(thousandsSeparator).join("");
        if (decimalSeparator === ",") text = text.replace(",", ".");
    } else if (commaIndex >= 0) {
        const decimals = text.length - commaIndex - 1;
        text = decimals > 0 && decimals <= 2
            ? text.replace(/,/g, ".")
            : text.replace(/,/g, "");
    } else if (dotIndex >= 0 && text.indexOf(".") !== dotIndex) {
        // Multiple dots are treated as grouping separators (for example 1.234.567).
        text = text.replace(/\./g, "");
    }

    const number = Number(text);
    return Number.isFinite(number) ? number : null;
}

function findPurchaseTable(rows) {
    const headerIndex = rows.findIndex(row => {
        if (!Array.isArray(row)) return false;
        const headers = row.map(normalizeExpenseHeader);
        return headers.some(value => value.includes("tarix") || value === "date")
            && headers.some(value => value.includes("toplam mebleg") || value.includes("umumi mebleg")
                || value.includes("mebleg") || value.includes("amount") || value.includes("xerc"));
    });
    if (headerIndex < 0) return { records: [], error: "Mal Girişi vərəqində Tarix və Toplam məbləğ başlıqları tapılmadı." };

    const headers = rows[headerIndex].map(normalizeExpenseHeader);
    const dateIndex = headers.findIndex(value => value.includes("tarix") || value === "date");
    let amountIndex = headers.findIndex(value => value.includes("toplam mebleg"));
    if (amountIndex < 0) amountIndex = headers.findIndex(value => value.includes("umumi mebleg") || value.includes("mebleg") || value.includes("amount") || value.includes("xerc"));
    const nameIndex = headers.findIndex(value => value.includes("malin adi") || value.includes("mehsulun adi")
        || value.includes("mehsul adi") || value === "mehsul" || value === "product" || value === "item");
    const codeIndex = headers.findIndex(value => value.includes("malin kodu") || value.includes("mal kodu") || value === "kod" || value === "code");
    const quantityIndex = headers.findIndex(value => value.includes("miqdar") || value === "say" || value.includes("quantity") || value === "qty");
    const unitIndex = headers.findIndex(value => value.includes("olcu vahidi") || value === "vahid" || value === "unit");
    const unitPriceIndex = headers.findIndex(value => (value.includes("vahid qiymet") || value.includes("alis qiymet") || value.includes("bir vahid qiymet"))
        && !value.includes("toplam") && !value.includes("umumi"));

    const records = rows.slice(headerIndex + 1)
        .filter(Array.isArray)
        .map(row => {
            const name = nameIndex >= 0 ? String(row[nameIndex] ?? "").trim() : "";
            const code = codeIndex >= 0 ? String(row[codeIndex] ?? "").trim() : "";
            const amount = parseExpenseNumber(row[amountIndex]);
            const quantity = quantityIndex >= 0 ? parseExpenseNumber(row[quantityIndex]) : null;
            return {
                date: parseJournalDate(row[dateIndex]),
                amount: amount ?? 0,
                name,
                code,
                quantity,
                unit: unitIndex >= 0 ? String(row[unitIndex] ?? "").trim() : "",
                unitPrice: unitPriceIndex >= 0 ? parseExpenseNumber(row[unitPriceIndex]) : null
            };
        })
        .filter(record => record.date && (record.name || record.code || record.quantity !== null || record.amount !== 0));

    return { records, error: "" };
}

function renderDashboardExpenseTrend(today) {
    const chart = document.getElementById("dashboard-expense-bars");
    const caption = document.getElementById("dashboard-expense-count");
    if (!chart || !caption) return;
    chart.replaceChildren();
    if (!monthlyPurchaseReady) {
        caption.textContent = "Məlumat gözlənilir";
        return;
    }
    const records = monthlyPurchaseRecords.filter(record =>
        record.date instanceof Date && record.date.getFullYear() === today.getFullYear()
        && record.date.getMonth() === today.getMonth() && Number.isFinite(Number(record.amount)));
    const days = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const amounts = Array(days).fill(0);
    records.forEach(record => { amounts[record.date.getDate() - 1] += Number(record.amount); });
    const maximum = Math.max(0, ...amounts.map(amount => Math.abs(amount)));
    const formatter = new Intl.NumberFormat("az-AZ", { maximumFractionDigits: 2 });
    const bars = amounts.map((amount, index) => {
        const bar = document.createElement("span");
        const day = index + 1;
        const level = maximum ? Math.round(Math.abs(amount) / maximum * 100) : 0;
        bar.style.setProperty("--bar-level", level + "%");
        bar.classList.toggle("is-empty", amount === 0);
        bar.classList.toggle("is-negative", amount < 0);
        bar.classList.toggle("is-today", day === today.getDate());
        bar.title = day + "." + String(today.getMonth() + 1).padStart(2, "0")
            + " · " + formatter.format(amount) + " ₼";
        return bar;
    });
    chart.replaceChildren(...bars);
    caption.textContent = records.length + " qeyd";
}

function renderDashboardStockBreakdown(summary) {
    const valued = document.getElementById("dashboard-valued-count");
    const unpriced = document.getElementById("dashboard-unpriced-count");
    if (!valued || !unpriced) return;
    const count = value => value != null && Number.isFinite(Number(value)) ? String(Number(value)) : "—";
    valued.textContent = count(summary?.valuedProductCount);
    unpriced.textContent = count(summary?.unpricedProductCount);
}

function renderMonthlyExpense() {
    const today = new Date();
    renderDashboardExpenseTrend(today);
    const monthNames = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];
    const monthName = monthNames[today.getMonth()];
    dashboardExpenseLabel.textContent = `${monthName.charAt(0).toLocaleUpperCase("az-AZ")}${monthName.slice(1)} ayı üzrə xərclənən vəsait`;

    if (!monthlyPurchaseReady) {
        dashboardMonthlyExpense.textContent = "—";
        return;
    }

    const total = monthlyPurchaseRecords.reduce((sum, record) => {
        return record.date.getFullYear() === today.getFullYear() && record.date.getMonth() === today.getMonth()
            ? sum + record.amount
            : sum;
    }, 0);
    const formatted = new Intl.NumberFormat("en-US", {
        useGrouping: false,
        maximumFractionDigits: 3
    }).format(total);
    dashboardMonthlyExpense.textContent = `${formatted} ₼`;
}

async function loadMonthlyExpenses() {
    if (monthlyPurchaseLoading) {
        monthlyPurchaseReloadQueued = true;
        return;
    }
    if (!purchasePublicCsvUrl || !window.Papa) {
        monthlyReportStatus.textContent = "Mal Girişi məlumatını yükləmək olmadı. İnterneti yoxlayıb Yenilə basın.";
        return;
    }
    monthlyPurchaseLoading = true;
    monthlyReportRefreshButton.disabled = true;
    if (!monthlyPurchaseReady) monthlyReportStatus.textContent = "Mal Girişi məlumatı yüklənir…";
    try {
        const response = await fetch(purchasePublicCsvUrl, { cache: "no-store" });
        if (!response.ok) throw new Error("Mal Girişi cədvəlindən məlumat alınmadı.");
        const csvText = await response.text();
        const parsed = Papa.parse(csvText, { header: false, skipEmptyLines: false });
        const result = findPurchaseTable(parsed.data || []);
        if (result.error) throw new Error(result.error);

        let records = result.records;
        monthlyBarcodePurchasesReady = false;
        if (currentAuthUser && issueGoodsApiUrl) {
            try {
                const barcodePayload = await requestIssueGoodsApi("barcode-purchases");
                if (!Array.isArray(barcodePayload.barcodePurchases)) throw new Error("Apps Script-in ştrix-kod versiyası hələ yayımlanmayıb.");
                const barcodeRecords = barcodePayload.barcodePurchases;
                monthlyBarcodePurchasesReady = true;
                records = records.concat(barcodeRecords.map(record => {
                    const parts = String(record.date || "").slice(0, 10).split("-").map(Number);
                    const date = parts.length === 3 ? new Date(parts[0], parts[1] - 1, parts[2], 12) : new Date(NaN);
                    return {
                        date,
                        code: String(record.code || ""),
                        name: String(record.name || ""),
                        quantity: Number.isFinite(Number(record.quantity)) ? Number(record.quantity) : null,
                        unit: String(record.unit || ""),
                        unitPrice: Number.isFinite(Number(record.unitPrice)) ? Number(record.unitPrice) : null,
                        amount: Number(record.amount) || 0,
                        supplier: String(record.supplier || ""),
                        source: String(record.source || "Ştrix-kodlu anbar")
                    };
                }).filter(record => record.date instanceof Date && !Number.isNaN(record.date.getTime()) && record.name));
            } catch (error) {
                console.warn("Ştrix-kodlu alışlar aylıq hesabata qoşulmadı:", error);
            }
        }
        monthlyPurchaseRecords = records;
        monthlyPurchaseReady = true;
        renderMonthlyExpense();
        if (!monthlyReportView.hidden) renderMonthlyPurchaseReport();
    } catch (error) {
        monthlyPurchaseReady = false;
        renderMonthlyExpense();
        monthlyReportStatus.textContent = "Mal Girişi məlumatını yükləmək olmadı. İnterneti yoxlayıb Yenilə basın.";
        monthlyReportDownloadButton.disabled = true;
        console.error("Aylıq mal girişi məbləği yüklənmədi:", error);
    } finally {
        monthlyPurchaseLoading = false;
        monthlyReportRefreshButton.disabled = false;
        if (monthlyPurchaseReloadQueued) {
            monthlyPurchaseReloadQueued = false;
            void loadMonthlyExpenses();
        }
    }
}

const monthlyReportMonthNames = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avqust", "sentyabr", "oktyabr", "noyabr", "dekabr"];

function monthlyReportKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function monthlyReportLabel(key) {
    const [year, month] = key.split("-").map(Number);
    const name = monthlyReportMonthNames[month - 1] || "";
    return `${name.charAt(0).toLocaleUpperCase("az-AZ")}${name.slice(1)} ${year}`;
}

function getMonthlyReportPeriods() {
    const dates = monthlyPurchaseRecords.map(record => record.date).filter(date => date instanceof Date && !Number.isNaN(date.getTime()));
    if (!dates.length) return [];
    const first = new Date(Math.min(...dates.map(date => new Date(date.getFullYear(), date.getMonth(), 1).getTime())));
    const latestRecord = new Date(Math.max(...dates.map(date => new Date(date.getFullYear(), date.getMonth(), 1).getTime())));
    const today = new Date();
    // Keep the next year available so upcoming months (for example, Jan 2027)
    // can be selected before any purchases have been recorded for them.
    const nextYear = new Date(today.getFullYear(), today.getMonth() + 12, 1);
    const last = new Date(Math.max(latestRecord.getTime(), nextYear.getTime()));
    const periods = [];
    const cursor = new Date(first.getFullYear(), first.getMonth(), 1);
    let guard = 0;
    while (cursor <= last && guard++ < 240) {
        periods.push(monthlyReportKey(cursor));
        cursor.setMonth(cursor.getMonth() + 1);
    }
    return periods;
}

function getSelectedMonthPurchases() {
    const key = monthlyReportMonthSelect.value;
    if (!/^\d{4}-\d{2}$/.test(key)) return [];
    const [year, month] = key.split("-").map(Number);
    return monthlyPurchaseRecords.filter(record => record.date
        && record.date.getFullYear() === year && record.date.getMonth() === month - 1);
}

function formatMonthlyReportDate(date) {
    return date ? `${String(date.getDate()).padStart(2, "0")}.${String(date.getMonth() + 1).padStart(2, "0")}.${date.getFullYear()}` : "—";
}

function formatMonthlyReportMoney(value) {
    return `${new Intl.NumberFormat("en-US", { useGrouping: false, maximumFractionDigits: 3 }).format(Number(value) || 0)} ₼`;
}

function renderMonthlyPurchaseReport() {
    const previousKey = monthlyReportMonthSelect.value;
    const periods = monthlyPurchaseReady ? getMonthlyReportPeriods() : [];
    monthlyReportMonthSelect.replaceChildren();

    if (!monthlyPurchaseReady) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Məlumat gözlənilir";
        monthlyReportMonthSelect.append(option);
        monthlyReportRecordCount.textContent = "0";
        monthlyReportGoodsCount.textContent = "0";
        monthlyReportTotal.textContent = "0 ₼";
        monthlyReportList.replaceChildren();
        monthlyReportDownloadButton.disabled = true;
        if (!monthlyPurchaseLoading) monthlyReportStatus.textContent = "Mal Girişi məlumatını yükləmək olmadı. İnterneti yoxlayıb Yenilə basın.";
        return;
    }

    if (!periods.length) {
        const option = document.createElement("option");
        option.value = "";
        option.textContent = "Alış qeydi yoxdur";
        monthlyReportMonthSelect.append(option);
        monthlyReportRecordCount.textContent = "0";
        monthlyReportGoodsCount.textContent = "0";
        monthlyReportTotal.textContent = "0 ₼";
        monthlyReportList.replaceChildren();
        const empty = document.createElement("li");
        empty.className = "monthly-report-empty";
        empty.textContent = "Mal Girişi vərəqində tarixli alış qeydi yoxdur.";
        monthlyReportList.append(empty);
        monthlyReportDownloadButton.disabled = true;
        monthlyReportStatus.textContent = "Mal Girişi yeniləndi.";
        return;
    }

    periods.forEach(key => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = monthlyReportLabel(key);
        monthlyReportMonthSelect.append(option);
    });
    const currentKey = monthlyReportKey(new Date());
    monthlyReportMonthSelect.value = periods.includes(previousKey) ? previousKey
        : periods.includes(currentKey) ? currentKey : periods[periods.length - 1];
    monthlyReportDownloadButton.disabled = false;
    monthlyReportStatus.textContent = monthlyBarcodePurchasesReady
        ? "Hesabat Mal Girişi və ştrix-kodla daxil edilmiş yeni alışları birləşdirir. Köhnə qalıq köçürməsi xərc sayılmır."
        : currentAuthUser
            ? "Hesabat Mal Girişi qeydlərinə əsaslanır. Ştrix-kod alışları üçün Apps Script-in yeni versiyası yayımlanmalıdır."
            : "Hesabat Mal Girişi vərəqindəki tarixli alış qeydlərinə əsaslanır.";
    renderSelectedMonthlyPurchaseRows();
}

function renderSelectedMonthlyPurchaseRows() {
    const records = getSelectedMonthPurchases();
    const total = records.reduce((sum, record) => sum + (Number(record.amount) || 0), 0);
    const goods = new Set(records.map(record => record.code || record.name).filter(Boolean));
    monthlyReportRecordCount.textContent = String(records.length);
    monthlyReportGoodsCount.textContent = String(goods.size);
    monthlyReportTotal.textContent = formatMonthlyReportMoney(total);
    monthlyReportList.replaceChildren();

    if (!records.length) {
        const empty = document.createElement("li");
        empty.className = "monthly-report-empty";
        empty.textContent = `${monthlyReportLabel(monthlyReportMonthSelect.value)} ayında alış qeydi yoxdur.`;
        monthlyReportList.append(empty);
        return;
    }

    records.slice().sort((a, b) => a.date - b.date).forEach(record => {
        const item = document.createElement("li");
        item.className = "monthly-report-item";
        const copy = document.createElement("div");
        copy.className = "monthly-report-item-copy";
        const name = document.createElement("strong");
        name.textContent = record.name || "Mal adı göstərilməyib";
        const details = document.createElement("span");
        const quantity = record.quantity === null ? "Miqdar göstərilməyib" : `${formatIssueQuantity(record.quantity)}${record.unit ? ` ${record.unit}` : ""}`;
        details.textContent = [record.code ? `Kod: ${record.code}` : "", quantity, formatMonthlyReportDate(record.date), record.supplier ? `Şirkət: ${record.supplier}` : "", record.source || ""].filter(Boolean).join(" · ");
        copy.append(name, details);
        const amount = document.createElement("strong");
        amount.className = "monthly-report-item-amount";
        amount.textContent = formatMonthlyReportMoney(record.amount);
        item.append(copy, amount);
        monthlyReportList.append(item);
    });
}

function buildMonthlyPurchaseWorksheet(records, monthKey) {
    const monthLabel = monthlyReportLabel(monthKey);
    const total = records.reduce((sum, record) => sum + (Number(record.amount) || 0), 0);
    const lastRow = Math.max(4, records.length + 4);
    const rows = [
        `<row r="1" ht="32" customHeight="1">${inlineExcelCell("A1", `AYLIQ MAL GİRİŞİ HESABATI · ${monthLabel.toLocaleUpperCase("az-AZ")}`, 1)}</row>`,
        `<row r="2" ht="25" customHeight="1">${inlineExcelCell("A2", "Hesabat ayı", 2)}${inlineExcelCell("B2", monthLabel, 3)}${inlineExcelCell("C2", "Alış qeydləri", 2)}${numberExcelCell("D2", records.length, 3)}${inlineExcelCell("E2", "Ümumi xərc", 2)}${numberExcelCell("F2", total, 7)}${inlineExcelCell("G2", "AZN", 3)}</row>`,
        `<row r="3" ht="8" customHeight="1"></row>`,
        `<row r="4" ht="30" customHeight="1">${inlineExcelCell("A4", "№", 4)}${inlineExcelCell("B4", "Tarix", 4)}${inlineExcelCell("C4", "Malın kodu", 4)}${inlineExcelCell("D4", "Malın adı", 4)}${inlineExcelCell("E4", "Miqdar", 4)}${inlineExcelCell("F4", "Ölçü vahidi", 4)}${inlineExcelCell("G4", "Məbləğ (₼)", 4)}</row>`
    ];
    records.forEach((record, index) => {
        const row = index + 5;
        rows.push(`<row r="${row}" ht="25" customHeight="1">${numberExcelCell(`A${row}`, index + 1, 5)}${inlineExcelCell(`B${row}`, formatMonthlyReportDate(record.date), 5)}${inlineExcelCell(`C${row}`, record.code || "—", 5)}${inlineExcelCell(`D${row}`, record.name || "Mal adı göstərilməyib", 5)}${record.quantity === null ? inlineExcelCell(`E${row}`, "—", 5) : numberExcelCell(`E${row}`, record.quantity, 6)}${inlineExcelCell(`F${row}`, record.unit || "—", 5)}${numberExcelCell(`G${row}`, record.amount, 7)}</row>`);
    });
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:G${lastRow}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="22"/><cols><col min="1" max="1" width="7" customWidth="1"/><col min="2" max="2" width="15" customWidth="1"/><col min="3" max="3" width="17" customWidth="1"/><col min="4" max="4" width="42" customWidth="1"/><col min="5" max="5" width="13" customWidth="1"/><col min="6" max="6" width="16" customWidth="1"/><col min="7" max="7" width="18" customWidth="1"/></cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A4:G${lastRow}"/><mergeCells count="1"><mergeCell ref="A1:G1"/></mergeCells><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}

async function downloadMonthlyPurchaseWorkbook(records, monthKey) {
    if (typeof window.JSZip !== "function") throw new Error("Excel faylını yaratmaq üçün lazım olan hissə yüklənmədi.");
    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
    zip.folder("_rels").file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.folder("xl").file("workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Aylıq hesabat" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    zip.folder("xl").folder("_rels").file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    zip.folder("xl").file("styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="#,##0.000"/></numFmts><fonts count="3"><font><sz val="11"/><name val="Aptos"/></font><font><b/><sz val="16"/><color rgb="FF263B52"/><name val="Aptos Display"/></font><font><b/><sz val="10"/><color rgb="FF40566E"/><name val="Aptos"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF496986"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0F4F8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFDCE4EB"/></left><right style="thin"><color rgb="FFDCE4EB"/></right><top style="thin"><color rgb="FFDCE4EB"/></top><bottom style="thin"><color rgb="FFDCE4EB"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="8"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="1" applyNumberFormat="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    zip.folder("xl").folder("worksheets").file("sheet1.xml", buildMonthlyPurchaseWorksheet(records, monthKey));
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 }, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ayliq-hesabat-${monthKey}.xlsx`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function openMonthlyReportPage(returnView = "home") {
    monthlyReportReturnView = returnView;
    closeMenu();
    showView("monthly-report");
    if (monthlyPurchaseReady) renderMonthlyPurchaseReport();
    else {
        monthlyReportStatus.textContent = monthlyPurchaseLoading ? "Mal Girişi məlumatı yüklənir…" : "Mal Girişi məlumatı yüklənir…";
        void loadMonthlyExpenses();
    }
}

monthlyReportOpenButton?.addEventListener("click", () => openMonthlyReportPage("home"));
issueGoodsMonthlyReportOpenButton.addEventListener("click", () => openMonthlyReportPage("issue-goods"));
monthlyReportMonthSelect.addEventListener("change", renderSelectedMonthlyPurchaseRows);
monthlyReportRefreshButton.addEventListener("click", () => { void loadMonthlyExpenses(); });
document.getElementById("monthly-report-home").addEventListener("click", () => showView(monthlyReportReturnView));
monthlyReportDownloadButton.addEventListener("click", async () => {
    const monthKey = monthlyReportMonthSelect.value;
    if (!monthKey) return;
    monthlyReportDownloadButton.disabled = true;
    monthlyReportStatus.textContent = `${monthlyReportLabel(monthKey)} hesabatı hazırlanır…`;
    try {
        await downloadMonthlyPurchaseWorkbook(getSelectedMonthPurchases(), monthKey);
        monthlyReportStatus.textContent = `${monthlyReportLabel(monthKey)} hesabatı Excel kimi endirildi.`;
        showActionToast("Aylıq hesabat Excel kimi endirildi.");
    } catch (error) {
        monthlyReportStatus.textContent = error.message || "Excel hesabatını yaratmaq olmadı.";
        showActionToast(error.message || "Excel hesabatını yaratmaq olmadı.");
    } finally {
        monthlyReportDownloadButton.disabled = !monthlyPurchaseReady;
    }
});

function getMonthlyDistributionPeriods() {
    const dateIndex = distributionColumnIndexes.date;
    const dates = distributionRecords
        .map(row => parseJournalDate(row[dateIndex]))
        .filter(date => date instanceof Date && !Number.isNaN(date.getTime()));
    const today = new Date();
    const first = dates.length
        ? new Date(Math.min(...dates.map(date => new Date(date.getFullYear(), date.getMonth(), 1).getTime())))
        : new Date(today.getFullYear(), 0, 1);
    const latest = dates.length
        ? new Date(Math.max(...dates.map(date => new Date(date.getFullYear(), date.getMonth(), 1).getTime())))
        : new Date(today.getFullYear(), today.getMonth(), 1);
    const future = new Date(today.getFullYear(), today.getMonth() + 12, 1);
    const last = new Date(Math.max(latest.getTime(), future.getTime()));
    const periods = [];
    const cursor = new Date(first.getFullYear(), first.getMonth(), 1);
    let guard = 0;
    while (cursor <= last && guard++ < 240) {
        periods.push(monthlyReportKey(cursor));
        cursor.setMonth(cursor.getMonth() + 1);
    }
    return periods;
}

function getSelectedMonthDistributionRecords() {
    const key = distributionMonthlyReportMonthSelect.value;
    if (!/^\d{4}-\d{2}$/.test(key)) return [];
    const [year, month] = key.split("-").map(Number);
    const dateIndex = distributionColumnIndexes.date;
    return distributionRecords.map(row => ({
        row,
        sheetRow: row._sheetRow,
        date: parseJournalDate(row[dateIndex])
    })).filter(record => record.date
        && record.date.getFullYear() === year && record.date.getMonth() === month - 1);
}

function renderDistributionMonthlyReport() {
    const previousKey = distributionMonthlyReportMonthSelect.value;
    const periods = getMonthlyDistributionPeriods();
    distributionMonthlyReportMonthSelect.replaceChildren();
    periods.forEach(key => {
        const option = document.createElement("option");
        option.value = key;
        option.textContent = monthlyReportLabel(key);
        distributionMonthlyReportMonthSelect.append(option);
    });
    const currentKey = monthlyReportKey(new Date());
    distributionMonthlyReportMonthSelect.value = periods.includes(previousKey) ? previousKey
        : periods.includes(currentKey) ? currentKey : periods[periods.length - 1] || "";
    distributionMonthlyReportDownloadButton.disabled = !periods.length;
    distributionMonthlyReportStatus.textContent = distributionRecords.length
        ? "Hesabat Paylama Jurnalındakı tarixli qeydlərə əsaslanır."
        : "Paylama jurnalında hələ qeyd yoxdur.";
    renderSelectedDistributionMonthlyRows();
}

function renderSelectedDistributionMonthlyRows() {
    const records = getSelectedMonthDistributionRecords();
    const goods = new Set(records.map(({ row }) => normalizeSearchText(
        row[distributionColumnIndexes.code] || row[distributionColumnIndexes.name]
    )).filter(Boolean));
    const departments = new Set(records.map(({ row }) => normalizeSearchText(row[distributionColumnIndexes.department])).filter(Boolean));
    distributionMonthlyReportRecordCount.textContent = String(records.length);
    distributionMonthlyReportGoodsCount.textContent = String(goods.size);
    distributionMonthlyReportDepartmentCount.textContent = String(departments.size);
    distributionMonthlyReportList.replaceChildren();

    if (!records.length) {
        const empty = document.createElement("li");
        empty.className = "monthly-report-empty";
        empty.textContent = distributionMonthlyReportMonthSelect.value
            ? `${monthlyReportLabel(distributionMonthlyReportMonthSelect.value)} ayında paylama qeydi yoxdur.`
            : "Paylama jurnalı qeydləri yüklənir…";
        distributionMonthlyReportList.append(empty);
        return;
    }

    records.sort((a, b) => a.date - b.date).forEach(({ row, date }) => {
        const item = document.createElement("li");
        item.className = "monthly-report-item";
        const copy = document.createElement("div");
        copy.className = "monthly-report-item-copy";
        const name = document.createElement("strong");
        name.textContent = row[distributionColumnIndexes.name] || "Adsız mal";
        const details = document.createElement("span");
        details.textContent = [
            row[distributionColumnIndexes.code] ? `Kod: ${row[distributionColumnIndexes.code]}` : "",
            row[distributionColumnIndexes.department] ? `Şöbə: ${row[distributionColumnIndexes.department]}` : "",
            row[distributionColumnIndexes.recipient] ? `Götürən: ${row[distributionColumnIndexes.recipient]}` : "",
            distributionColumnIndexes.purpose >= 0 && row[distributionColumnIndexes.purpose]
                ? `İstifadə məqsədi: ${row[distributionColumnIndexes.purpose]}` : "",
            formatMonthlyReportDate(date)
        ].filter(Boolean).join(" · ");
        copy.append(name, details);
        const quantity = document.createElement("strong");
        quantity.className = "monthly-report-item-amount";
        quantity.textContent = `${row[distributionColumnIndexes.quantity] || "0"}${row[distributionColumnIndexes.unit] ? ` ${row[distributionColumnIndexes.unit]}` : ""}`;
        item.append(copy, quantity);
        distributionMonthlyReportList.append(item);
    });
}

function buildMonthlyDistributionWorksheet(records, monthKey) {
    const monthLabel = monthlyReportLabel(monthKey);
    const departments = new Set(records.map(({ row }) => normalizeSearchText(row[distributionColumnIndexes.department])).filter(Boolean));
    const lastRow = Math.max(4, records.length + 4);
    const rows = [
        `<row r="1" ht="34" customHeight="1">${inlineExcelCell("A1", `AYLIQ PAYLAMA HESABATI · ${monthLabel.toLocaleUpperCase("az-AZ")}`, 1)}</row>`,
        `<row r="2" ht="27" customHeight="1">${inlineExcelCell("A2", "Hesabat ayı", 2)}${inlineExcelCell("B2", monthLabel, 3)}${inlineExcelCell("D2", "Paylama qeydləri", 2)}${numberExcelCell("E2", records.length, 6)}${inlineExcelCell("G2", "Şöbələr", 2)}${numberExcelCell("H2", departments.size, 6)}</row>`,
        `<row r="3" ht="8" customHeight="1"></row>`,
        `<row r="4" ht="32" customHeight="1">${inlineExcelCell("A4", "№", 4)}${inlineExcelCell("B4", "Tarix", 4)}${inlineExcelCell("C4", "Malın kodu", 4)}${inlineExcelCell("D4", "Malın adı", 4)}${inlineExcelCell("E4", "Verilən miqdar", 4)}${inlineExcelCell("F4", "Ölçü vahidi", 4)}${inlineExcelCell("G4", "Hansı şöbəyə verildi", 4)}${inlineExcelCell("H4", "Malı götürən işçi", 4)}${inlineExcelCell("I4", "Hara üçün istifadə olunacaq", 4)}</row>`
    ];
    records.forEach(({ row: values, date }, index) => {
        const rowNumber = index + 5;
        const rawQuantity = values[distributionColumnIndexes.quantity];
        const quantity = String(rawQuantity ?? "").trim()
            ? numberExcelCell(`E${rowNumber}`, parseIssueQuantity(rawQuantity), 6)
            : inlineExcelCell(`E${rowNumber}`, "—", 5);
        const purpose = distributionColumnIndexes.purpose >= 0 ? values[distributionColumnIndexes.purpose] : "";
        rows.push(`<row r="${rowNumber}" ht="58" customHeight="1">${numberExcelCell(`A${rowNumber}`, index + 1, 6)}${inlineExcelCell(`B${rowNumber}`, formatMonthlyReportDate(date), 5)}${inlineExcelCell(`C${rowNumber}`, values[distributionColumnIndexes.code] || "—", 5)}${inlineExcelCell(`D${rowNumber}`, values[distributionColumnIndexes.name] || "Adsız mal", 5)}${quantity}${inlineExcelCell(`F${rowNumber}`, values[distributionColumnIndexes.unit] || "—", 5)}${inlineExcelCell(`G${rowNumber}`, values[distributionColumnIndexes.department] || "—", 5)}${inlineExcelCell(`H${rowNumber}`, values[distributionColumnIndexes.recipient] || "—", 5)}${inlineExcelCell(`I${rowNumber}`, purpose || "—", 5)}</row>`);
    });
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><dimension ref="A1:I${lastRow}"/><sheetViews><sheetView showGridLines="0" workbookViewId="0"><pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/><selection pane="bottomLeft" activeCell="A5" sqref="A5"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="22"/><cols><col min="1" max="1" width="7" customWidth="1"/><col min="2" max="2" width="15" customWidth="1"/><col min="3" max="3" width="17" customWidth="1"/><col min="4" max="4" width="40" customWidth="1"/><col min="5" max="5" width="16" customWidth="1"/><col min="6" max="6" width="16" customWidth="1"/><col min="7" max="7" width="30" customWidth="1"/><col min="8" max="8" width="30" customWidth="1"/><col min="9" max="9" width="40" customWidth="1"/></cols><sheetData>${rows.join("")}</sheetData><autoFilter ref="A4:I${lastRow}"/><mergeCells count="1"><mergeCell ref="A1:I1"/></mergeCells><pageMargins left="0.3" right="0.3" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`;
}

async function downloadMonthlyDistributionWorkbook(records, monthKey) {
    if (typeof window.JSZip !== "function") throw new Error("Excel faylını yaratmaq üçün lazım olan hissə yüklənmədi.");
    const worksheet = buildMonthlyDistributionWorksheet(records, monthKey);
    const zip = new window.JSZip();
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`);
    zip.folder("_rels").file(".rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    zip.folder("xl").file("workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Paylama hesabatı" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    zip.folder("xl").folder("_rels").file("workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
    zip.folder("xl").file("styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Aptos"/></font><font><b/><sz val="16"/><color rgb="FF263B52"/><name val="Aptos Display"/></font><font><b/><sz val="10"/><color rgb="FF40566E"/><name val="Aptos"/></font></fonts><fills count="4"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF496986"/><bgColor indexed="64"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFF0F4F8"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFDCE4EB"/></left><right style="thin"><color rgb="FFDCE4EB"/></right><top style="thin"><color rgb="FFDCE4EB"/></top><bottom style="thin"><color rgb="FFDCE4EB"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="7"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" applyFont="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="0" fillId="3" borderId="1" applyFill="1" applyBorder="1"><alignment vertical="center"/></xf><xf numFmtId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" applyBorder="1"><alignment horizontal="center" vertical="center"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    zip.folder("xl").folder("worksheets").file("sheet1.xml", worksheet);
    const blob = await zip.generateAsync({ type: "blob", compression: "DEFLATE", compressionOptions: { level: 6 }, mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `paylama-hesabati-${monthKey}.xlsx`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function refreshDistributionMonthlyReport() {
    if (distributionMonthlyReportLoading) return;
    distributionMonthlyReportLoading = true;
    distributionMonthlyReportRefreshButton.disabled = true;
    distributionMonthlyReportStatus.textContent = "Paylama jurnalı yenilənir…";
    try {
        await loadDistributionJournal();
        renderDistributionMonthlyReport();
        if (distributionStatus.classList.contains("journal-status-error")) {
            distributionMonthlyReportStatus.textContent = "Jurnalı yeniləmək olmadı. İnterneti yoxlayıb yenidən cəhd edin.";
        } else {
            distributionMonthlyReportStatus.textContent = "Paylama jurnalı yeniləndi.";
        }
    } finally {
        distributionMonthlyReportLoading = false;
        distributionMonthlyReportRefreshButton.disabled = false;
    }
}

function openDistributionMonthlyReport() {
    closeMenu();
    showView("distribution-monthly-report");
    distributionMonthlyReportStatus.textContent = "Paylama jurnalı yüklənir…";
    void refreshDistributionMonthlyReport();
}

distributionMonthlyReportOpenButton.addEventListener("click", openDistributionMonthlyReport);
distributionMonthlyReportMonthSelect.addEventListener("change", renderSelectedDistributionMonthlyRows);
distributionMonthlyReportRefreshButton.addEventListener("click", () => { void refreshDistributionMonthlyReport(); });
document.getElementById("distribution-month-report-journal").addEventListener("click", () => showView("distribution"));
distributionMonthlyReportDownloadButton.addEventListener("click", async () => {
    const monthKey = distributionMonthlyReportMonthSelect.value;
    if (!monthKey) return;
    distributionMonthlyReportDownloadButton.disabled = true;
    distributionMonthlyReportStatus.textContent = `${monthlyReportLabel(monthKey)} hesabatı hazırlanır…`;
    try {
        const records = getSelectedMonthDistributionRecords().sort((a, b) => a.date - b.date);
        await downloadMonthlyDistributionWorkbook(records, monthKey);
        distributionMonthlyReportStatus.textContent = `${monthlyReportLabel(monthKey)} paylama hesabatı Excel kimi endirildi.`;
        showActionToast("Paylama Excel hesabatı endirildi.");
    } catch (error) {
        distributionMonthlyReportStatus.textContent = error.message || "Excel hesabatını yaratmaq olmadı.";
        showActionToast(error.message || "Excel hesabatını yaratmaq olmadı.");
    } finally {
        distributionMonthlyReportDownloadButton.disabled = !distributionMonthlyReportMonthSelect.value;
    }
});

function renderLongestStoredAreas() {
    if (!dashboardOldestList) return;
    dashboardOldestList.replaceChildren();

    const entries = areaMeasurementRecords.flatMap(record => {
        const areas = Array.isArray(record.areas) && record.areas.length
            ? record.areas
            : [{ location: record.location || "Sahə", area: record.area, length: record.length, width: record.width }];
        return areas.map(area => ({
            company: record.company || "Şirkət qeyd edilməyib",
            vessel: record.vessel || "",
            date: record.date || "",
            location: area.location || "Sahə",
            area,
            squareMeters: Number(area.area) || ((Number(area.length) || 0) * (Number(area.width) || 0)),
            days: currentAccumulationDays(area)
        }));
    });

    entries.sort((first, second) => second.days - first.days || first.date.localeCompare(second.date));
    const oldestEntries = entries.slice(0, 3);
    if (!oldestEntries.length) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "recent-empty";
        emptyItem.textContent = "Hələ sahə qeydi yoxdur.";
        dashboardOldestList.appendChild(emptyItem);
        return;
    }

    oldestEntries.forEach(entry => {
        const item = document.createElement("li");
        item.className = "recent-distribution-item";

        const info = document.createElement("div");
        info.className = "recent-distribution-info";
        const name = document.createElement("strong");
        name.textContent = entry.company;
        const detail = document.createElement("span");
        detail.textContent = [entry.vessel ? `Gəmi: ${entry.vessel}` : "", entry.location,
            `${formatMeasurementNumber(entry.squareMeters)} m²`].filter(Boolean).join(" · ");
        info.append(name, detail);

        const age = document.createElement("span");
        age.className = "recent-distribution-quantity";
        age.textContent = entry.days ? `${entry.days} gün` : "— gün";
        item.append(info, age);
        dashboardOldestList.appendChild(item);
    });
}

function updateDashboardDate() {
    const now = new Date();
    const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
    if (dashboardDayKey && dashboardDayKey !== dayKey) {
        // Gün dəyişəndə xülasəni dərhal yenidən hesabla, sonra jurnalı təzələ.
        renderDailySummary();
        renderLongestStoredAreas();
        void loadDistributionJournal();
    }
    dashboardDayKey = dayKey;
    const weekdayNamesAz = ["Bazar", "Bazar ertəsi", "Çərşənbə axşamı", "Çərşənbə", "Cümə axşamı", "Cümə", "Şənbə"];
    const weekdayLabel = weekdayNamesAz[now.getDay()];
        const day = String(now.getDate()).padStart(2, "0");
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const dateLabel = `${day}.${month}.${now.getFullYear()}`;
    dashboardDateWeekdays.forEach((element) => { element.textContent = weekdayLabel; });
    dashboardDateValues.forEach((element) => { element.textContent = dateLabel; });
    const dateTime = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, "0"), String(now.getDate()).padStart(2, "0")].join("-");
    dashboardDates.forEach((element) => {
        element.dateTime = dateTime;
        element.setAttribute("aria-label", dateLabel + ", " + weekdayLabel);
    });
}

function renderRecentMessage(message) {
    recentDistributionList.replaceChildren();
    const item = document.createElement("li");
    item.className = "recent-empty";
    item.textContent = message;
    recentDistributionList.appendChild(item);
}

function renderRecentDistribution() {
    recentDistributionList.replaceChildren();
    distributionRecords.slice(0, 3).forEach(row => {
        const item = document.createElement("li");
        item.className = "recent-distribution-item";

        const info = document.createElement("div");
        info.className = "recent-distribution-info";
        const name = document.createElement("strong");
        name.textContent = row[distributionColumnIndexes.name] || "Adsız mal";
        const recipient = document.createElement("span");
        recipient.textContent = row[distributionColumnIndexes.recipient]
            ? "Götürən: " + row[distributionColumnIndexes.recipient]
            : (row[distributionColumnIndexes.code] || "Paylama qeydi");
        info.append(name, recipient);

        const quantity = document.createElement("span");
        quantity.className = "recent-distribution-quantity";
        quantity.textContent = (row[distributionColumnIndexes.quantity] || "0")
            + (row[distributionColumnIndexes.unit] ? " " + row[distributionColumnIndexes.unit] : "");
        item.append(info, quantity);
        recentDistributionList.appendChild(item);
    });
}

function normalizeSearchText(value) {
    return String(value || "")
        .toLocaleLowerCase("az-AZ")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

function toggleDistributionEntryPreview(row, entry, preview) {
    const opening = preview.hidden;
    preview.hidden = !opening;
    entry.setAttribute("aria-expanded", String(opening));
    if (!opening) return;
    const purpose = distributionColumnIndexes.purpose >= 0 ? String(row[distributionColumnIndexes.purpose] || "").trim() : "";
    preview.textContent = purpose ? `İstifadə məqsədi: ${purpose}` : "İstifadə məqsədi göstərilməyib.";
}

function renderFilteredDistribution() {
    distributionList.replaceChildren();
    const query = normalizeSearchText(distributionSearchInput.value);
    const matches = distributionRecords.filter(row =>
        !query || row.some(value => normalizeSearchText(value).includes(query))
    );
    journalMatchCount.textContent = matches.length.toLocaleString("az-AZ");

    if (matches.length === 0) {
        appendJournalMessage("Axtarışınıza uyğun paylama qeydi tapılmadı.");
        return;
    }

    matches.forEach(row => {
        const entry = document.createElement("li");
        entry.className = "distribution-entry";
        entry.setAttribute("role", "button");
        entry.setAttribute("tabindex", "0");
        entry.setAttribute("aria-expanded", "false");
        entry.title = "İstifadə məqsədini görmək üçün basın";
        const top = document.createElement("div");
        top.className = "distribution-entry-top";
        const item = document.createElement("div");
        item.className = "distribution-item";
        const name = document.createElement("strong");
        name.textContent = row[distributionColumnIndexes.name] || "Adsız mal";
        item.appendChild(name);
        if (row[distributionColumnIndexes.code]) {
            const code = document.createElement("span");
            code.className = "distribution-code";
            code.textContent = row[distributionColumnIndexes.code];
            item.appendChild(code);
        }
        const quantity = document.createElement("span");
        quantity.className = "count-badge";
        quantity.textContent = (row[distributionColumnIndexes.quantity] || "0") + (row[distributionColumnIndexes.unit] ? " " + row[distributionColumnIndexes.unit] : "");
        top.append(item, quantity);

        const details = document.createElement("div");
        details.className = "distribution-details";
        [
            ["Tarix", row[distributionColumnIndexes.date]],
            ["Şöbə", row[distributionColumnIndexes.department]],
            ["Götürən işçi", row[distributionColumnIndexes.recipient]]
        ].filter(([, value]) => value && String(value).trim())
            .forEach(([label, value]) => {
                const detail = document.createElement("span");
                detail.className = "distribution-detail";
                const detailLabel = document.createElement("span");
                detailLabel.className = "distribution-detail-label";
                detailLabel.textContent = label + ":";
                const detailValue = document.createElement("span");
                detailValue.textContent = value;
                detail.append(detailLabel, detailValue);
                details.appendChild(detail);
            });
        const preview = document.createElement("div");
        preview.className = "distribution-purpose-preview";
        preview.hidden = true;
        entry.append(top, details, preview);
        entry.addEventListener("click", event => {
            if (event.target instanceof Element && event.target.closest("a, button")) return;
            void toggleDistributionEntryPreview(row, entry, preview);
        });
        entry.addEventListener("keydown", event => {
            if (event.key !== "Enter" && event.key !== " ") return;
            event.preventDefault();
            void toggleDistributionEntryPreview(row, entry, preview);
        });
        distributionList.appendChild(entry);
    });
}

function appendJournalMessage(message) {
    const item = document.createElement("li");
    item.className = "empty-result";
    item.textContent = message;
    distributionList.appendChild(item);
}

// Səhifənin istənilən yerinə, o cümlədən düymə və yazılara basanda qabarcıq effekti.
const tapEffectLayer = document.createElement("div");
tapEffectLayer.className = "tap-effect-layer";
tapEffectLayer.setAttribute("aria-hidden", "true");
document.body.appendChild(tapEffectLayer);

window.addEventListener("pointerdown", function (event) {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    for (let i = 0; i < 6; i++) {
        const bubble = document.createElement("span");
        const size = 6 + Math.random() * 8;
        bubble.className = "tap-bubble";
        bubble.style.setProperty("--bubble-x", `${event.clientX + (Math.random() - .5) * 38}px`);
        bubble.style.setProperty("--bubble-y", `${event.clientY + (Math.random() - .5) * 18}px`);
        bubble.style.setProperty("--bubble-size", `${size}px`);
        bubble.style.setProperty("--bubble-drift", `${(Math.random() - .5) * 60}px`);
        bubble.style.setProperty("--bubble-duration", `${750 + Math.random() * 450}ms`);
        tapEffectLayer.appendChild(bubble);
        bubble.addEventListener("animationend", () => bubble.remove(), { once: true });
    }
}, { capture: true, passive: true });

const splashScreen = document.getElementById("splash-screen");
if (splashScreen) {
    const progressValue = document.getElementById("opening-progress-value");
    const progressFill = document.getElementById("opening-progress-fill");
    const progressTrack = splashScreen.querySelector(".opening-progress-track");
    if (progressValue && progressFill && progressTrack) {
        const progressDuration = 3900;
        const progressStartedAt = performance.now();
        const updateOpeningProgress = (now) => {
            const fraction = Math.min(1, (now - progressStartedAt) / progressDuration);
            const percentage = Math.round(fraction * 100);
            progressValue.textContent = `${percentage}%`;
            progressFill.style.width = `${percentage}%`;
            progressTrack.setAttribute("aria-valuenow", String(percentage));
            if (fraction < 1 && splashScreen.isConnected) requestAnimationFrame(updateOpeningProgress);
        };
        requestAnimationFrame(updateOpeningProgress);
    }
    splashScreen.addEventListener("animationend", function (event) {
        if (event.animationName === "splashExit") splashScreen.remove();
    });
}

function registerLimanOfflineWorker() {
    if (!("serviceWorker" in navigator)) return;
    const isSecureOrigin = location.protocol === "https:"
        || location.hostname === "localhost"
        || location.hostname === "127.0.0.1";
    if (!isSecureOrigin) return;
    const workerUrl = new URL("firebase-messaging-sw.js", document.baseURI);
    const workerScope = new URL("./", document.baseURI).pathname;
    navigator.serviceWorker.register(workerUrl.href, {
        scope: workerScope,
        updateViaCache: "none"
    }).then(registration => registration.update()).catch(error => console.warn("Offline tətbiq yaddaşı aktiv olmadı:", error));
}

registerLimanOfflineWorker();
areaDateInput.value = localDateInputValue();
loadAreaMeasurements();
initializeFirebaseAccount();
initializeReminders();
setInterval(refreshAreaAgeLabels, 60 * 1000);
updateDashboardDate();
renderMonthlyExpense();
void loadMonthlyExpenses();
setInterval(updateDashboardDate, 60 * 1000);
setInterval(renderMonthlyExpense, 60 * 1000);
document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
        updateDashboardDate();
        if (document.body.classList.contains("home-screen") && currentAuthUser?.uid === LIMAN_ADMIN_UID) {
            void loadDashboardStockValue();
        }
        if (!areaMeasurementView.hidden) {
            enqueueAreaCloudTask(synchronizeAreaMeasurementsOnStart);
        }
    }
});

const notificationButton = document.getElementById("notification-button");
const messageButton = document.getElementById("message-button");
const messagePanel = document.getElementById("message-panel");
const messagePanelClose = document.getElementById("message-panel-close");
const messageDirectoryView = document.getElementById("message-directory-view");
const messageConversationView = document.getElementById("message-conversation-view");
const messageDirectoryStatus = document.getElementById("message-directory-status");
const messageUsersList = document.getElementById("message-users-list");
const messageUserSearch = document.getElementById("message-user-search");
const messageSelectedAvatar = document.getElementById("message-selected-avatar");
const messageSelectedName = document.getElementById("message-selected-name");
const messageThread = document.getElementById("message-thread");
const messageComposeForm = document.getElementById("message-compose-form");
const messageDraftInput = document.getElementById("message-draft-input");
const messageSendButton = document.getElementById("message-send-button");
const messageEmojiToggle = document.getElementById("message-emoji-toggle");
const messageEmojiPicker = document.getElementById("message-emoji-picker");
const messageAttachButton = document.getElementById("message-attach-button");
const messageFileInput = document.getElementById("message-file-input");
const messageFilePreview = document.getElementById("message-file-preview");
const messageFilePreviewName = document.getElementById("message-file-preview-name");
const messageFilePreviewSize = document.getElementById("message-file-preview-size");
const messageFileRemoveButton = document.getElementById("message-file-remove");
const messageComposeStatus = document.getElementById("message-compose-status");
const messageNotificationButton = document.getElementById("message-notification-enable");
const messageBackButton = document.getElementById("message-back-to-users");
const messageUnreadBadge = document.getElementById("message-unread-badge");
const MESSAGE_ATTACHMENT_MAX_BYTES = 15 * 1024 * 1024;
const MESSAGE_ATTACHMENT_TYPES = Object.freeze([
    "image/jpeg", "image/png", "image/gif", "image/webp", "image/heic", "image/heif",
    "application/pdf", "text/plain", "text/csv",
    "application/msword", "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/vnd.ms-excel", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    "application/vnd.ms-powerpoint", "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    "application/zip", "application/x-zip-compressed", "application/vnd.rar", "application/x-rar-compressed", "application/x-7z-compressed"
]);
const MESSAGE_EMOJIS = ["😀", "😃", "😄", "😁", "😆", "🥹", "😂", "🤣", "😊", "😇", "🙂", "😉", "😍", "🥰", "😘", "😋", "😎", "🤗", "🤔", "😴", "😭", "😡", "👍", "👎", "👏", "🙏", "💪", "❤️", "💙", "💚", "🎉", "✅", "🔥", "⭐", "📦", "🚢"];
let messageDirectoryProfiles = [];
let messageDirectoryUnsubscribe = null;
let messageThreadUnsubscribe = null;
let selectedMessageProfile = null;
let messageSendInProgress = false;
let messageInboxUnsubscribe = null;
let messageUnreadByUser = new Map();
let messageUnreadTotal = 0;
let messageInboxGeneration = 0;
let messageComposeReady = false;
let pendingMessageFile = null;
let pendingChatRecipientUid = new URLSearchParams(window.location.search).get("chat") || "";
resetMessageAccountState();

notificationButton?.addEventListener("click", () => showActionToast("Çox yaxında"));

function setMessagePanelOpen(open) {
    messagePanel.hidden = !open;
    messageButton.setAttribute("aria-expanded", String(open));
    if (open) {
        if (currentAuthUser) subscribeToMessageDirectory();
        else if (messageAuthPending || firebaseAuth?.currentUser) setMessageDirectoryNotice("Hesab yoxlanılır…");
        else setMessageDirectoryNotice("Mesajlaşmaq üçün hesabınıza daxil olun.");
    }
}

function setMessageDirectoryNotice(message, isError = false) {
    messageDirectoryStatus.textContent = message;
    messageDirectoryStatus.classList.toggle("is-error", isError);
    messageDirectoryStatus.hidden = false;
}

function updateMessageUnreadBadge() {
    const count = Math.max(0, messageUnreadTotal);
    messageUnreadBadge.hidden = count === 0;
    messageUnreadBadge.textContent = count > 99 ? "99+" : String(count);
    messageButton.setAttribute("aria-label", count ? `Mesaj yaz, ${count} oxunmamış mesaj` : "Mesaj yaz");
}

function resetMessageInboxState() {
    messageInboxGeneration += 1;
    if (messageInboxUnsubscribe) messageInboxUnsubscribe();
    messageInboxUnsubscribe = null;
    messageUnreadByUser = new Map();
    messageUnreadTotal = 0;
    updateMessageUnreadBadge();
}

function isMessageConversationVisible(otherUid) {
    return !messagePanel.hidden
        && !messageConversationView.hidden
        && document.visibilityState === "visible"
        && selectedMessageProfile?.uid === otherUid;
}

async function showIncomingChatNotification(otherUid, chatId, chat) {
    const senderName = messageDirectoryProfiles.find(profile => profile.uid === otherUid)?.displayName || "Yeni mesaj";
    const preview = String(chat.lastMessage || "Yeni mesaj gəldi.").replace(/\s+/g, " ").slice(0, 120);
    const unreadCount = Math.max(1, Number(chat.unreadCounts?.[currentAuthUser?.uid] || 1));
    const body = unreadCount > 1 ? `${unreadCount} yeni mesaj · ${preview}` : preview;
    const appUrl = new URL("./", document.baseURI);
    appUrl.searchParams.set("chat", otherUid);
    const title = `Liman Anbarı · ${senderName}`.slice(0, 100);
    const iconUrl = new URL("images/ikoon-192.png", document.baseURI).href;

    if ("Notification" in window && Notification.permission === "granted") {
        try {
            if ("serviceWorker" in navigator) {
                const registration = await navigator.serviceWorker.ready;
                await registration.showNotification(title, {
                    body,
                    icon: iconUrl,
                    badge: iconUrl,
                    tag: `liman-chat-${chatId}`,
                    renotify: false,
                    data: { url: appUrl.href, chatId }
                });
            } else {
                new Notification(title, { body, icon: iconUrl, tag: `liman-chat-${chatId}` });
            }
            return;
        } catch (error) {
            console.warn("Yeni mesaj bildirişi göstərilmədi", error);
        }
    }

    if (document.visibilityState === "visible") showActionToast(`💬 ${senderName}: ${body}`);
}

function subscribeToMessageInbox() {
    if (!firebaseDb || !currentAuthUser) return;
    if (messageInboxUnsubscribe) messageInboxUnsubscribe();
    const uid = currentAuthUser.uid;
    const generation = ++messageInboxGeneration;
    const chatUnsubscribes = new Map();
    const isCurrentSubscription = () => generation === messageInboxGeneration
        && currentAuthUser?.uid === uid;

    const directoryUnsubscribe = firebaseDb.collection("chatProfiles")
        .where("status", "==", "approved")
        .onSnapshot(snapshot => {
            if (!isCurrentSubscription()) return;
            const profiles = snapshot.docs
                .map(doc => ({ uid: doc.id, ...doc.data() }))
                .filter(profile => profile.uid !== uid && profile.status === "approved");
            const profileUids = new Set(profiles.map(profile => profile.uid));

            for (const [otherUid, unsubscribe] of chatUnsubscribes) {
                if (profileUids.has(otherUid)) continue;
                unsubscribe();
                chatUnsubscribes.delete(otherUid);
                messageUnreadByUser.delete(otherUid);
            }

            messageDirectoryProfiles = profiles.sort((a, b) =>
                String(a.displayName || "").localeCompare(String(b.displayName || ""), "az"));
            for (const profile of profiles) {
                if (chatUnsubscribes.has(profile.uid)) continue;
                let hasInitialSnapshot = false;
                const chatId = messageChatId(uid, profile.uid);
                const chatRef = firebaseDb.collection("chats").doc(chatId);
                const unsubscribe = chatRef.onSnapshot(chatSnapshot => {
                    if (!isCurrentSubscription() || !chatUnsubscribes.has(profile.uid)) return;
                    const chat = chatSnapshot.exists ? chatSnapshot.data() : null;
                    const participants = Array.isArray(chat?.participants) ? chat.participants : [];
                    const isParticipant = participants.includes(uid) && participants.includes(profile.uid);
                    const count = isParticipant
                        ? Math.max(0, Number(chat?.unreadCounts?.[uid] || 0))
                        : 0;
                    const previousCount = messageUnreadByUser.get(profile.uid) || 0;
                    const shouldNotify = hasInitialSnapshot && count > previousCount
                        && chat?.lastMessageSenderId !== uid
                        && !isMessageConversationVisible(profile.uid);
                    hasInitialSnapshot = true;

                    if (count > 0) messageUnreadByUser.set(profile.uid, count);
                    else messageUnreadByUser.delete(profile.uid);
                    messageUnreadTotal = [...messageUnreadByUser.values()]
                        .reduce((total, unread) => total + unread, 0);
                    updateMessageUnreadBadge();
                    if (shouldNotify) void showIncomingChatNotification(profile.uid, chatId, chat);

                    if (!messagePanel.hidden && !messageConversationView.hidden
                        && document.visibilityState === "visible"
                        && selectedMessageProfile?.uid === profile.uid && count > 0) {
                        void markMessageChatRead(chatRef);
                    }
                    if (!messageDirectoryView.hidden) renderMessageDirectory();
                }, error => {
                    if (!isCurrentSubscription() || !chatUnsubscribes.has(profile.uid)) return;
                    console.error(`Söhbət sayğacı oxunmadı (${chatId})`, error);
                    const code = String(error?.code || "unknown");
                    const details = String(error?.message || "").replace(/\s+/g, " ").slice(0, 110);
                    showActionToast(`Sayğac xətası (${code}) · ${profile.displayName || profile.uid}${details ? ` · ${details}` : ""}`);
                });
                chatUnsubscribes.set(profile.uid, unsubscribe);
            }

            messageUnreadTotal = [...messageUnreadByUser.values()]
                .reduce((total, unread) => total + unread, 0);
            updateMessageUnreadBadge();
            if (!messageDirectoryView.hidden) renderMessageDirectory();
        }, error => {
            if (!isCurrentSubscription()) return;
            console.error("Oxunmamış mesajların sayı yüklənmədi", error);
            const code = String(error?.code || "unknown");
            const details = String(error?.message || "").replace(/\s+/g, " ").slice(0, 110);
            showActionToast(`Sayğac xətası (${code})${details ? ` · ${details}` : ""}`);
        });

    messageInboxUnsubscribe = () => {
        directoryUnsubscribe();
        chatUnsubscribes.forEach(unsubscribe => unsubscribe());
        chatUnsubscribes.clear();
    };
}

async function markMessageChatRead(chatRef, force = false) {
    if (!chatRef || !currentAuthUser) return;
    if (messagePanel.hidden || messageConversationView.hidden || document.visibilityState !== "visible") return;
    const uid = currentAuthUser.uid;
    if (!selectedMessageProfile || chatRef.id !== messageChatId(uid, selectedMessageProfile.uid)) return;
    const otherUid = selectedMessageProfile.uid;
    const oldCount = messageUnreadByUser.get(otherUid) || 0;
    if (!force && oldCount <= 0) return;
    if (oldCount > 0) {
        messageUnreadByUser.delete(otherUid);
        messageUnreadTotal = [...messageUnreadByUser.values()].reduce((total, count) => total + count, 0);
        updateMessageUnreadBadge();
        if (!messageDirectoryView.hidden) renderMessageDirectory();
    }
    try {
        await chatRef.update({ [`unreadCounts.${uid}`]: 0 });
    } catch (error) {
        console.warn("Mesaj oxunmuş kimi işarələnmədi", error);
        if (error?.code === "permission-denied") {
            showActionToast("Oxunmamış sayğacı sıfırlanmadı. Firebase Console → Firestore → Rules qaydalarını yeniləyin.");
        } else {
            showActionToast("Mesaj oxunmuş kimi işarələnmədi. İnterneti yoxlayın.");
        }
    }
}

function resumeMessageRealtime() {
    if (!firebaseDb || !currentAuthUser) return;
    subscribeToMessageInbox();
    if (!messagePanel.hidden && !messageConversationView.hidden && selectedMessageProfile) {
        const chatRef = firebaseDb.collection("chats").doc(messageChatId(currentAuthUser.uid, selectedMessageProfile.uid));
        void markMessageChatRead(chatRef, true);
    }
}

function resetMessageAccountState() {
    resetMessageInboxState();
    if (messageDirectoryUnsubscribe) messageDirectoryUnsubscribe();
    if (messageThreadUnsubscribe) messageThreadUnsubscribe();
    messageDirectoryUnsubscribe = null;
    messageThreadUnsubscribe = null;
    messagePanel.classList.remove("has-conversation");
    messageDirectoryProfiles = [];
    selectedMessageProfile = null;
    messageUsersList.replaceChildren();
    messageThread.replaceChildren();
    messageDirectoryView.hidden = false;
    messageConversationView.hidden = true;
    messageUserSearch.value = "";
    messageUserSearch.disabled = true;
    messageDraftInput.disabled = true;
    messageSendButton.disabled = true;
    messageEmojiToggle.disabled = true;
    messageAttachButton.disabled = true;
    messageFileInput.value = "";
    pendingMessageFile = null;
    renderPendingMessageFile();
    messageFileRemoveButton.disabled = true;
    messageEmojiPicker.hidden = true;
    messageComposeStatus.hidden = true;
    messageComposeStatus.textContent = "";
    messageComposeReady = false;
    refreshMessageNotificationButton();
    setMessageDirectoryNotice("Mesajlaşmaq üçün hesabınıza daxil olun.");
}

function messageChatId(firstUid, secondUid) {
    return [String(firstUid), String(secondUid)].sort().join("__");
}

function subscribeToMessageDirectory() {
    if (!firebaseDb || !currentAuthUser) {
        setMessageDirectoryNotice("Mesajlaşmaq üçün hesabınıza daxil olun.");
        return;
    }
    if (messageDirectoryUnsubscribe) return;
    messageUserSearch.disabled = false;
    setMessageDirectoryNotice("İstifadəçilər yüklənir…");
    messageDirectoryUnsubscribe = firebaseDb.collection("chatProfiles")
        .where("status", "==", "approved")
        .onSnapshot(snapshot => {
            messageDirectoryProfiles = snapshot.docs
                .map(doc => ({ uid: doc.id, ...doc.data() }))
                .filter(profile => profile.uid !== currentAuthUser?.uid)
                .sort((a, b) => String(a.displayName || "").localeCompare(String(b.displayName || ""), "az"));
            renderMessageDirectory();
        }, error => {
            console.error("Mesaj istifadəçiləri yüklənmədi", error);
            setMessageDirectoryNotice("İstifadəçiləri yükləmək olmadı. Firestore mesaj qaydalarını yoxlayın.", true);
        });
}

async function syncMessageDirectoryProfile(user, profile) {
    if (!firebaseDb || !user?.uid) return;
    const displayNameCandidate = String(profile.displayName || user.displayName || user.email?.split("@")[0] || "İstifadəçi").trim().slice(0, 80);
    const profileData = {
        displayName: displayNameCandidate.length >= 2 ? displayNameCandidate : "İstifadəçi",
        avatar: profileAvatars[profile.avatar] ? profile.avatar : "box",
        status: "approved",
        updatedAt: firebase.firestore.FieldValue.serverTimestamp()
    };
    try {
        await firebaseDb.collection("chatProfiles").doc(user.uid).set(profileData, { merge: true });
    } catch (error) {
        console.warn("Mesajlar üçün profil yazılmadı. Firestore qaydalarını tətbiq edin.", error);
    }
    if (user.uid !== LIMAN_ADMIN_UID) return;
    try {
        const approvedUsers = await firebaseDb.collection("users").where("status", "==", "approved").get();
        const legacyProfiles = approvedUsers.docs.filter(doc => doc.id !== user.uid);
        for (let offset = 0; offset < legacyProfiles.length; offset += 400) {
            const batch = firebaseDb.batch();
            legacyProfiles.slice(offset, offset + 400).forEach(doc => {
                const data = doc.data();
                const legacyName = String(data.displayName || "İstifadəçi").trim().slice(0, 80);
                batch.set(firebaseDb.collection("chatProfiles").doc(doc.id), {
                    displayName: legacyName.length >= 2 ? legacyName : "İstifadəçi",
                    avatar: profileAvatars[data.avatar] ? data.avatar : "box",
                    status: "approved",
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp()
                }, { merge: true });
            });
            await batch.commit();
        }
    } catch (error) {
        console.warn("Mövcud hesabların mesaj siyahısı yenilənmədi", error);
    }
}
function renderMessageDirectory() {
    const query = messageUserSearch.value.trim().toLocaleLowerCase("az");
    const profiles = messageDirectoryProfiles.filter(profile =>
        String(profile.displayName || "İstifadəçi").toLocaleLowerCase("az").includes(query)
    );
    messageUsersList.replaceChildren();
    messageDirectoryStatus.hidden = profiles.length > 0;
    if (!profiles.length) {
        setMessageDirectoryNotice(query ? "Axtarışa uyğun istifadəçi tapılmadı." : "Hələ başqa təsdiqlənmiş hesab yoxdur.");
        return;
    }
    profiles.forEach(profile => {
        const row = document.createElement("button");
        row.type = "button";
        row.className = "message-user-row";
        row.dataset.messageUser = profile.uid;
        const avatar = document.createElement("span");
        avatar.className = "message-user-avatar";
        avatar.setAttribute("aria-hidden", "true");
        renderProfileAvatar(avatar, profile.avatar);
        const copy = document.createElement("span");
        copy.className = "message-user-copy";
        const name = document.createElement("strong");
        name.textContent = profile.displayName || "İstifadəçi";
        const subtitle = document.createElement("small");
        subtitle.textContent = "Mesaj yazmaq üçün seçin";
        copy.append(name, subtitle);
        const unreadBadge = document.createElement("span");
        unreadBadge.className = "message-user-unread";
        const unread = messageUnreadByUser.get(profile.uid) || 0;
        unreadBadge.textContent = unread > 99 ? "99+" : String(unread);
        unreadBadge.hidden = unread === 0;
        unreadBadge.setAttribute("aria-label", `${unread} oxunmamış mesaj`);
        row.append(avatar, copy, unreadBadge);
        messageUsersList.append(row);
    });
    if (pendingChatRecipientUid) {
        const pendingProfile = profiles.find(profile => profile.uid === pendingChatRecipientUid);
        if (pendingProfile) {
            pendingChatRecipientUid = "";
            history.replaceState(null, "", `${window.location.pathname}${window.location.hash}`);
            void openMessageConversation(pendingProfile);
        }
    }}

function messageConversationErrorText(error) {
    const code = String(error?.code || "").toLowerCase();
    if (code === "permission-denied") {
        return "Firebase icazəsi rədd edildi. Firebase Console → Firestore → Rules bölməsində layihənin firestore.rules faylını yayımlayın.";
    }
    if (code === "unavailable" || code === "network-request-failed") {
        return "İnternet bağlantısı olmadığından söhbət açılmadı. Bağlantını yoxlayıb istifadəçini yenidən seçin.";
    }
    if (code === "unauthenticated") {
        return "Hesaba giriş bitib. Tətbiqə yenidən daxil olun.";
    }
    return "Söhbət açıla bilmədi. İnterneti və Firestore mesaj qaydalarını yoxlayıb istifadəçini yenidən seçin.";
}

function refreshMessageNotificationButton() {
    if (!messageNotificationButton) return;
    const supported = "Notification" in window;
    const permissionGranted = supported && Notification.permission === "granted";
    const enabled = permissionGranted && pushTokenRegistered;
    messageNotificationButton.hidden = permissionGranted;
    messageNotificationButton.disabled = !currentAuthUser || pushTokenSyncing || !supported;
    messageNotificationButton.classList.toggle("is-enabled", enabled);
    messageNotificationButton.textContent = pushTokenSyncing ? "İcazə yoxlanır…" : "Bildirişlərə icazə ver";
    messageNotificationButton.title = enabled
        ? "Bu cihaz mesaj bildirişlərini alır"
        : supported
            ? "Bu cihazda mesaj bildirişlərini aktiv et"
            : "Bu brauzer bildirişləri dəstəkləmir";
    messageNotificationButton.setAttribute("aria-label", messageNotificationButton.title);
}

function setMessageComposerReady(ready) {
    messageComposeReady = Boolean(ready);
    messageDraftInput.disabled = !messageComposeReady || messageSendInProgress;
    messageEmojiToggle.disabled = !messageComposeReady || messageSendInProgress;
    messageAttachButton.disabled = !messageComposeReady || messageSendInProgress;
    messageFileInput.disabled = !messageComposeReady || messageSendInProgress;
    messageFileRemoveButton.disabled = !messageComposeReady || !pendingMessageFile || messageSendInProgress;
    messageSendButton.disabled = !messageComposeReady || (!messageDraftInput.value.trim() && !pendingMessageFile) || messageSendInProgress;
}

function renderPendingMessageFile() {
    if (!messageFilePreview || !messageFilePreviewName || !messageFilePreviewSize) return;
    messageFilePreview.hidden = !pendingMessageFile;
    messageFilePreviewName.textContent = pendingMessageFile?.name || "";
    messageFilePreviewSize.textContent = pendingMessageFile ? `${formatMessageFileSize(pendingMessageFile.size)} · Göndərilməyə hazırdır` : "";
    if (messageFileRemoveButton) messageFileRemoveButton.disabled = !messageComposeReady || !pendingMessageFile || messageSendInProgress;
}

function clearPendingMessageFile() {
    pendingMessageFile = null;
    if (messageFileInput) messageFileInput.value = "";
    renderPendingMessageFile();
    updateMessageComposeButtons();
}

function setMessageComposeStatus(text = "", isError = false) {
    messageComposeStatus.textContent = text;
    messageComposeStatus.classList.toggle("is-error", isError);
    messageComposeStatus.hidden = !text;
}

function messageSendErrorText(error) {
    const code = String(error?.code || "").toLowerCase();
    const detail = String(error?.message || "").toLowerCase();
    if (detail.includes("supabase fayl yaddaşı qoşulmayıb")) {
        return "Fayl yaddaşı hələ qoşulmayıb. Supabase URL və Publishable key-i app-config.js faylına yazın.";
    }
    const status = Number(error?.status || error?.statusCode || 0);
    if (code === "storage/unauthorized" || code === "storage/unauthenticated" || status === 401 || status === 403 || detail.includes("row-level security")) {
        return "Supabase icazəsi yoxdur. Firebase girişi və Supabase Storage qaydalarını yoxlayın.";
    }
    if (status === 404 || detail.includes("bucket not found")) {
        return "Supabase-də liman-chat-files yaddaş qovluğu tapılmadı. Quraşdırma qaydasını tətbiq edin.";
    }
    if (status === 413 || detail.includes("payload too large") || detail.includes("exceeded the maximum")) {
        return "Fayl limiti aşılıb. 15 MB-dan kiçik fayl seçin.";
    }
    if (code === "permission-denied") {
        return "Mesaj icazəsi yoxdur. Firebase Console-da Firestore → Rules qaydalarını yeniləyin.";
    }
    return error?.message || "Mesaj göndərilmədi. İnterneti və Supabase/Firebase qaydalarını yoxlayın.";
}

function formatMessageFileSize(bytes) {
    if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function safeMessageFileName(name) {
    return String(name || "fayl").normalize("NFKC").replace(/[^A-Za-z0-9._-]/g, "_").slice(0, 120) || "fayl";
}

function updateMessageComposeButtons() {
    setMessageComposerReady(messageComposeReady);
}

async function openMessageConversation(profile) {
    if (!currentAuthUser || !profile?.uid || profile.uid === currentAuthUser.uid) return;
    if (selectedMessageProfile?.uid !== profile.uid) {
        clearPendingMessageFile();
        messageDraftInput.value = "";
    }
    selectedMessageProfile = profile;
    messageDirectoryView.hidden = false;
    messagePanel.classList.add("has-conversation");
    messageConversationView.hidden = false;
    messageSelectedName.textContent = profile.displayName || "İstifadəçi";
    renderProfileAvatar(messageSelectedAvatar, profile.avatar);
    messageThread.replaceChildren();
    const loading = document.createElement("div");
    loading.className = "message-panel-status";
    loading.textContent = "Söhbət açılır…";
    messageThread.append(loading);
    setMessageComposerReady(false);
    setMessageComposeStatus("");
    if (messageThreadUnsubscribe) messageThreadUnsubscribe();
    const chatId = messageChatId(currentAuthUser.uid, profile.uid);
    const chatRef = firebaseDb.collection("chats").doc(chatId);
    try {
        const chatSnapshot = await chatRef.get();
        if (!chatSnapshot.exists) {
            const participants = [currentAuthUser.uid, profile.uid].sort();
            await chatRef.set({
                participants,
                unreadCounts: { [participants[0]]: 0, [participants[1]]: 0 },
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                lastMessage: "",
                lastMessageSenderId: ""
            });
        }
        if (selectedMessageProfile?.uid !== profile.uid) return;
        setMessageComposerReady(true);
        void markMessageChatRead(chatRef, true);
        messageThreadUnsubscribe = chatRef.collection("messages").orderBy("createdAt", "asc").limit(100)
            .onSnapshot(snapshot => {
                const messages = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
                renderMessageThread(messages);
                const latest = messages[messages.length - 1];
                if (latest?.senderId !== currentAuthUser?.uid) void markMessageChatRead(chatRef);
            }, error => {
                console.error("Mesajlar yüklənmədi", error);
                setMessageComposerReady(false);
                messageThread.replaceChildren();
                const errorNotice = document.createElement("div");
                errorNotice.className = "message-panel-status is-error";
                errorNotice.textContent = messageConversationErrorText(error);
                messageThread.append(errorNotice);
            });
    } catch (error) {
        console.error("Söhbət açıla bilmədi", error);
        setMessageComposerReady(false);
        messageThread.replaceChildren();
        const errorNotice = document.createElement("div");
        errorNotice.className = "message-panel-status is-error";
        errorNotice.textContent = messageConversationErrorText(error);
        messageThread.append(errorNotice);
    }
}

function renderMessageAttachment(bubble, attachment, chatId) {
    if (!attachment?.storagePath) return;
    if (!attachment.storagePath.startsWith(`chats/${chatId}/`)) return;
    const link = document.createElement("a");
    link.className = "message-attachment";
    link.href = "#";
    link.textContent = `📎 ${attachment.fileName || "Faylı yüklə"} · ${formatMessageFileSize(Number(attachment.size) || 0)}`;
    link.setAttribute("aria-label", `Faylı yüklə: ${attachment.fileName || "əlavə"}`);
    bubble.append(link);
    link.addEventListener("click", async event => {
        event.preventDefault();
        if (!supabaseClient || link.dataset.loading === "true") {
            if (!supabaseClient) showActionToast("Fayl yaddaşı hələ qoşulmayıb.");
            return;
        }
        link.dataset.loading = "true";
        link.setAttribute("aria-busy", "true");
        const originalText = link.textContent;
        link.textContent = "Fayl yüklənir…";
        link.classList.remove("is-error");
        try {
            const { data, error } = await supabaseClient.storage
                .from(SUPABASE_CHAT_BUCKET)
                .download(attachment.storagePath);
            if (error) throw error;
            const objectUrl = URL.createObjectURL(data);
            const downloadLink = document.createElement("a");
            downloadLink.href = objectUrl;
            downloadLink.download = String(attachment.fileName || "fayl").replace(/[\\/:*?\"<>|]/g, "_").slice(0, 160);
            document.body.append(downloadLink);
            downloadLink.click();
            downloadLink.remove();
            window.setTimeout(() => URL.revokeObjectURL(objectUrl), 60000);
            link.textContent = originalText;
        } catch (error) {
            console.warn("Söhbət faylı açıla bilmədi", error);
            link.classList.add("is-error");
            link.textContent = `Fayl açıla bilmədi: ${attachment.fileName || "əlavə"}`;
            showActionToast("Fayl endirilmədi. Supabase icazəsini və faylın silinmədiyini yoxlayın.");
        } finally {
            delete link.dataset.loading;
            link.removeAttribute("aria-busy");
        }
    });
}

function renderMessageThread(messages) {
    messageThread.replaceChildren();
    if (!messages.length) {
        const empty = document.createElement("div");
        empty.className = "message-thread-empty";
        empty.textContent = "Bu söhbətdə hələ mesaj yoxdur. İlk mesajı siz yazın.";
        messageThread.append(empty);
    }
    const chatId = selectedMessageProfile ? messageChatId(currentAuthUser.uid, selectedMessageProfile.uid) : "";
    messages.forEach(message => {
        const isMine = message.senderId === currentAuthUser?.uid;
        const bubble = document.createElement("div");
        bubble.className = `message-bubble${isMine ? " is-mine" : ""}`;
        if (message.text) {
            const body = document.createElement("p");
            body.textContent = message.text;
            bubble.append(body);
        }
        if (message.attachment) renderMessageAttachment(bubble, message.attachment, chatId);
        const time = document.createElement("time");
        const date = message.createdAt?.toDate ? message.createdAt.toDate() : null;
        time.textContent = date ? date.toLocaleTimeString("az-AZ", { hour: "2-digit", minute: "2-digit" }) : "İndi";
        bubble.append(time);
        messageThread.append(bubble);
    });
    messageThread.scrollTop = messageThread.scrollHeight;
}

function buildMessageEmojiPicker() {
    messageEmojiPicker.replaceChildren();
    MESSAGE_EMOJIS.forEach(emoji => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "message-emoji-choice";
        button.textContent = emoji;
        button.setAttribute("aria-label", `Emoji ${emoji}`);
        button.addEventListener("click", () => {
            if (!messageComposeReady || messageSendInProgress) return;
            const start = messageDraftInput.selectionStart ?? messageDraftInput.value.length;
            const end = messageDraftInput.selectionEnd ?? start;
            messageDraftInput.setRangeText(emoji, start, end, "end");
            messageDraftInput.dispatchEvent(new Event("input", { bubbles: true }));
            messageDraftInput.focus();
            messageEmojiPicker.hidden = true;
        });
        messageEmojiPicker.append(button);
    });
}

async function sendChatMessage(text, file = null) {
    const cleanText = String(text || "").trim();
    const recipient = selectedMessageProfile;
    if ((!cleanText && !file) || !recipient || !currentAuthUser || !firebaseDb || messageSendInProgress) return;
    if (file && file.size > MESSAGE_ATTACHMENT_MAX_BYTES) {
        setMessageComposeStatus("Fayl 15 MB-dan böyükdür. Daha kiçik fayl seçin.", true);
        messageFileInput.value = "";
        return;
    }
    if (file && !MESSAGE_ATTACHMENT_TYPES.includes(file.type)) {
        setMessageComposeStatus("Bu fayl formatı dəstəklənmir. Şəkil, PDF, Office sənədi, TXT və ya ZIP seçin.", true);
        messageFileInput.value = "";
        return;
    }

    messageSendInProgress = true;
    updateMessageComposeButtons();
    setMessageComposeStatus(file ? "Fayl yükləməyə hazırlanır…" : "");
    const chatId = messageChatId(currentAuthUser.uid, recipient.uid);
    const chatRef = firebaseDb.collection("chats").doc(chatId);
    const messageRef = chatRef.collection("messages").doc();
    let attachment = null;
    let uploadedPath = "";
    try {
        if (file) {
            if (!supabaseClient) throw new Error("Supabase fayl yaddaşı qoşulmayıb. app-config.js faylında Supabase URL və Publishable key lazımdır.");
            const safeName = safeMessageFileName(file.name);
            const storagePath = `chats/${chatId}/${currentAuthUser.uid}_${messageRef.id}_${safeName}`;
            setMessageComposeStatus("Fayl Supabase-ə yüklənir…");
            const { error } = await supabaseClient.storage
                .from(SUPABASE_CHAT_BUCKET)
                .upload(storagePath, file, { contentType: file.type, upsert: false });
            if (error) throw error;
            uploadedPath = storagePath;
            attachment = {
                fileName: String(file.name || "fayl").slice(0, 160),
                contentType: file.type,
                size: file.size,
                storagePath
            };
        }

        await firebaseDb.runTransaction(async transaction => {
            const chatSnapshot = await transaction.get(chatRef);
            if (!chatSnapshot.exists) throw new Error("Söhbət tapılmadı. İstifadəçini yenidən seçin.");
            const chat = chatSnapshot.data();
            const participants = chat.participants || [];
            if (!participants.includes(currentAuthUser.uid) || !participants.includes(recipient.uid)) {
                throw new Error("Bu söhbətə giriş icazəsi yoxdur.");
            }
            const unreadCounts = { ...(chat.unreadCounts || {}) };
            unreadCounts[recipient.uid] = Number(unreadCounts[recipient.uid] || 0) + 1;
            const serverTime = firebase.firestore.FieldValue.serverTimestamp();
            const messageData = {
                senderId: currentAuthUser.uid,
                recipientId: recipient.uid,
                text: cleanText.slice(0, 1000),
                createdAt: serverTime
            };
            if (attachment) messageData.attachment = attachment;
            transaction.set(messageRef, messageData);
            const lastMessage = cleanText || (attachment ? `📎 ${attachment.fileName}` : "");
            transaction.update(chatRef, {
                lastMessage: lastMessage.slice(0, 1000),
                lastMessageSenderId: currentAuthUser.uid,
                unreadCounts,
                updatedAt: serverTime
            });
        });
        try {
            const pushResult = await sendSupabaseChatPushNotification(chatId, messageRef.id);
            if (pushResult?.reason === "no_registered_device") {
                showActionToast("Mesaj göndərildi, amma alıcının cihazında bildiriş icazəsi qoşulmayıb.");
            } else if (pushResult?.failed > 0 && pushResult?.sent === 0) {
                showActionToast("Mesaj göndərildi, amma push bildirişi göndərilmədi. Supabase Function Logs bölməsini yoxlayın.");
            }
        } catch (pushError) {
            console.warn("Supabase mesaj bildirişi göndərmədi; mesaj Firestore-da saxlanıb.", pushError);
            showActionToast(`Mesaj göndərildi, amma bildiriş alınmadı: ${String(pushError?.message || "server xətası").slice(0, 120)}`);
        }
        messageDraftInput.value = "";
        if (file && pendingMessageFile === file) pendingMessageFile = null;
        renderPendingMessageFile();
        setMessageComposeStatus("");
        messageDraftInput.focus();
    } catch (error) {
        console.error("Mesaj göndərilmədi", error);
        if (uploadedPath && supabaseClient) {
            try {
                const { error: deleteError } = await supabaseClient.storage
                    .from(SUPABASE_CHAT_BUCKET)
                    .remove([uploadedPath]);
                if (deleteError) console.warn("Yarımçıq qalan fayl silinmədi", deleteError);
            } catch (deleteError) {
                console.warn("Yarımçıq qalan fayl silinmədi", deleteError);
            }
        }
        const message = messageSendErrorText(error);
        setMessageComposeStatus(message, true);
        showActionToast(message);
    } finally {
        messageFileInput.value = "";
        messageSendInProgress = false;
        updateMessageComposeButtons();
    }
}

async function sendSupabaseChatPushNotification(chatId, messageId) {
    const config = window.APP_CONFIG?.supabaseStorage;
    if (!currentAuthUser || !config?.url || !config?.publishableKey) {
        throw new Error("Supabase push ayarları tapılmadı.");
    }
    const firebaseToken = await currentAuthUser.getIdToken();
    const response = await fetch(`${config.url.replace(/\/$/, "")}/functions/v1/send-chat-push`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            apikey: config.publishableKey,
            Authorization: `Bearer ${firebaseToken}`
        },
        body: JSON.stringify({ chatId, messageId })
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(result.error || `Supabase bildiriş xətası (${response.status}).`);
    }
    return result;
}

buildMessageEmojiPicker();
messageButton?.addEventListener("click", () => setMessagePanelOpen(messagePanel.hidden));
messagePanelClose?.addEventListener("click", () => setMessagePanelOpen(false));
window.addEventListener("focus", refreshMessageNotificationButton);
window.addEventListener("online", resumeMessageRealtime);
document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
        refreshMessageNotificationButton();
        resumeMessageRealtime();
    }
});
if (navigator.permissions?.query) {
    navigator.permissions.query({ name: "notifications" })
        .then(permissionStatus => permissionStatus.addEventListener("change", refreshMessageNotificationButton))
        .catch(() => {});
}
refreshMessageNotificationButton();
messageNotificationButton?.addEventListener("click", async () => {
    if (!currentAuthUser) {
        openAccountPage("login");
        return;
    }
    if (Notification.permission === "denied") {
        showActionToast("Bildiriş icazəsini brauzerin sayt ayarlarından açın.");
        return;
    }
    try {
        await syncPushToken(true);
        refreshMessageNotificationButton();
        showActionToast("Bu cihaz mesaj bildirişləri üçün qoşuldu.");
    } catch (error) {
        refreshMessageNotificationButton();
        showActionToast(error.message || "Mesaj bildirişini qoşmaq olmadı.");
    }
});
messageBackButton?.addEventListener("click", () => {
    if (messageThreadUnsubscribe) messageThreadUnsubscribe();
    messageThreadUnsubscribe = null;
    selectedMessageProfile = null;
    clearPendingMessageFile();
    messageDraftInput.value = "";
    messageConversationView.hidden = true;
    messagePanel.classList.remove("has-conversation");
    messageDirectoryView.hidden = false;
    setMessageComposerReady(false);
    setMessageComposeStatus("");
    renderMessageDirectory();
});
messageUsersList?.addEventListener("click", event => {
    const row = event.target.closest("[data-message-user]");
    if (!row) return;
    const profile = messageDirectoryProfiles.find(item => item.uid === row.dataset.messageUser);
    if (profile) void openMessageConversation(profile);
});
messageUserSearch?.addEventListener("input", renderMessageDirectory);
messageDraftInput?.addEventListener("input", updateMessageComposeButtons);
messageEmojiToggle?.addEventListener("click", () => {
    messageEmojiPicker.hidden = !messageEmojiPicker.hidden;
});
messageAttachButton?.addEventListener("click", () => messageFileInput.click());
messageFileInput?.addEventListener("change", () => {
    const file = messageFileInput.files?.[0];
    messageFileInput.value = "";
    if (!file) return;
    pendingMessageFile = null;
    renderPendingMessageFile();
    if (file.size > MESSAGE_ATTACHMENT_MAX_BYTES) {
        setMessageComposeStatus("Fayl 15 MB-dan böyükdür. Daha kiçik fayl seçin.", true);
        updateMessageComposeButtons();
        return;
    }
    if (!MESSAGE_ATTACHMENT_TYPES.includes(file.type)) {
        setMessageComposeStatus("Bu fayl formatı dəstəklənmir. Şəkil, PDF, Office sənədi, TXT və ya ZIP seçin.", true);
        updateMessageComposeButtons();
        return;
    }
    pendingMessageFile = file;
    renderPendingMessageFile();
    setMessageComposeStatus("Fayl əlavə olundu. İstəsəniz mesaj yazıb Göndər basın.");
    updateMessageComposeButtons();
    messageDraftInput.focus();
});
messageFileRemoveButton?.addEventListener("click", () => {
    if (messageSendInProgress) return;
    clearPendingMessageFile();
    setMessageComposeStatus("");
});
messageComposeForm?.addEventListener("submit", event => {
    event.preventDefault();
    void sendChatMessage(messageDraftInput.value, pendingMessageFile);
});
document.addEventListener("click", event => {
    if (messageComposeForm && !messageComposeForm.contains(event.target)) messageEmojiPicker.hidden = true;
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !messageEmojiPicker.hidden) {
        messageEmojiPicker.hidden = true;
        return;
    }
    if (event.key === "Escape" && messagePanel && !messagePanel.hidden) setMessagePanelOpen(false);
});


