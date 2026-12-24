const SPREADSHEET_ID = "1LDc79H0tk0u5yblJAujz3NOJfdCvM2iLaQsbEv6ojPU";
const SHEET_NAME = "Məray Su";
const FIREBASE_PROJECT_ID = "limananbari";
const LIMAN_ADMIN_UID = "WvDIKF4R5SNNEGBpMy6oZdcA1Ub2";
const COLUMN_COUNT = 9;
const VISIBLE_COLUMN_COUNT = 5;
const ISSUE_STOCK_SHEET_NAME = "Anbar Qalığı";
const ISSUE_JOURNAL_SHEET_NAME = "Paylanma Jurnalı";
const ISSUE_ID_HEADER = "Əməliyyat ID";
const BARCODE_PRODUCTS_SHEET_NAME = "Ştrix-kod Məhsulları";
const BARCODE_MOVEMENTS_SHEET_NAME = "Ştrix-kod Hərəkətləri";
const BARCODE_PRODUCT_BASE_HEADERS = ["Ştrix-kod", "Malın adı", "Ölçü vahidi", "Yaradılma tarixi"];
const BARCODE_PRODUCT_SUMMARY_HEADERS = ["Başlanğıc qalıq", "Sonradan daxil olub", "Təhvil verilib", "Hazırda anbarda"];
const BARCODE_PRODUCT_HEADERS = BARCODE_PRODUCT_BASE_HEADERS.concat(BARCODE_PRODUCT_SUMMARY_HEADERS);
const BARCODE_MOVEMENT_HEADERS = ["Tarix", "Ştrix-kod", "Malın adı", "Hərəkət növü", "Şirkət", "Miqdar", "Vahid qiymət", "Məbləğ", "Şöbə", "Təhvil alan", "İstifadə yeri", "Əməliyyat ID"];

// Apps Script-də bir dəfə Run edib cədvəl və xarici sorğu icazələrini təsdiqləyin.
function authorizeMarayWater() {
  const sheet = getMarayWaterSheet_();
  sheet.getLastRow();
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  getIssueStockLayout_(spreadsheet);
  formatIssueJournalRows_(getIssueJournalLayout_(spreadsheet));
  getBarcodeProductSheet_(spreadsheet);
  getBarcodeMovementSheet_(spreadsheet);
  refreshBarcodeProductSummary_(spreadsheet);
  UrlFetchApp.fetch("https://firestore.googleapis.com", { muteHttpExceptions: true });
}

function doGet(e) {
  const parameters = e && e.parameter ? e.parameter : {};
  const callback = parameters.callback || "";
  try {
    const uid = requireApprovedUser_(parameters.idToken || "");
    if (parameters.mode === "inventory") {
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const response = { ok: true, records: readIssueStock_(spreadsheet) };
      if (uid === LIMAN_ADMIN_UID) {
        try {
          response.stockValue = calculateCurrentStockValue_(spreadsheet, response.records);
        } catch (error) {
          response.stockValue = { complete: false, totalValue: null, message: safeErrorMessage_(error), items: [] };
        }
      }
      return output_(response, callback);
    }
    if (parameters.mode === "stock-value") {
      requireIssueAdministrator_(uid);
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const records = readIssueStock_(spreadsheet);
      return output_({ ok: true, stockValue: calculateCurrentStockValue_(spreadsheet, records) }, callback);
    }
    if (parameters.mode === "status") {
      requireIssueAdministrator_(uid);
      const requestId = validateIssueRequestId_(parameters.requestId);
      const cached = CacheService.getScriptCache().get("liman-issue:" + requestId);
      return output_(cached ? JSON.parse(cached) : { ok: true, processed: false }, callback);
    }
    if (parameters.mode === "barcode-status") {
      requireIssueAdministrator_(uid);
      const requestId = validateBarcodeRequestId_(parameters.requestId);
      const cached = CacheService.getScriptCache().get("liman-barcode:" + requestId);
      return output_(cached ? JSON.parse(cached) : { ok: true, processed: false }, callback);
    }
    if (parameters.mode === "barcode-view-stock") {
      const movements = readBarcodeViewMovements_(SpreadsheetApp.openById(SPREADSHEET_ID));
      return output_({ ok: true, source: "barcode-movements", records: calculateBarcodeViewStock_(movements) }, callback);
    }
    if (parameters.mode === "barcode-view-journal") {
      const movements = readBarcodeViewMovements_(SpreadsheetApp.openById(SPREADSHEET_ID));
      return output_({ ok: true, source: "barcode-movements", records: movements.filter(function (item) { return item.kind === "issue"; }) }, callback);
    }
    if (parameters.mode === "barcode-inventory") {
      return output_({ ok: true, records: getBarcodeInventory_(SpreadsheetApp.openById(SPREADSHEET_ID)) }, callback);
    }
    if (parameters.mode === "barcode-purchases") {
      return output_({ ok: true, barcodePurchases: readBarcodePurchases_(SpreadsheetApp.openById(SPREADSHEET_ID)) }, callback);
    }
    if (parameters.mode === "barcode-issues") {
      const month = String(parameters.month || "").trim();
      if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Hesabat ayı düzgün deyil.");
      return output_({ ok: true, barcodeIssues: readBarcodeIssues_(SpreadsheetApp.openById(SPREADSHEET_ID), month) }, callback);
    }
    if (parameters.mode === "barcode-lookup") {
      const barcode = validateBarcodeValue_(parameters.barcode);
      const records = getBarcodeInventory_(SpreadsheetApp.openById(SPREADSHEET_ID));
      const product = records.find(function (item) { return item.barcode === barcode; }) || null;
      return output_({ ok: true, product: product }, callback);
    }
    return output_({ ok: true, records: readMarayWaterRecords_() }, callback);
  } catch (error) {
    return output_({ ok: false, error: safeErrorMessage_(error) }, callback);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  let issueRequestId = "";
  let barcodeRequest = false;
  try {
    const data = JSON.parse(e && e.postData ? e.postData.contents || "{}" : "{}");
    const uid = requireApprovedUser_(data.idToken || "");
    if (data.action === "issue") {
      issueRequestId = validateIssueRequestId_(data.record && data.record.id);
      requireIssueAdministrator_(uid);
      lock.waitLock(15000);
      const previous = CacheService.getScriptCache().get("liman-issue:" + issueRequestId);
      if (previous) return output_(JSON.parse(previous));
      const result = issueStockAndAppendJournal_(SpreadsheetApp.openById(SPREADSHEET_ID), validateIssueRecord_(data.record));
      CacheService.getScriptCache().put("liman-issue:" + issueRequestId, JSON.stringify(result), 21600);
      return output_(result);
    }
    if (["barcode-register", "barcode-receive", "barcode-issue", "barcode-issue-batch"].indexOf(data.action) >= 0) {
      barcodeRequest = true;
      requireIssueAdministrator_(uid);
      issueRequestId = validateBarcodeRequestId_(data.record && data.record.id);
      lock.waitLock(15000);
      const cached = CacheService.getScriptCache().get("liman-barcode:" + issueRequestId);
      if (cached) return output_(JSON.parse(cached));
      const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
      const priorRow = findBarcodeMovementById_(spreadsheet, issueRequestId);
      if (priorRow) {
        const prior = { ok: true, processed: true, requestId: issueRequestId };
        CacheService.getScriptCache().put("liman-barcode:" + issueRequestId, JSON.stringify(prior), 21600);
        return output_(prior);
      }
      let result;
      if (data.action === "barcode-register") result = registerBarcodeProduct_(spreadsheet, data.record);
      else if (data.action === "barcode-receive") result = receiveBarcodeStock_(spreadsheet, data.record);
      else if (data.action === "barcode-issue") result = issueBarcodeStock_(spreadsheet, data.record);
      else result = issueBarcodeStockBatch_(spreadsheet, data.record);
      CacheService.getScriptCache().put("liman-barcode:" + issueRequestId, JSON.stringify(result), 21600);
      return output_(result);
    }
    if (data.action !== "save" && data.action !== "delete") throw new Error("Sorğu növü tanınmadı.");
    lock.waitLock(15000);

    const sheet = getMarayWaterSheet_();
    if (data.action === "delete") {
      const id = String(data.record && data.record.id || "").trim();
      if (!/^[A-Za-z0-9._-]{5,80}$/.test(id)) throw new Error("Silinəcək qaimə nömrəsi düzgün deyil.");
      deleteInvoiceRows_(sheet, id);
      return output_({ ok: true, id: id, deleted: true });
    }

    const record = validateRecord_(data.record);
    // Təkrar göndərilən qaimə iki dəfə görünməsin: əvvəl köhnə bloku silib sonra yenisini yazırıq.
    deleteInvoiceRows_(sheet, record.id);
    appendInvoiceBlock_(sheet, record, uid);
    return output_({ ok: true, id: record.id });
  } catch (error) {
    const result = { ok: false, processed: false, error: safeErrorMessage_(error) };
    if (issueRequestId) {
      const cacheSeconds = barcodeRequest && issueRequestId.indexOf("bc-batch-") === 0 ? 45 : 21600;
      try { CacheService.getScriptCache().put((barcodeRequest ? "liman-barcode:" : "liman-issue:") + issueRequestId, JSON.stringify(result), cacheSeconds); } catch (_) {}
    }
    return output_(result);
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function requireApprovedUser_(idToken) {
  const token = String(idToken || "").trim();
  const tokenParts = token.split(".");
  if (tokenParts.length !== 3) throw new Error("Tətbiq hesabınıza yenidən daxil olun.");

  let claims;
  try {
    const bytes = Utilities.base64DecodeWebSafe(tokenParts[1]);
    claims = JSON.parse(Utilities.newBlob(bytes).getDataAsString());
  } catch (_) {
    throw new Error("Giriş sessiyası yoxlanmadı. Tətbiqə yenidən daxil olun.");
  }

  const uid = String(claims.user_id || claims.sub || "");
  const expiresAt = Number(claims.exp);
  const now = Math.floor(Date.now() / 1000);
  if (claims.aud !== FIREBASE_PROJECT_ID
      || claims.iss !== "https://securetoken.google.com/" + FIREBASE_PROJECT_ID
      || !uid || !Number.isFinite(expiresAt) || expiresAt <= now) {
    throw new Error("Giriş sessiyası bitib və ya bu tətbiqə aid deyil.");
  }

  // Firestore bu sorğuda tokenin imzasını yoxlayır; yalnız hesab sahibinin profilini oxumağa icazə verilir.
  const profileUrl = "https://firestore.googleapis.com/v1/projects/" + FIREBASE_PROJECT_ID
    + "/databases/(default)/documents/users/" + encodeURIComponent(uid);
  const response = UrlFetchApp.fetch(profileUrl, {
    method: "get",
    headers: { Authorization: "Bearer " + token },
    muteHttpExceptions: true
  });
  if (response.getResponseCode() !== 200) {
    throw new Error("Hesabın təsdiq statusu yoxlanmadı. Tətbiqə yenidən daxil olun.");
  }
  const profile = JSON.parse(response.getContentText());
  const status = profile.fields && profile.fields.status ? profile.fields.status.stringValue : "";
  if (uid !== LIMAN_ADMIN_UID && status !== "approved") {
    throw new Error("Bu bölmə yalnız təsdiqlənmiş hesablar üçündür.");
  }
  return uid;
}

function getMarayWaterSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() > 0) {
    const rows = sheet.getRange(1, 1, sheet.getLastRow(), COLUMN_COUNT).getValues();
    const hasInvoiceMarkers = rows.some(function (row) { return String(row[5] || "") && Number(row[8]) === -1; });
    if (!hasInvoiceMarkers) migrateLegacySheetToInvoices_(sheet, rows);
  }
  styleInvoiceSheet_(sheet);
  return sheet;
}

function migrateLegacySheetToInvoices_(sheet, rows) {
  let headerIndex = -1;
  const headerMatches = ["tarix", "tehvil yeri", "butulka sayi", "qebul eden sexs", "qeyd"];
  for (let i = 0; i < Math.min(rows.length, 30); i++) {
    const candidate = rows[i].slice(0, VISIBLE_COLUMN_COUNT).map(normalizeHeader_);
    if (headerMatches.every(function (header, index) { return candidate[index] === header; })) {
      headerIndex = i;
      break;
    }
  }
  if (headerIndex < 0) {
    throw new Error("“Məray Su” vərəqində köhnə cədvəl başlıqları tapılmadı. Məlumatı qorumaq üçün vərəqi avtomatik dəyişmədim.");
  }

  const timeZone = sheet.getParent().getSpreadsheetTimeZone();
  const grouped = new Map();
  rows.slice(headerIndex + 1).forEach(function (row) {
    const id = String(row[5] || "").trim();
    const destination = String(row[1] || "").trim();
    const bottles = Number(row[2]);
    if (!id || !destination || !Number.isFinite(bottles) || bottles < 1) return;
    if (!grouped.has(id)) {
      grouped.set(id, {
        id: id,
        date: row[0] instanceof Date ? Utilities.formatDate(row[0], timeZone, "yyyy-MM-dd") : String(row[0] || ""),
        recipient: String(row[3] || ""),
        note: String(row[4] || ""),
        allocations: []
      });
    }
    grouped.get(id).allocations.push({
      index: Number(row[8]) || grouped.get(id).allocations.length + 1,
      destination: destination,
      bottles: Math.floor(bottles)
    });
  });

  const records = Array.from(grouped.values()).map(function (record) {
    record.allocations.sort(function (a, b) { return a.index - b.index; });
    record.allocations = record.allocations.map(function (item) { return { destination: item.destination, bottles: item.bottles }; });
    return record;
  });
  rows.slice(headerIndex + 1).forEach(function (row) {
    const visibleDataExists = row.slice(0, VISIBLE_COLUMN_COUNT).some(function (value) { return String(value || "").trim() !== ""; });
    if (visibleDataExists && !String(row[5] || "").trim()) {
      throw new Error("Köhnə “Məray Su” vərəqində Qaimə ID-si olmayan məlumat var. Məlumatı qorumaq üçün avtomatik çevirməni dayandırdım.");
    }
  });
  sheet.clear();
  sheet.getRange(1, 1, sheet.getMaxRows(), sheet.getMaxColumns()).breakApart();
  styleInvoiceSheet_(sheet);
  records.forEach(function (record) { appendInvoiceBlock_(sheet, record, "köhnə qeyd"); });
}

function styleInvoiceSheet_(sheet) {
  sheet.setColumnWidth(1, 112);
  sheet.setColumnWidth(2, 185);
  sheet.setColumnWidth(3, 118);
  sheet.setColumnWidth(4, 190);
  sheet.setColumnWidth(5, 260);
  sheet.setColumnWidth(6, 145);
  sheet.setColumnWidth(7, 165);
  sheet.setColumnWidth(8, 175);
  sheet.setColumnWidth(9, 95);
  sheet.hideColumns(6, 4);
  if (sheet.getFilter()) sheet.getFilter().remove();
  sheet.setFrozenRows(0);
  sheet.setHiddenGridlines(true);
}

function appendInvoiceBlock_(sheet, record, uid) {
  const lastUsedRow = sheet.getLastRow();
  const firstRow = lastUsedRow ? lastUsedRow + 2 : 1;
  const titleRow = firstRow;
  const headerRow = firstRow + 1;
  const firstAllocationRow = firstRow + 2;
  const totalRow = firstAllocationRow + record.allocations.length;
  const spacerRow = totalRow + 1;
  const totalBottles = record.allocations.reduce(function (sum, item) { return sum + item.bottles; }, 0);

  sheet.getRange(titleRow, 1, 1, VISIBLE_COLUMN_COUNT).merge();
  sheet.getRange(titleRow, 1).setValue("MƏRAY SU  ·  TƏHVİL QAİMƏSİ  ·  " + displayDate_(record.date, sheet));
  sheet.getRange(titleRow, 6, 1, 4).setValues([[record.id, new Date(), uid, -1]]);
  sheet.setRowHeight(titleRow, 42);
  sheet.getRange(titleRow, 1, 1, VISIBLE_COLUMN_COUNT)
    .setBackground("#123c31").setFontColor("#eafff1").setFontSize(14).setFontWeight("bold")
    .setHorizontalAlignment("left").setVerticalAlignment("middle").setWrap(true)
    .setBorder(true, true, false, true, false, false, "#24704f", SpreadsheetApp.BorderStyle.SOLID_MEDIUM);

  sheet.getRange(headerRow, 1, 1, COLUMN_COUNT).setValues([[
    "Tarix", "Təhvil yeri", "Butulka sayı", "Qəbul edən şəxs", "Qeyd", record.id, new Date(), uid, -2
  ]]);
  sheet.setRowHeight(headerRow, 34);
  sheet.getRange(headerRow, 1, 1, VISIBLE_COLUMN_COUNT)
    .setBackground("#24704f").setFontColor("#ffffff").setFontSize(10).setFontWeight("bold")
    .setHorizontalAlignment("center").setVerticalAlignment("middle").setWrap(true)
    .setBorder(true, true, true, true, true, true, "#174d38", SpreadsheetApp.BorderStyle.SOLID_MEDIUM);

  const allocationRows = record.allocations.map(function (allocation, index) {
    return [dateValue_(record.date), safeText_(allocation.destination, 100), allocation.bottles,
      safeText_(record.recipient, 100), safeText_(record.note, 300), record.id, new Date(), uid, index + 1];
  });
  sheet.getRange(firstAllocationRow, 1, allocationRows.length, COLUMN_COUNT).setValues(allocationRows);
  for (let i = 0; i < allocationRows.length; i++) styleInvoiceAllocationRow_(sheet, firstAllocationRow + i, i);

  sheet.getRange(totalRow, 1, 1, 2).merge();
  sheet.getRange(totalRow, 1).setValue("CƏMİ BUTULKA");
  sheet.getRange(totalRow, 3).setValue(totalBottles);
  sheet.getRange(totalRow, 4, 1, 2).merge();
  sheet.getRange(totalRow, 4).setValue(record.allocations.length + " təhvil yeri");
  sheet.getRange(totalRow, 6, 1, 4).setValues([[record.id, new Date(), uid, -3]]);
  sheet.setRowHeight(totalRow, 36);
  sheet.getRange(totalRow, 1, 1, VISIBLE_COLUMN_COUNT)
    .setBackground("#dff2e8").setFontColor("#174d38").setFontSize(11).setFontWeight("bold")
    .setVerticalAlignment("middle").setBorder(true, true, true, true, false, false, "#6eaa87", SpreadsheetApp.BorderStyle.SOLID_MEDIUM);
  sheet.getRange(totalRow, 3).setHorizontalAlignment("center").setNumberFormat("0");
  sheet.setRowHeight(spacerRow, 14);
}

function styleInvoiceAllocationRow_(sheet, rowNumber, index) {
  sheet.setRowHeight(rowNumber, 34);
  sheet.getRange(rowNumber, 1, 1, VISIBLE_COLUMN_COUNT)
    .setBackground(index % 2 === 0 ? "#eef7f1" : "#ffffff")
    .setFontColor("#17231c").setFontSize(10).setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#a8c4b2", SpreadsheetApp.BorderStyle.SOLID);
  sheet.getRange(rowNumber, 1).setNumberFormat("dd.mm.yyyy").setHorizontalAlignment("center");
  sheet.getRange(rowNumber, 2).setWrap(true);
  sheet.getRange(rowNumber, 3).setNumberFormat("0").setHorizontalAlignment("center").setFontWeight("bold");
  sheet.getRange(rowNumber, 4, 1, 2).setWrap(true);
  sheet.getRange(rowNumber, 7).setNumberFormat("dd.mm.yyyy hh:mm");
}

function readMarayWaterRecords_() {
  const sheet = getMarayWaterSheet_();
  const lastRow = sheet.getLastRow();
  if (!lastRow) return [];
  const rows = sheet.getRange(1, 1, lastRow, COLUMN_COUNT).getValues();
  const timeZone = sheet.getParent().getSpreadsheetTimeZone();
  const grouped = new Map();
  rows.forEach(function (row) {
    const id = String(row[5] || "").trim();
    const index = Number(row[8]);
    if (!id || !Number.isFinite(index) || index < 1) return;
    if (!grouped.has(id)) {
      grouped.set(id, {
        id: id,
        date: row[0] instanceof Date ? Utilities.formatDate(row[0], timeZone, "yyyy-MM-dd") : String(row[0] || ""),
        recipient: String(row[3] || ""),
        note: String(row[4] || ""),
        allocations: []
      });
    }
    grouped.get(id).allocations.push({ index: index, destination: String(row[1] || ""), bottles: Math.max(0, Math.floor(Number(row[2]) || 0)) });
  });
  return Array.from(grouped.values()).map(function (record) {
    record.allocations.sort(function (a, b) { return a.index - b.index; });
    record.allocations = record.allocations.map(function (item) { return { destination: item.destination, bottles: item.bottles }; });
    return record;
  });
}

function deleteInvoiceRows_(sheet, id) {
  const lastRow = sheet.getLastRow();
  if (!lastRow) return;
  const ids = sheet.getRange(1, 6, lastRow, 1).getDisplayValues();
  const matchingRows = [];
  ids.forEach(function (row, index) { if (row[0] === id) matchingRows.push(index + 1); });
  if (!matchingRows.length) return;
  // Silmə zamanı metadata daşıyan qaimə sətirlərinin hamısını götürürük; qonşu qaimələrə toxunmuruq.
  matchingRows.reverse().forEach(function (rowNumber) { sheet.deleteRow(rowNumber); });
}

function validateRecord_(record) {
  if (!record || typeof record !== "object") throw new Error("Qaimə məlumatı tapılmadı.");
  const id = String(record.id || "").trim();
  const date = String(record.date || "").trim();
  const recipient = String(record.recipient || "").trim();
  const parsedDate = dateValue_(date);
  if (!/^[A-Za-z0-9._-]{5,80}$/.test(id)) throw new Error("Qaimə nömrəsi düzgün deyil.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(parsedDate.getTime())
      || parsedDate.getFullYear() !== Number(date.slice(0, 4))
      || parsedDate.getMonth() + 1 !== Number(date.slice(5, 7))
      || parsedDate.getDate() !== Number(date.slice(8, 10))) throw new Error("Tarix düzgün deyil.");
  if (!recipient || recipient.length > 100) throw new Error("Qəbul edən şəxsin adını düzgün yazın.");
  if (!Array.isArray(record.allocations) || !record.allocations.length || record.allocations.length > 20) {
    throw new Error("Təhvil yerlərinin sayı düzgün deyil.");
  }
  const allocations = record.allocations.map(function (item) {
    const destination = String(item && item.destination || "").trim();
    const bottles = Number(item && item.bottles);
    if (!destination || destination.length > 100) throw new Error("Hər sətirdə təhvil yerini yazın.");
    if (!Number.isInteger(bottles) || bottles < 1 || bottles > 100000) throw new Error("Butulka sayını düzgün yazın.");
    return { destination: destination, bottles: bottles };
  });
  if (String(record.note || "").length > 300) throw new Error("Qeyd 300 simvoldan çox ola bilməz.");
  return { id: id, date: date, recipient: recipient, note: String(record.note || "").trim(), allocations: allocations };
}

function dateValue_(value) {
  const parts = String(value).split("-").map(Number);
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

function displayDate_(value, sheet) {
  const date = dateValue_(value);
  return isNaN(date.getTime()) ? String(value) : Utilities.formatDate(date, sheet.getParent().getSpreadsheetTimeZone(), "dd.MM.yyyy");
}

function safeText_(value, maxLength) {
  const text = String(value == null ? "" : value).trim().slice(0, maxLength);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function normalizeHeader_(value) {
  return String(value || "").toLocaleLowerCase("az").replace(/ə/g, "e").replace(/ı/g, "i")
    .replace(/ş/g, "s").replace(/ç/g, "c").replace(/ö/g, "o").replace(/ü/g, "u").trim();
}

function output_(data, callback) {
  const json = JSON.stringify(data);
  if (callback && /^[A-Za-z_$][0-9A-Za-z_$]*$/.test(callback)) {
    return ContentService.createTextOutput(callback + "(" + json + ");")
      .setMimeType(ContentService.MimeType.JAVASCRIPT);
  }
  return ContentService.createTextOutput(json).setMimeType(ContentService.MimeType.JSON);
}

function safeErrorMessage_(error) {
  const message = error && error.message ? error.message : "Sorğu icra olunmadı.";
  return String(message).slice(0, 250);
}

function requireIssueAdministrator_(uid) {
  if (uid !== LIMAN_ADMIN_UID) throw new Error("Mal vermək yalnız administrator hesabı ilə mümkündür.");
}

function validateIssueRequestId_(value) {
  const id = String(value || "").trim();
  if (!/^issue-[A-Za-z0-9_-]{8,90}$/.test(id)) throw new Error("Əməliyyat nömrəsi düzgün deyil.");
  return id;
}

function validateBarcodeRequestId_(value) {
  const id = String(value || "").trim();
  if (!/^bc-(register|receive|issue|batch)-[A-Za-z0-9_-]{8,90}$/.test(id)) throw new Error("Ştrix-kod əməliyyat nömrəsi düzgün deyil.");
  return id;
}

function validateBarcodeValue_(value) {
  const barcode = String(value == null ? "" : value).trim();
  if (!barcode || barcode.length > 80 || /[\r\n\t]/.test(barcode)) throw new Error("Ştrix-kod düzgün oxunmadı.");
  return barcode;
}

function getBarcodeSheet_(spreadsheet, name, headers) {
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) sheet = spreadsheet.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight("bold").setBackground("#e9f4ef");
  } else {
    const actual = sheet.getRange(1, 1, 1, headers.length).getDisplayValues()[0].map(normalizeIssueText_);
    if (headers.some(function (header, index) { return actual[index] !== normalizeIssueText_(header); })) {
      throw new Error("“" + name + "” vərəqinin başlıqları dəyişib. Təhlükəsizlik üçün məlumat yazmadım.");
    }
  }
  return sheet;
}

function getBarcodeProductSheet_(spreadsheet) {
  let sheet = spreadsheet.getSheetByName(BARCODE_PRODUCTS_SHEET_NAME);
  let formatHeaders = false;
  if (!sheet) {
    sheet = spreadsheet.insertSheet(BARCODE_PRODUCTS_SHEET_NAME);
    formatHeaders = true;
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, BARCODE_PRODUCT_HEADERS.length).setValues([BARCODE_PRODUCT_HEADERS]);
    formatHeaders = true;
  } else {
    const baseActual = sheet.getRange(1, 1, 1, BARCODE_PRODUCT_BASE_HEADERS.length).getDisplayValues()[0].map(normalizeIssueText_);
    if (BARCODE_PRODUCT_BASE_HEADERS.some(function (header, index) { return baseActual[index] !== normalizeIssueText_(header); })) {
      throw new Error("“" + BARCODE_PRODUCTS_SHEET_NAME + "” vərəqinin ilk dörd başlığı gözlənilən kimi deyil. Təhlükəsizlik üçün dəyişiklik etmədim.");
    }
    const summaryRange = sheet.getRange(1, BARCODE_PRODUCT_BASE_HEADERS.length + 1, Math.max(sheet.getLastRow(), 1), BARCODE_PRODUCT_SUMMARY_HEADERS.length);
    const summaryActual = summaryRange.getDisplayValues()[0].map(normalizeIssueText_);
    const summaryIsBlank = summaryActual.every(function (header) { return !header; });
    const summaryIsCorrect = BARCODE_PRODUCT_SUMMARY_HEADERS.every(function (header, index) { return summaryActual[index] === normalizeIssueText_(header); });
    if (summaryIsBlank) {
      const existingExtraValues = summaryRange.getDisplayValues().slice(1).some(function (row) {
        return row.some(function (value) { return String(value || "").trim() !== ""; });
      });
      const existingExtraFormulas = sheet.getRange(2, BARCODE_PRODUCT_BASE_HEADERS.length + 1,
        Math.max(sheet.getLastRow() - 1, 1), BARCODE_PRODUCT_SUMMARY_HEADERS.length).getFormulas().some(function (row) {
        return row.some(function (formula) { return Boolean(formula); });
      });
      if (existingExtraValues || existingExtraFormulas) {
        throw new Error("“" + BARCODE_PRODUCTS_SHEET_NAME + "” vərəqinin E:H sütunlarında başqa məlumat var. Onu qorumaq üçün yeni xülasə sütunlarını əlavə etmədim.");
      }
      sheet.getRange(1, BARCODE_PRODUCT_BASE_HEADERS.length + 1, 1, BARCODE_PRODUCT_SUMMARY_HEADERS.length)
        .setValues([BARCODE_PRODUCT_SUMMARY_HEADERS]);
      formatHeaders = true;
    } else if (!summaryIsCorrect) {
      throw new Error("“" + BARCODE_PRODUCTS_SHEET_NAME + "” vərəqinin E:H başlıqları dəyişib. Təhlükəsizlik üçün məlumat yazmadım.");
    }
  }
  if (formatHeaders) {
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, BARCODE_PRODUCT_HEADERS.length).setFontWeight("bold").setBackground("#e9f4ef");
    [125, 240, 120, 145, 145, 165, 140, 155].forEach(function (width, index) { sheet.setColumnWidth(index + 1, width); });
  }
  return sheet;
}

function getBarcodeMovementSheet_(spreadsheet) {
  return getBarcodeSheet_(spreadsheet, BARCODE_MOVEMENTS_SHEET_NAME, BARCODE_MOVEMENT_HEADERS);
}

function readBarcodeProducts_(spreadsheet) {
  const sheet = getBarcodeProductSheet_(spreadsheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, BARCODE_PRODUCT_BASE_HEADERS.length).getDisplayValues()
    .map(function (row, index) {
      return { row: index + 2, barcode: String(row[0] || "").trim(), name: String(row[1] || "").trim(), unit: String(row[2] || "").trim() };
    }).filter(function (product) { return product.barcode && product.name; });
}

function writeBarcodeProductSummary_(spreadsheet, inventory) {
  const sheet = getBarcodeProductSheet_(spreadsheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;
  const inventoryByBarcode = new Map(inventory.map(function (product) { return [product.barcode, product]; }));
  const barcodes = sheet.getRange(2, 1, lastRow - 1, 1).getDisplayValues();
  const values = barcodes.map(function (row) {
    const product = inventoryByBarcode.get(String(row[0] || "").trim());
    return product
      ? [product.openingQuantity, product.receivedQuantity, product.issuedQuantity, product.quantity]
      : ["", "", "", ""];
  });
  const summaryRange = sheet.getRange(2, BARCODE_PRODUCT_BASE_HEADERS.length + 1, values.length, BARCODE_PRODUCT_SUMMARY_HEADERS.length);
  summaryRange.setValues(values);
  summaryRange.setNumberFormat("0.#########");
}

function refreshBarcodeProductSummary_(spreadsheet) {
  try {
    getBarcodeInventory_(spreadsheet);
  } catch (error) {
    console.warn("Ştrix-kod məhsul xülasəsi yenilənmədi:", error);
  }
}

function getBarcodeInventory_(spreadsheet) {
  const products = readBarcodeProducts_(spreadsheet);
  const sheet = getBarcodeMovementSheet_(spreadsheet);
  const lastRow = sheet.getLastRow();
  const movementRows = lastRow < 2 ? [] : sheet.getRange(2, 1, lastRow - 1, BARCODE_MOVEMENT_HEADERS.length).getValues();
  const balanceByBarcode = new Map();
  movementRows.forEach(function (row) {
    const barcode = String(row[1] || "").trim();
    if (!barcode) return;
    const kind = String(row[3] || "").trim();
    const quantity = parseIssueNumber_(row[5]);
    if (!Number.isFinite(quantity) || quantity <= 0) return;
    const amount = row[7] === "" || row[7] == null ? null : parseIssueNumber_(row[7]);
    const balance = balanceByBarcode.get(barcode) || { quantity: 0, totalValue: 0, unknownPriceQuantity: 0, openingQuantity: 0, receivedQuantity: 0, issuedQuantity: 0 };
    if (kind === "issue") {
      balance.issuedQuantity += quantity;
      const unknownIssued = Math.min(balance.unknownPriceQuantity, quantity);
      const pricedIssued = Math.max(0, quantity - unknownIssued);
      const pricedQuantityBeforeIssue = Math.max(0, balance.quantity - balance.unknownPriceQuantity);
      const averagePrice = pricedQuantityBeforeIssue > 0 ? balance.totalValue / pricedQuantityBeforeIssue : 0;
      balance.unknownPriceQuantity = Math.max(0, balance.unknownPriceQuantity - unknownIssued);
      balance.quantity = Math.max(0, balance.quantity - quantity);
      balance.totalValue = Math.max(0, balance.totalValue - pricedIssued * averagePrice);
    } else if (kind === "purchase" || kind === "opening") {
      if (kind === "opening") balance.openingQuantity += quantity;
      else balance.receivedQuantity += quantity;
      balance.quantity += quantity;
      if (Number.isFinite(amount)) balance.totalValue += amount;
      else balance.unknownPriceQuantity += quantity;
    }
    balanceByBarcode.set(barcode, balance);
  });
  const inventory = products.map(function (product) {
    const balance = balanceByBarcode.get(product.barcode) || { quantity: 0, totalValue: 0, unknownPriceQuantity: 0, openingQuantity: 0, receivedQuantity: 0, issuedQuantity: 0 };
    const pricedQuantity = Math.max(0, balance.quantity - balance.unknownPriceQuantity);
    return { barcode: product.barcode, name: product.name, unit: product.unit || "ədəd",
      quantity: balance.quantity, totalValue: balance.totalValue,
      openingQuantity: balance.openingQuantity, receivedQuantity: balance.receivedQuantity, issuedQuantity: balance.issuedQuantity,
      unknownPriceQuantity: balance.unknownPriceQuantity,
      unitCost: pricedQuantity > 0 ? balance.totalValue / pricedQuantity : 0 };
  });
  try { writeBarcodeProductSummary_(spreadsheet, inventory); }
  catch (error) { console.warn("Ştrix-kod məhsul xülasəsi cədvələ yazılmadı:", error); }
  return inventory;
}

// View data comes exclusively from the movement sheet.
function readBarcodeViewMovements_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(BARCODE_MOVEMENTS_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return [];
  const headers = sheet.getRange(1, 1, 1, BARCODE_MOVEMENT_HEADERS.length).getDisplayValues()[0];
  if (BARCODE_MOVEMENT_HEADERS.some(function (header, i) {
    return normalizeIssueText_(headers[i]) !== normalizeIssueText_(header);
  })) throw new Error("Ştrix-kod hərəkətləri vərəqinin başlıqları uyğun deyil.");
  const unitColumn = BARCODE_MOVEMENT_HEADERS.length + 1;
  const hasUnit = sheet.getLastColumn() >= unitColumn &&
    normalizeIssueText_(sheet.getRange(1, unitColumn).getDisplayValue()) === normalizeIssueText_("Ölçü vahidi");
  const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, hasUnit ? unitColumn : unitColumn - 1).getValues();
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  return rows.map(function (row, index) {
    const date = row[0] instanceof Date ? Utilities.formatDate(row[0], timeZone, "yyyy-MM-dd") : String(row[0] || "").trim();
    return { row: index + 2, date: date, barcode: String(row[1] || "").trim(), name: String(row[2] || "").trim(),
      kind: String(row[3] || "").trim(), quantity: parseIssueNumber_(row[5]),
      department: String(row[8] || "").trim(), recipient: String(row[9] || "").trim(),
      purpose: String(row[10] || "").trim(), unit: hasUnit ? String(row[unitColumn - 1] || "").trim() : "" };
  }).filter(function (item) {
    return item.barcode && item.name && Number.isFinite(item.quantity) && item.quantity > 0 &&
      ["opening", "purchase", "issue"].indexOf(item.kind) >= 0;
  });
}

function calculateBarcodeViewStock_(movements) {
  const products = new Map();
  movements.forEach(function (item) {
    const product = products.get(item.barcode) || { barcode: item.barcode, name: item.name, unit: "", quantity: 0 };
    product.name = item.name || product.name;
    if (item.unit) product.unit = item.unit;
    product.quantity = Math.max(0, product.quantity + (item.kind === "issue" ? -item.quantity : item.quantity));
    products.set(item.barcode, product);
  });
  return Array.from(products.values());
}

// Older rows may have no unit. Store it on future movements without replacing other columns.
function ensureBarcodeMovementUnitColumn_(sheet) {
  const column = BARCODE_MOVEMENT_HEADERS.length + 1;
  if (sheet.getMaxColumns() < column) sheet.insertColumnsAfter(sheet.getMaxColumns(), column - sheet.getMaxColumns());
  const header = String(sheet.getRange(1, column).getDisplayValue() || "").trim();
  if (normalizeIssueText_(header) === normalizeIssueText_("Ölçü vahidi")) return column;
  const count = Math.max(sheet.getLastRow() - 1, 0);
  if (header || (count && (sheet.getRange(2, column, count, 1).getDisplayValues().some(function (row) { return row[0] !== ""; }) ||
      sheet.getRange(2, column, count, 1).getFormulas().some(function (row) { return Boolean(row[0]); })))) {
    throw new Error("Ştrix-kod hərəkətlərində növbəti sütun doludur. Ölçü vahidi yazılmadı.");
  }
  sheet.getRange(1, column).setValue("Ölçü vahidi").setFontWeight("bold");
  return column;
}

function readBarcodePurchases_(spreadsheet) {
  const sheet = getBarcodeMovementSheet_(spreadsheet);
  const unitByBarcode = new Map(readBarcodeProducts_(spreadsheet).map(function (product) { return [product.barcode, product.unit || "ədəd"]; }));
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const rows = sheet.getRange(2, 1, lastRow - 1, BARCODE_MOVEMENT_HEADERS.length).getValues();
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  return rows.filter(function (row) { return String(row[3] || "").trim() === "purchase"; })
    .map(function (row) {
      const dateValue = row[0];
      const date = dateValue instanceof Date
        ? Utilities.formatDate(dateValue, timeZone, "yyyy-MM-dd")
        : String(dateValue || "").trim().slice(0, 10);
      return { date: date, code: String(row[1] || "").trim(), name: String(row[2] || "").trim(),
        quantity: parseIssueNumber_(row[5]), unitPrice: parseIssueNumber_(row[6]),
        amount: parseIssueNumber_(row[7]), unit: unitByBarcode.get(String(row[1] || "").trim()) || "ədəd",
        supplier: String(row[4] || "").trim(), source: "Ştrix-kodlu anbar" };
    }).filter(function (record) { return record.date && record.name && Number.isFinite(record.amount); });
}

function readBarcodeIssues_(spreadsheet, monthKey) {
  const sheet = getBarcodeMovementSheet_(spreadsheet);
  const unitByBarcode = new Map(readBarcodeProducts_(spreadsheet).map(function (product) { return [product.barcode, product.unit || "ədəd"]; }));
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  const rows = sheet.getRange(2, 1, lastRow - 1, BARCODE_MOVEMENT_HEADERS.length).getValues();
  const timeZone = spreadsheet.getSpreadsheetTimeZone();
  return rows.filter(function (row) { return String(row[3] || "").trim() === "issue"; })
    .map(function (row) {
      const dateValue = row[0];
      const date = dateValue instanceof Date
        ? Utilities.formatDate(dateValue, timeZone, "yyyy-MM-dd")
        : String(dateValue || "").trim().slice(0, 10);
      return {
        date: date,
        code: String(row[1] || "").trim(),
        name: String(row[2] || "").trim(),
        quantity: parseIssueNumber_(row[5]),
        unit: unitByBarcode.get(String(row[1] || "").trim()) || "ədəd",
        department: String(row[8] || "").trim(),
        recipient: String(row[9] || "").trim(),
        purpose: String(row[10] || "").trim()
      };
    })
    .filter(function (record) {
      return record.date && record.date.slice(0, 7) === monthKey && record.name && Number.isFinite(record.quantity);
    });
}

function findBarcodeProductRow_(spreadsheet, barcode) {
  const sheet = getBarcodeProductSheet_(spreadsheet);
  const products = readBarcodeProducts_(spreadsheet);
  const item = products.find(function (product) { return product.barcode === barcode; });
  return item ? { sheet: sheet, row: item.row, product: item } : null;
}

function findBarcodeMovementById_(spreadsheet, requestId) {
  const sheet = getBarcodeMovementSheet_(spreadsheet);
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const ids = sheet.getRange(2, BARCODE_MOVEMENT_HEADERS.length, lastRow - 1, 1).getDisplayValues();
  const index = ids.findIndex(function (row) { return String(row[0] || "").trim() === requestId; });
  return index < 0 ? 0 : index + 2;
}

function validateBarcodeReceiptRecord_(record, expectedPrefix) {
  if (!record || typeof record !== "object") throw new Error("Mal qəbulu məlumatı tapılmadı.");
  const id = validateBarcodeRequestId_(record.id);
  if (id.indexOf("bc-" + expectedPrefix + "-") !== 0) throw new Error("Əməliyyat növü uyğun gəlmir.");
  const barcode = validateBarcodeValue_(record.barcode);
  const name = String(record.name || "").trim();
  const unit = String(record.unit || "ədəd").trim();
  const supplier = String(record.supplier || "").trim();
  const movementType = String(record.movementType || "purchase").trim();
  const date = String(record.date || "").trim();
  const quantity = Number(record.quantity);
  const hasUnitPrice = record.unitPrice !== "" && record.unitPrice != null;
  const unitPrice = hasUnitPrice ? Number(record.unitPrice) : null;
  const parsedDate = dateValue_(date);
  if (!name || name.length > 200) throw new Error("Malın adını düzgün yazın.");
  if (!unit || unit.length > 40) throw new Error("Ölçü vahidi düzgün deyil.");
  if (!supplier || supplier.length > 160) throw new Error("Malın alındığı şirkəti yazın.");
  if (["purchase", "opening"].indexOf(movementType) < 0) throw new Error("Əməliyyat növü düzgün seçilməyib.");
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) throw new Error("Miqdar 0-dan çox olmalıdır.");
  if ((!hasUnitPrice && movementType !== "opening")
      || (hasUnitPrice && (!Number.isFinite(unitPrice) || unitPrice < 0 || unitPrice > 100000000))) {
    throw new Error(movementType === "opening"
      ? "Qiyməti məlum deyilsə, qiymət sahəsini boş saxlayın; məlumdursa düzgün vahid qiymət yazın."
      : "Yeni alış üçün vahid qiyməti yazın.");
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(parsedDate.getTime())
      || parsedDate.getFullYear() !== Number(date.slice(0, 4))
      || parsedDate.getMonth() + 1 !== Number(date.slice(5, 7))
      || parsedDate.getDate() !== Number(date.slice(8, 10))) throw new Error("Tarix düzgün deyil.");
  return { id: id, barcode: barcode, name: name, unit: unit, supplier: supplier, movementType: movementType,
    date: date, quantity: quantity, unitPrice: unitPrice, amount: hasUnitPrice ? quantity * unitPrice : null };
}

function appendBarcodeMovement_(spreadsheet, record) {
  const sheet = getBarcodeMovementSheet_(spreadsheet);
  const unitColumn = ensureBarcodeMovementUnitColumn_(sheet);
  const rowNumber = Math.max(sheet.getLastRow() + 1, 2);
  const values = [dateValue_(record.date), safeText_(record.barcode, 80), safeText_(record.name, 200),
    safeText_(record.movementType, 20), safeText_(record.supplier || "", 160), record.quantity,
    record.unitPrice, record.amount, safeText_(record.department || "", 120),
    safeText_(record.recipient || "", 120), safeText_(record.purpose || "", 240), safeText_(record.id, 120)];
  sheet.getRange(rowNumber, 2).setNumberFormat("@");
  sheet.getRange(rowNumber, 1, 1, values.length).setValues([values]);
  sheet.getRange(rowNumber, unitColumn).setValue(safeText_(record.unit || "", 40));
  sheet.getRange(rowNumber, 1).setNumberFormat("dd.mm.yyyy");
  sheet.getRange(rowNumber, 2).setNumberFormat("@");
  sheet.getRange(rowNumber, 6).setNumberFormat("0.#########");
  sheet.getRange(rowNumber, 7, 1, 2).setNumberFormat("0.00");
  return rowNumber;
}

function registerBarcodeProduct_(spreadsheet, rawRecord) {
  const record = validateBarcodeReceiptRecord_(rawRecord, "register");
  if (findBarcodeProductRow_(spreadsheet, record.barcode)) throw new Error("Bu ştrix-kod artıq qeydiyyatdadır. Siyahını yeniləyib “Anbara əlavə et” seçin.");
  const productSheet = getBarcodeProductSheet_(spreadsheet);
  const productRow = Math.max(productSheet.getLastRow() + 1, 2);
  productSheet.getRange(productRow, 1).setNumberFormat("@");
  productSheet.getRange(productRow, 1, 1, BARCODE_PRODUCT_HEADERS.length)
    .setValues([[safeText_(record.barcode, 80), safeText_(record.name, 200), safeText_(record.unit, 40), dateValue_(record.date), 0, 0, 0, 0]]);
  productSheet.getRange(productRow, 1).setNumberFormat("@");
  productSheet.getRange(productRow, 4).setNumberFormat("dd.mm.yyyy");
  try {
    appendBarcodeMovement_(spreadsheet, record);
  } catch (error) {
    try { productSheet.deleteRow(productRow); } catch (_) {}
    throw error;
  }
  refreshBarcodeProductSummary_(spreadsheet);
  return { ok: true, processed: true, requestId: record.id };
}

function receiveBarcodeStock_(spreadsheet, rawRecord) {
  const record = validateBarcodeReceiptRecord_(rawRecord, "receive");
  const found = findBarcodeProductRow_(spreadsheet, record.barcode);
  if (!found) throw new Error("Bu ştrix-kod məhsul siyahısında yoxdur. Əvvəl yeni mal kimi qeyd edin.");
  if (normalizeIssueText_(record.name) !== normalizeIssueText_(found.product.name)
      || normalizeIssueText_(record.unit) !== normalizeIssueText_(found.product.unit)) {
    throw new Error("Mal məlumatı yenilənib. Səhifəni yeniləyib yenidən skan edin.");
  }
  appendBarcodeMovement_(spreadsheet, record);
  refreshBarcodeProductSummary_(spreadsheet);
  return { ok: true, processed: true, requestId: record.id };
}

function issueBarcodeStock_(spreadsheet, rawRecord) {
  if (!rawRecord || typeof rawRecord !== "object") throw new Error("Təhvil məlumatı tapılmadı.");
  const requestId = validateBarcodeRequestId_(rawRecord.id);
  if (requestId.indexOf("bc-issue-") !== 0) throw new Error("Təhvil əməliyyatının nömrəsi düzgün deyil.");
  const barcode = validateBarcodeValue_(rawRecord.barcode || rawRecord.code);
  const found = findBarcodeProductRow_(spreadsheet, barcode);
  if (!found) throw new Error("Bu ştrix-kod qeydiyyatda deyil. Əvvəl malı anbara əlavə edin.");
  const inventory = getBarcodeInventory_(spreadsheet);
  const stock = inventory.find(function (product) { return product.barcode === barcode; });
  const quantity = Number(rawRecord.quantity);
  if (!Number.isFinite(quantity) || quantity <= 0) throw new Error("Verilən miqdar düzgün deyil.");
  if (!stock || quantity > stock.quantity + 0.0000001) {
    throw new Error("Qalıq kifayət etmir. Hazırda " + formatIssueNumber_(stock ? stock.quantity : 0) + " " + (found.product.unit || "vahid") + " var.");
  }
  const journalId = "issue-barcode-" + requestId.slice("bc-issue-".length);
  const journalRecord = validateIssueRecord_({
    id: journalId, code: barcode, name: found.product.name, unit: found.product.unit,
    quantity: quantity, department: rawRecord.department, recipient: rawRecord.recipient,
    purpose: rawRecord.purpose, date: rawRecord.date
  });
  const unknownPriceQuantity = Number(stock.unknownPriceQuantity) || 0;
  const pricedIssueQuantity = Math.max(0, quantity - unknownPriceQuantity);
  const movement = { id: requestId, barcode: barcode, name: found.product.name, unit: found.product.unit,
    movementType: "issue", supplier: "", date: journalRecord.date, quantity: quantity,
    unitPrice: pricedIssueQuantity > 0 ? stock.unitCost : null,
    amount: pricedIssueQuantity > 0 ? pricedIssueQuantity * stock.unitCost : null, department: journalRecord.department,
    recipient: journalRecord.recipient, purpose: journalRecord.purpose };
  const movementRow = appendBarcodeMovement_(spreadsheet, movement);
  try {
    const journal = getIssueJournalLayout_(spreadsheet);
    appendIssueJournalRow_(journal, journalRecord);
  } catch (error) {
    try { getBarcodeMovementSheet_(spreadsheet).deleteRow(movementRow); } catch (_) {}
    throw error;
  }
  refreshBarcodeProductSummary_(spreadsheet);
  return { ok: true, processed: true, requestId: requestId, remaining: Math.max(0, stock.quantity - quantity) };
}

function issueBarcodeStockBatch_(spreadsheet, rawRecord) {
  if (!rawRecord || typeof rawRecord !== "object") throw new Error("Təhvil siyahısı tapılmadı.");
  const requestId = validateBarcodeRequestId_(rawRecord.id);
  if (requestId.indexOf("bc-batch-") !== 0) throw new Error("Toplu təhvil əməliyyatının nömrəsi düzgün deyil.");
  if (!Array.isArray(rawRecord.items) || rawRecord.items.length < 1 || rawRecord.items.length > 50) {
    throw new Error("Bir təhvildə 1-dən 50-yə qədər fərqli mal olmalıdır.");
  }

  const suffix = requestId.slice("bc-batch-".length);
  const movementIds = rawRecord.items.map(function (_item, index) { return requestId + "-" + (index + 1); });
  const priorMovementRows = movementIds.map(function (id) { return findBarcodeMovementById_(spreadsheet, id); });
  const alreadyProcessed = priorMovementRows.filter(function (row) { return row > 0; }).length;
  if (alreadyProcessed === movementIds.length) return { ok: true, processed: true, requestId: requestId };
  if (alreadyProcessed > 0) throw new Error("Bu əməliyyatın bir hissəsi əvvəl yazılıb. Təkrar göndərməyin; cədvəli yoxlayın.");

  const inventory = getBarcodeInventory_(spreadsheet);
  const stockByBarcode = new Map(inventory.map(function (item) { return [item.barcode, item]; }));
  const seen = new Set();
  const journalRecords = rawRecord.items.map(function (item, index) {
    if (!item || typeof item !== "object") throw new Error("Təhvil siyahısında mal məlumatı düzgün deyil.");
    const barcode = validateBarcodeValue_(item.barcode);
    if (seen.has(barcode)) throw new Error("Eyni ştrix-kod siyahıda təkrarlanıb. Miqdarları birləşdirib yenidən göndərin.");
    seen.add(barcode);
    const stock = stockByBarcode.get(barcode);
    if (!stock) throw new Error("Ştrix-kod qeydiyyatda tapılmadı: " + barcode);
    if (item.name && normalizeIssueText_(item.name) !== normalizeIssueText_(stock.name)) {
      throw new Error("Mal məlumatı dəyişib. Səhifəni yeniləyib malları yenidən skan edin.");
    }
    if (item.unit && normalizeIssueText_(item.unit) !== normalizeIssueText_(stock.unit)) {
      throw new Error("Malın ölçü vahidi dəyişib. Səhifəni yeniləyib malları yenidən skan edin.");
    }
    const quantity = Number(item.quantity);
    if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) {
      throw new Error("“" + stock.name + "” malının miqdarı düzgün deyil.");
    }
    if (quantity > stock.quantity + 0.0000001) {
      throw new Error("“" + stock.name + "” malından qalıq kifayət etmir. Hazırda "
        + formatIssueNumber_(stock.quantity) + " " + (stock.unit || "vahid") + " var.");
    }
    const journalId = "issue-barcode-batch-" + suffix + "-" + (index + 1);
    return {
      stock: stock,
      movementId: movementIds[index],
      journal: validateIssueRecord_({
        id: journalId, code: barcode, name: stock.name, unit: stock.unit,
        quantity: quantity, department: rawRecord.department, recipient: rawRecord.recipient,
        purpose: rawRecord.purpose, date: rawRecord.date
      })
    };
  });

  const journal = getIssueJournalLayout_(spreadsheet);
  const appendedJournalIds = [];
  try {
    journalRecords.forEach(function (entry) {
      const stock = entry.stock;
      const quantity = entry.journal.quantity;
      const unknownPriceQuantity = Number(stock.unknownPriceQuantity) || 0;
      const pricedIssueQuantity = Math.max(0, quantity - unknownPriceQuantity);
      const movement = {
        id: entry.movementId, barcode: stock.barcode, name: stock.name, unit: stock.unit,
        movementType: "issue", supplier: "", date: entry.journal.date, quantity: quantity,
        unitPrice: pricedIssueQuantity > 0 ? stock.unitCost : null,
        amount: pricedIssueQuantity > 0 ? pricedIssueQuantity * stock.unitCost : null,
        department: entry.journal.department, recipient: entry.journal.recipient, purpose: entry.journal.purpose
      };
      appendBarcodeMovement_(spreadsheet, movement);
      appendIssueJournalRow_(journal, entry.journal);
      appendedJournalIds.push(entry.journal.id);
    });
  } catch (error) {
    appendedJournalIds.slice().reverse().forEach(function (id) {
      try {
        const rowNumber = findIssueJournalRequestRow_(journal, id);
        if (!rowNumber) return;
        journal.sheet.deleteRow(rowNumber);
      } catch (rollbackError) { console.error("Toplu təhvil jurnalının geri qaytarılması alınmadı:", rollbackError); }
    });
    movementIds.slice().reverse().forEach(function (id) {
      try {
        const rowNumber = findBarcodeMovementById_(spreadsheet, id);
        if (rowNumber) getBarcodeMovementSheet_(spreadsheet).deleteRow(rowNumber);
      } catch (rollbackError) { console.error("Toplu ştrix-kod hərəkətinin geri qaytarılması alınmadı:", rollbackError); }
    });
    try { SpreadsheetApp.flush(); } catch (_) {}
    throw error;
  }

  const updatedByBarcode = new Map(getBarcodeInventory_(spreadsheet).map(function (item) { return [item.barcode, item]; }));
  return {
    ok: true, processed: true, requestId: requestId,
    items: journalRecords.map(function (entry) {
      const updated = updatedByBarcode.get(entry.stock.barcode);
      return { barcode: entry.stock.barcode, remaining: updated ? updated.quantity : 0 };
    })
  };
}

function getIssueStockLayout_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(ISSUE_STOCK_SHEET_NAME);
  if (!sheet) throw new Error("“Anbar Qalığı” vərəqi tapılmadı.");
  const headerRow = findIssueHeaderRow_(sheet, function (headers) {
    return hasIssueHeader_(headers, ["malin adi ve tesviri", "malin adi"])
      && hasIssueHeader_(headers, ["cari qaliq", "say", "qaliq"])
      && hasIssueHeader_(headers, ["refler", "ref", "ref kodu", "reflerin"]);
  });
  if (!headerRow) throw new Error("Anbar Qalığı vərəqində mal adı, cari qalıq və rəf başlıqları tapılmadı.");
  const headers = getIssueHeaders_(sheet, headerRow);
  return {
    sheet: sheet,
    headerRow: headerRow,
    nameColumn: findIssueHeader_(headers, ["malin adi ve tesviri", "malin adi"]),
    quantityColumn: findIssueHeader_(headers, ["cari qaliq", "say", "qaliq"]),
    issuedColumn: findIssueHeader_(headers, ["umumi verilen", "verilen miqdar", "umumi cixan"]),
    shelfColumn: findIssueHeader_(headers, ["refler", "ref", "ref kodu", "reflerin"]),
    codeColumn: findIssueHeader_(headers, ["malin kodu", "mal kodu", "kod"]),
    unitColumn: findIssueHeader_(headers, ["olcu vahidi", "olcu vahidi (eded)"])
  };
}

function getIssueJournalLayout_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(ISSUE_JOURNAL_SHEET_NAME) || spreadsheet.getSheetByName("Paylama Jurnalı");
  if (!sheet) throw new Error("“Paylanma Jurnalı” vərəqi tapılmadı.");
  const headerRow = findIssueHeaderRow_(sheet, function (headers) {
    return hasIssueHeader_(headers, ["tarix"])
      && hasIssueHeader_(headers, ["malin adi"])
      && hasIssueHeader_(headers, ["verilen miqdar"]);
  });
  if (!headerRow) throw new Error("Paylama Jurnalı vərəqində tarix, mal adı və verilən miqdar başlıqları tapılmadı.");
  const headers = getIssueHeaders_(sheet, headerRow);
  const columns = {
    number: findIssueHeader_(headers, ["№", "no", "nomre"]),
    date: findIssueHeader_(headers, ["tarix"]),
    code: findIssueHeader_(headers, ["malin kodu", "mal kodu", "kod"]),
    name: findIssueHeader_(headers, ["malin adi"]),
    quantity: findIssueHeader_(headers, ["verilen miqdar"]),
    unit: findIssueHeader_(headers, ["olcu vahidi"]),
    department: findIssueHeader_(headers, ["hansi sobeye verildi", "hansi subeye verildi", "sobeye verildi"]),
    recipient: findIssueHeader_(headers, ["mali goturen isci", "mal goturen isci", "isci ad soyad", "isci"]),
    purpose: findIssueHeader_(headers, ["hara ucun istifade olunacaq", "istifade meqsedi", "istifade yeri"])
  };
  ["date", "name", "quantity", "unit", "department", "recipient"].forEach(function (key) {
    if (columns[key] < 1) throw new Error("Paylama Jurnalı başlıqlarında “" + key + "” sütunu tapılmadı.");
  });

  const idCell = sheet.getRange(headerRow, 9);
  const currentHeader = String(idCell.getDisplayValue() || "").trim();
  if (!currentHeader) {
    if (idCell.getFormula()) throw new Error("Paylama Jurnalı I sütununda düstur var. Əməliyyat ID-si üçün boş sütun lazımdır.");
    const usedRows = Math.max(sheet.getLastRow(), headerRow);
    const existingIds = sheet.getRange(1, 9, usedRows, 1).getDisplayValues();
    const existingFormulas = sheet.getRange(1, 9, usedRows, 1).getFormulas();
    const columnInUse = existingIds.some(function (row, index) {
      return index + 1 !== headerRow && (String(row[0] || "").trim() || existingFormulas[index][0]);
    });
    if (columnInUse) throw new Error("Paylama Jurnalı I sütununda mövcud məlumat var; təhlükəsizlik üçün onu istifadə etmədim.");
    idCell.setValue(ISSUE_ID_HEADER).setFontWeight("bold").setBackground("#1f6b45").setFontColor("#ffffff");
    sheet.hideColumns(9);
  } else if (currentHeader !== ISSUE_ID_HEADER) {
    throw new Error("Paylama Jurnalı I sütunu boş olmalıdır; ora avtomatik əməliyyat ID-si yazılacaq.");
  }
  const purposeColumn = columns.purpose || ensureIssueJournalColumn_(sheet, headerRow, "Hara üçün istifadə olunacaq",
    ["Hara üçün istifadə olunacaq", "İstifadə məqsədi", "İstifadə yeri"], 10);
  columns.purpose = purposeColumn;
  sheet.setColumnWidth(purposeColumn, 220);
  return { sheet: sheet, headerRow: headerRow, columns: columns, idColumn: 9,
    purposeColumn: purposeColumn,
    visibleLastColumn: Math.max(purposeColumn, 9, columns.date, columns.code, columns.name,
      columns.quantity, columns.unit, columns.department, columns.recipient, columns.number) };
}

function ensureIssueJournalColumn_(sheet, headerRow, headerName, aliases, startColumn) {
  const headers = getIssueHeaders_(sheet, headerRow);
  const normalizedAliases = aliases.map(normalizeIssueText_);
  const existing = headers.findIndex(function (header) { return normalizedAliases.indexOf(header) >= 0; });
  if (existing >= 0) return existing + 1;

  const usedRows = Math.max(sheet.getLastRow(), headerRow);
  for (let column = startColumn; column <= 20; column++) {
    const values = sheet.getRange(1, column, usedRows, 1).getDisplayValues();
    const formulas = sheet.getRange(1, column, usedRows, 1).getFormulas();
    const empty = values.every(function (row, index) {
      return !String(row[0] || "").trim() && !formulas[index][0];
    });
    if (!empty) continue;
    sheet.getRange(headerRow, column).setValue(headerName)
      .setFontWeight("bold").setBackground("#ffffff").setFontColor("#19324b");
    if (normalizeIssueText_(headerName) === "hara ucun istifade olunacaq") sheet.setColumnWidth(column, 220);
    return column;
  }
  throw new Error("Paylama Jurnalında yeni sütun üçün boş yer tapılmadı.");
}

function formatIssueJournalRows_(journal) {
  const lastRow = journal.sheet.getLastRow();
  if (lastRow <= journal.headerRow) return;
  const firstDataRow = journal.headerRow + 1;
  const rowCount = lastRow - journal.headerRow;
  journal.sheet.getRange(firstDataRow, 1, rowCount, journal.visibleLastColumn)
    .setBackground("#ffffff").setVerticalAlignment("middle")
    .setBorder(true, true, true, true, true, true, "#434343", SpreadsheetApp.BorderStyle.SOLID);
  journal.sheet.setRowHeights(firstDataRow, rowCount, 34);
}

function readIssueStock_(spreadsheet) {
  const layout = getIssueStockLayout_(spreadsheet);
  const lastRow = layout.sheet.getLastRow();
  if (lastRow <= layout.headerRow) return [];
  const width = Math.max(layout.sheet.getLastColumn(), layout.nameColumn, layout.quantityColumn, layout.shelfColumn);
  const range = layout.sheet.getRange(layout.headerRow + 1, 1, lastRow - layout.headerRow, width);
  const rows = range.getDisplayValues();
  const values = range.getValues();
  return rows.map(function (row, index) {
    const rawQuantity = values[index][layout.quantityColumn - 1];
    const quantityValue = rawQuantity === "" || rawQuantity === null ? 0 : parseIssueNumber_(rawQuantity);
    return {
      sheetRow: layout.headerRow + index + 1,
      code: layout.codeColumn ? String(row[layout.codeColumn - 1] || "").trim() : "",
      name: String(row[layout.nameColumn - 1] || "").trim(),
      shelf: String(row[layout.shelfColumn - 1] || "").trim(),
      quantity: Number.isFinite(quantityValue) ? String(quantityValue) : String(row[layout.quantityColumn - 1] || "0").trim(),
      quantityValue: quantityValue,
      unit: layout.unitColumn ? String(row[layout.unitColumn - 1] || "").trim() : ""
    };
  }).filter(function (record) { return record.name; });
}

function calculateCurrentStockValue_(spreadsheet, stockRecords) {
  const purchases = readStockValuePurchases_(getPurchaseLedgerLayout_(spreadsheet));
  const issues = readStockValueIssues_(getStockValueJournalLayout_(spreadsheet));
  const invalidRows = purchases.invalidRows + issues.invalidRows;
  const invalidDetails = purchases.invalidDetails.concat(issues.invalidDetails);
  const allRecords = stockRecords.concat(purchases.records, issues.records);
  const codesByName = new Map();

  allRecords.forEach(function (record) {
    const nameKey = normalizeIssueText_(record.name);
    const codeKey = normalizeIssueText_(record.code);
    if (!nameKey || !codeKey) return;
    if (!codesByName.has(nameKey)) codesByName.set(nameKey, new Set());
    codesByName.get(nameKey).add(codeKey);
  });

  function identityFor_(record) {
    const codeKey = normalizeIssueText_(record.code);
    if (codeKey) return "code:" + codeKey;
    const nameKey = normalizeIssueText_(record.name);
    const matchingCodes = codesByName.get(nameKey);
    if (matchingCodes && matchingCodes.size === 1) return "code:" + Array.from(matchingCodes)[0];
    return nameKey ? "name:" + nameKey : "";
  }

  const actualByKey = new Map();
  stockRecords.forEach(function (record) {
    const key = identityFor_(record);
    if (!key) return;
    const quantity = parseIssueNumber_(record.quantityValue == null ? record.quantity : record.quantityValue);
    if (!Number.isFinite(quantity) || quantity < 0) return;
    if (!actualByKey.has(key)) {
      actualByKey.set(key, { code: record.code || "", name: record.name || "", quantity: 0, stockRows: [] });
    }
    const item = actualByKey.get(key);
    item.quantity += quantity;
    if (record.sheetRow) item.stockRows.push(record.sheetRow);
    if (!item.code && record.code) item.code = record.code;
    if (!item.name && record.name) item.name = record.name;
  });

  const eventsByKey = new Map();
  function addEvent_(record, kind) {
    const key = identityFor_(record);
    if (!key) return;
    if (!eventsByKey.has(key)) eventsByKey.set(key, []);
    eventsByKey.get(key).push({
      kind: kind,
      date: record.date.getTime(),
      row: record.row,
      sheet: record.sheet || (kind === "purchase" ? "Mal Girişi" : "Paylanma Jurnalı"),
      quantity: record.quantity,
      unitPrice: record.unitPrice,
      code: record.code || "",
      name: record.name || ""
    });
  }
  purchases.records.forEach(function (record) { addEvent_(record, "purchase"); });
  issues.records.forEach(function (record) { addEvent_(record, "issue"); });

  const allKeys = new Set(Array.from(actualByKey.keys()).concat(Array.from(eventsByKey.keys())));
  const items = [];
  let totalValue = 0;
  let partialValue = 0;
  let unresolvedItems = 0;
  let totalQuantity = 0;
  let valuedProductCount = 0;
  let unpricedProductCount = 0;
  let valuedQuantity = 0;
  let unpricedQuantity = 0;
  const mismatchItems = [];

  allKeys.forEach(function (key) {
    const actual = actualByKey.get(key) || { code: "", name: "", quantity: 0, stockRows: [] };
    const events = (eventsByKey.get(key) || []).slice().sort(function (a, b) {
      return a.date - b.date
        || (a.kind === b.kind ? a.row - b.row : a.kind === "purchase" ? -1 : 1);
    });
    const lots = [];
    let missingIssueQuantity = 0;
    const shortIssueRows = [];
    events.forEach(function (event) {
      if (event.kind === "purchase") {
        lots.push({ quantity: event.quantity, unitPrice: event.unitPrice });
        return;
      }
      let remainingIssue = event.quantity;
      for (let index = 0; index < lots.length && remainingIssue > 0.0000001; index++) {
        const taken = Math.min(lots[index].quantity, remainingIssue);
        lots[index].quantity -= taken;
        remainingIssue -= taken;
      }
      if (remainingIssue > 0.0000001) {
        missingIssueQuantity += remainingIssue;
        shortIssueRows.push({ sheet: event.sheet, row: event.row, quantity: event.quantity, unmatched: remainingIssue });
      }
      while (lots.length && lots[0].quantity <= 0.0000001) lots.shift();
    });

    const calculatedQuantity = lots.reduce(function (sum, lot) { return sum + lot.quantity; }, 0);
    const itemValue = lots.reduce(function (sum, lot) { return sum + lot.quantity * lot.unitPrice; }, 0);
    // Cari qalıq tarixçə ilə fərqlənirsə, məlum FIFO partiyalarını cari miqdarla məhdudlaşdırırıq.
    // Tarixçədə alış qiyməti olmayan artıq qalıq məbləğə daxil edilmir.
    const valuedLots = lots.map(function (lot) {
      return { quantity: lot.quantity, unitPrice: lot.unitPrice };
    });
    let unrecordedOutflow = Math.max(0, calculatedQuantity - actual.quantity);
    for (let index = 0; index < valuedLots.length && unrecordedOutflow > 0.0000001; index++) {
      const removed = Math.min(valuedLots[index].quantity, unrecordedOutflow);
      valuedLots[index].quantity -= removed;
      unrecordedOutflow -= removed;
    }
    while (valuedLots.length && valuedLots[0].quantity <= 0.0000001) valuedLots.shift();
    const knownQuantity = valuedLots.reduce(function (sum, lot) { return sum + lot.quantity; }, 0);
    const knownValue = valuedLots.reduce(function (sum, lot) { return sum + lot.quantity * lot.unitPrice; }, 0);
    const unknownQuantity = Math.max(0, actual.quantity - knownQuantity);
    partialValue += knownValue;
    valuedQuantity += knownQuantity;
    unpricedQuantity += unknownQuantity;
    if (knownQuantity > 0.0000001) valuedProductCount += 1;
    if (unknownQuantity > 0.0000001) unpricedProductCount += 1;
    const reconciled = missingIssueQuantity <= 0.0001
      && Math.abs(calculatedQuantity - actual.quantity) <= 0.0001;
    if (actual.quantity > 0) totalQuantity += actual.quantity;
    if (reconciled) totalValue += itemValue;
    else if (actual.quantity > 0 || calculatedQuantity > 0 || missingIssueQuantity > 0) unresolvedItems += 1;

    const firstEvent = events.find(function (event) { return event.code || event.name; }) || {};
    const item = {
      code: actual.code || firstEvent.code || "",
      name: actual.name || firstEvent.name || "",
      quantity: Math.round(actual.quantity * 1000) / 1000,
      historyQuantity: Math.round(calculatedQuantity * 1000) / 1000,
      difference: Math.round((actual.quantity - calculatedQuantity) * 1000) / 1000,
      unmatchedIssueQuantity: Math.round(missingIssueQuantity * 1000) / 1000,
      knownQuantity: Math.round(knownQuantity * 1000) / 1000,
      knownValue: Math.round(knownValue * 100) / 100,
      unpricedQuantity: Math.round(unknownQuantity * 1000) / 1000,
      shortIssueRows: shortIssueRows,
      stockRows: actual.stockRows.slice(0, 5),
      stockRowCount: actual.stockRows.length,
      purchaseRows: events.filter(function (event) { return event.kind === "purchase"; }).slice(0, 5).map(function (event) { return event.row; }),
      purchaseRowCount: events.filter(function (event) { return event.kind === "purchase"; }).length,
      issueRows: events.filter(function (event) { return event.kind === "issue"; }).slice(0, 5).map(function (event) { return event.row; }),
      issueRowCount: events.filter(function (event) { return event.kind === "issue"; }).length,
      value: reconciled ? Math.round(itemValue * 100) / 100 : null,
      complete: reconciled
    };
    items.push(item);
    if (!reconciled && (actual.quantity > 0 || calculatedQuantity > 0 || missingIssueQuantity > 0)) {
      mismatchItems.push(item);
    }
  });

  const complete = invalidRows === 0 && unresolvedItems === 0;
  let message = "FIFO ilə alış qiymətlərinə əsasən hesablanıb.";
  if (invalidRows > 0 || unresolvedItems > 0) {
    message = "Dəqiq cəm hesablana bilmədi: " + unresolvedItems
      + " mal üzrə tarixçə və cari qalıq uyğun deyil. Mal Girişi və Paylanma Jurnalındakı kod, tarix, miqdar və alış qiymətlərini yoxlayın.";
    if (invalidRows > 0) message += " " + invalidRows + " tarixçə sətrində məlumat çatışmır.";
  }
  mismatchItems.sort(function (a, b) {
    return Math.abs(b.difference) - Math.abs(a.difference)
      || String(a.name || a.code).localeCompare(String(b.name || b.code));
  });

  return {
    complete: complete,
    totalValue: complete ? Math.round(totalValue * 100) / 100 : null,
    partialValue: Math.round(partialValue * 100) / 100,
    totalQuantity: Math.round(totalQuantity * 1000) / 1000,
    valuedQuantity: Math.round(valuedQuantity * 1000) / 1000,
    unpricedQuantity: Math.round(unpricedQuantity * 1000) / 1000,
    valuedProductCount: valuedProductCount,
    unpricedProductCount: unpricedProductCount,
    itemCount: actualByKey.size,
    unresolvedItems: unresolvedItems,
    message: message,
    items: items,
    diagnostics: {
      invalidRows: invalidDetails,
      mismatchItems: mismatchItems
    }
  };
}

function getPurchaseLedgerLayout_(spreadsheet) {
  const preferredName = normalizeIssueText_("Mal Girişi");
  const candidates = spreadsheet.getSheets().filter(function (sheet) {
    const name = normalizeIssueText_(sheet.getName());
    return name !== normalizeIssueText_(ISSUE_STOCK_SHEET_NAME)
      && name !== normalizeIssueText_(ISSUE_JOURNAL_SHEET_NAME)
      && name !== normalizeIssueText_("Paylama Jurnalı");
  }).sort(function (a, b) {
    return Number(normalizeIssueText_(b.getName()) === preferredName)
      - Number(normalizeIssueText_(a.getName()) === preferredName);
  });

  for (let index = 0; index < candidates.length; index++) {
    const sheet = candidates[index];
    const headerRow = findIssueHeaderRow_(sheet, function (headers) {
      const hasIdentity = hasIssueHeader_(headers, ["malin adi ve tesviri", "malin adi", "mal adi", "mehsulun adi", "mehsul adi", "mehsul", "product", "item"])
        || hasIssueHeader_(headers, ["malin kodu", "mal kodu", "kod", "code"]);
      const hasPrice = findStockValueUnitPriceColumn_(headers) > 0
        || hasIssueHeader_(headers, ["toplam mebleg", "umumi mebleg", "mebleg", "amount", "xerc"]);
      return hasIssueHeader_(headers, ["tarix", "date"])
        && hasIssueHeader_(headers, ["miqdar", "say", "quantity", "qty"])
        && hasIdentity && hasPrice;
    });
    if (!headerRow) continue;

    const headers = getIssueHeaders_(sheet, headerRow);
    return {
      sheet: sheet,
      headerRow: headerRow,
      dateColumn: findIssueHeader_(headers, ["tarix", "date"]),
      codeColumn: findIssueHeader_(headers, ["malin kodu", "mal kodu", "kod", "code"]),
      nameColumn: findIssueHeader_(headers, ["malin adi ve tesviri", "malin adi", "mal adi", "mehsulun adi", "mehsul adi", "mehsul", "product", "item"]),
      quantityColumn: findIssueHeader_(headers, ["miqdar", "say", "quantity", "qty"]),
      unitPriceColumn: findStockValueUnitPriceColumn_(headers),
      amountColumn: findIssueHeader_(headers, ["toplam mebleg", "umumi mebleg", "mebleg", "amount", "xerc"])
    };
  }
  throw new Error("Mal Girişi vərəqində tarix, mal kodu/adı, miqdar və alış qiyməti başlıqları tapılmadı.");
}

function findStockValueUnitPriceColumn_(headers) {
  const explicit = findIssueHeader_(headers, [
    "vahid alis qiymeti", "alis vahid qiymeti", "vahid qiymeti",
    "alis qiymeti", "bir vahid qiymet", "unit price"
  ]);
  if (explicit > 0) return explicit;
  const index = headers.findIndex(function (header) {
    return (header.indexOf("qiymet") >= 0 || header === "price")
      && header.indexOf("umumi") < 0
      && header.indexOf("toplam") < 0
      && header.indexOf("cem") < 0
      && header.indexOf("mebleg") < 0
      && header.indexOf("amount") < 0;
  });
  return index < 0 ? 0 : index + 1;
}

function readStockValuePurchases_(layout) {
  const lastRow = layout.sheet.getLastRow();
  if (lastRow <= layout.headerRow) return { records: [], invalidRows: 0, invalidDetails: [] };
  const width = Math.max(layout.sheet.getLastColumn(), layout.dateColumn, layout.quantityColumn,
    layout.unitPriceColumn, layout.amountColumn, layout.codeColumn, layout.nameColumn);
  const range = layout.sheet.getRange(layout.headerRow + 1, 1, lastRow - layout.headerRow, width);
  const values = range.getValues();
  const displays = range.getDisplayValues();
  const records = [];
  let invalidRows = 0;
  const invalidDetails = [];

  values.forEach(function (row, index) {
    const display = displays[index];
    const code = layout.codeColumn ? String(display[layout.codeColumn - 1] || "").trim() : "";
    const name = layout.nameColumn ? String(display[layout.nameColumn - 1] || "").trim() : "";
    const date = parseStockValueDate_(row[layout.dateColumn - 1], display[layout.dateColumn - 1]);
    const quantity = parseIssueNumber_(row[layout.quantityColumn - 1]);
    let unitPrice = layout.unitPriceColumn ? parseIssueNumber_(row[layout.unitPriceColumn - 1]) : NaN;
    const totalAmount = layout.amountColumn ? parseIssueNumber_(row[layout.amountColumn - 1]) : NaN;
    const sourceHasData = [
      display[layout.dateColumn - 1],
      row[layout.quantityColumn - 1]
    ].some(hasStockValue_) || (layout.unitPriceColumn && layout.amountColumn
      && hasStockValue_(row[layout.unitPriceColumn - 1])
      && hasStockValue_(row[layout.amountColumn - 1]));
    if (!code && !name) {
      if (sourceHasData) {
        invalidRows += 1;
        invalidDetails.push({
          sheet: layout.sheet.getName(),
          row: layout.headerRow + index + 1,
          product: "",
          missing: ["Malın adı və ya kodu"]
        });
      }
      return;
    }
    if (!Number.isFinite(unitPrice) && Number.isFinite(totalAmount) && Number.isFinite(quantity) && quantity > 0) {
      unitPrice = totalAmount / quantity;
    }
    const missing = [];
    if (!date) missing.push("Tarix");
    if (!Number.isFinite(quantity) || quantity <= 0) missing.push("Miqdar");
    if (!Number.isFinite(unitPrice) || unitPrice < 0) missing.push("Vahid alış qiyməti və ya məbləğ");
    if (missing.length) {
      invalidRows += 1;
      invalidDetails.push({
        sheet: layout.sheet.getName(),
        row: layout.headerRow + index + 1,
        product: name || code,
        missing: missing
      });
      return;
    }
    records.push({
      date: date,
      sheet: layout.sheet.getName(),
      row: layout.headerRow + index + 1,
      code: code,
      name: name,
      quantity: quantity,
      unitPrice: unitPrice
    });
  });
  return { records: records, invalidRows: invalidRows, invalidDetails: invalidDetails };
}

function hasStockValue_(value) {
  return value !== null && value !== undefined && String(value).trim() !== "";
}

function getStockValueJournalLayout_(spreadsheet) {
  const sheet = spreadsheet.getSheetByName(ISSUE_JOURNAL_SHEET_NAME) || spreadsheet.getSheetByName("Paylama Jurnalı");
  if (!sheet) throw new Error("Paylanma Jurnalı vərəqi tapılmadı.");
  const headerRow = findIssueHeaderRow_(sheet, function (headers) {
    return hasIssueHeader_(headers, ["tarix"])
      && hasIssueHeader_(headers, ["malin adi"])
      && hasIssueHeader_(headers, ["verilen miqdar"]);
  });
  if (!headerRow) throw new Error("Paylanma Jurnalında tarix, mal adı və verilən miqdar başlıqları tapılmadı.");
  const headers = getIssueHeaders_(sheet, headerRow);
  return {
    sheet: sheet,
    headerRow: headerRow,
    dateColumn: findIssueHeader_(headers, ["tarix"]),
    codeColumn: findIssueHeader_(headers, ["malin kodu", "mal kodu", "kod"]),
    nameColumn: findIssueHeader_(headers, ["malin adi"]),
    quantityColumn: findIssueHeader_(headers, ["verilen miqdar"])
  };
}

function readStockValueIssues_(layout) {
  const lastRow = layout.sheet.getLastRow();
  if (lastRow <= layout.headerRow) return { records: [], invalidRows: 0, invalidDetails: [] };
  const width = Math.max(layout.sheet.getLastColumn(), layout.dateColumn, layout.codeColumn,
    layout.nameColumn, layout.quantityColumn);
  const range = layout.sheet.getRange(layout.headerRow + 1, 1, lastRow - layout.headerRow, width);
  const values = range.getValues();
  const displays = range.getDisplayValues();
  const records = [];
  let invalidRows = 0;
  const invalidDetails = [];

  values.forEach(function (row, index) {
    const display = displays[index];
    const code = layout.codeColumn ? String(display[layout.codeColumn - 1] || "").trim() : "";
    const name = String(display[layout.nameColumn - 1] || "").trim();
    const date = parseStockValueDate_(row[layout.dateColumn - 1], display[layout.dateColumn - 1]);
    const quantity = parseIssueNumber_(row[layout.quantityColumn - 1]);
    const missing = [];
    if (!code && !name) missing.push("Malın adı və ya kodu");
    if (!date) missing.push("Tarix");
    if (!Number.isFinite(quantity) || quantity <= 0) missing.push("Verilən miqdar");
    if (!code && !name && !hasStockValue_(display[layout.dateColumn - 1])
        && !hasStockValue_(row[layout.quantityColumn - 1])) return;
    if (missing.length) {
      invalidRows += 1;
      invalidDetails.push({
        sheet: layout.sheet.getName(),
        row: layout.headerRow + index + 1,
        product: name || code,
        missing: missing
      });
      return;
    }
    records.push({
      date: date,
      sheet: layout.sheet.getName(),
      row: layout.headerRow + index + 1,
      code: code,
      name: name,
      quantity: quantity
    });
  });
  return { records: records, invalidRows: invalidRows, invalidDetails: invalidDetails };
}

function parseStockValueDate_(value, displayValue) {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  const text = String(displayValue || value || "").trim();
  let match = text.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (match) {
    const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12, 0, 0);
    return isNaN(date.getTime()) ? null : date;
  }
  match = text.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})/);
  if (match) {
    const date = new Date(Number(match[3]), Number(match[2]) - 1, Number(match[1]), 12, 0, 0);
    return isNaN(date.getTime()) ? null : date;
  }
  const parsed = new Date(text);
  return isNaN(parsed.getTime()) ? null : parsed;
}

function issueStockAndAppendJournal_(spreadsheet, record) {
  const cached = CacheService.getScriptCache().get("liman-issue:" + record.id);
  if (cached) return JSON.parse(cached);
  const journal = getIssueJournalLayout_(spreadsheet);
  const existingRow = findIssueJournalRequestRow_(journal, record.id);
  const stock = findIssueStockItem_(spreadsheet, record);
  if (existingRow) return { ok: true, processed: true, requestId: record.id, remaining: stock.quantity };
  if (record.quantity > stock.quantity + 0.0000001) {
    throw new Error("Qalıq kifayət etmir. Hazırda " + formatIssueNumber_(stock.quantity) + " " + (record.unit || "vahid") + " var.");
  }

  const oldQuantity = stock.quantity;
  const issuedCell = stock.issuedColumn ? stock.sheet.getRange(stock.row, stock.issuedColumn) : null;
  const journalRow = appendIssueJournalRow_(journal, record);
  const balanceCell = stock.sheet.getRange(stock.row, stock.quantityColumn);
  try {
    // The current balance in this workbook is calculated as starting + incoming - issued.
    // If the issued-total cell is a plain value, keep it in sync with the journal entry.
    if (issuedCell && !stock.issuedFormula) {
      issuedCell.setValue(stock.issuedQuantity + record.quantity);
    }
    if (stock.formula) {
      SpreadsheetApp.flush();
      const recalculated = parseIssueNumber_(balanceCell.getValue());
      const expected = Math.max(0, oldQuantity - record.quantity);
      if (!Number.isFinite(recalculated) || Math.abs(recalculated - expected) > 0.0001) {
        throw new Error("Paylama qeydi yazıldı, amma “Cari Qalıq” düsturu azalmanı hesablamadı. Dəyişiklik ləğv edildi; anbar qalığı düsturunu yoxlayın.");
      }
      stock.quantity = recalculated;
    } else {
      balanceCell.setValue(Math.max(0, oldQuantity - record.quantity));
      SpreadsheetApp.flush();
      stock.quantity = parseIssueNumber_(balanceCell.getValue());
    }
  } catch (error) {
    try {
      if (!stock.formula) balanceCell.setValue(oldQuantity);
      if (issuedCell && !stock.issuedFormula) issuedCell.setValue(stock.issuedQuantity);
      if (journal.sheet.getLastRow() >= journalRow) journal.sheet.deleteRow(journalRow);
      SpreadsheetApp.flush();
    } catch (_) {}
    throw error;
  }
  try {
    balanceCell.setNumberFormat("0.#########");
    if (issuedCell) issuedCell.setNumberFormat("0.#########");
  } catch (_) {
    // Format changes do not affect the saved quantities.
  }
  return { ok: true, processed: true, requestId: record.id, remaining: stock.quantity };
}

function findIssueStockItem_(spreadsheet, record) {
  const layout = getIssueStockLayout_(spreadsheet);
  const lastRow = layout.sheet.getLastRow();
  if (lastRow <= layout.headerRow) throw new Error("Anbar Qalığı vərəqində mallar yoxdur.");
  const width = Math.max(layout.sheet.getLastColumn(), layout.nameColumn, layout.quantityColumn, layout.shelfColumn);
  let rowNumber = Number(record.sheetRow);
  if (!Number.isInteger(rowNumber) || rowNumber <= layout.headerRow || rowNumber > lastRow) {
    // Older installed PWAs may not send sheetRow. Resolve only when the
    // product name plus its code/shelf identify exactly one stock row.
    const values = layout.sheet.getRange(layout.headerRow + 1, 1, lastRow - layout.headerRow, width).getDisplayValues();
    const matches = [];
    values.forEach(function (candidate, index) {
      const sameName = normalizeIssueText_(candidate[layout.nameColumn - 1]) === normalizeIssueText_(record.name);
      const sameCode = !record.code || !layout.codeColumn
        || normalizeIssueText_(candidate[layout.codeColumn - 1]) === normalizeIssueText_(record.code);
      const sameShelf = !record.shelf
        || normalizeIssueText_(candidate[layout.shelfColumn - 1]) === normalizeIssueText_(record.shelf);
      if (sameName && sameCode && sameShelf) matches.push(layout.headerRow + index + 1);
    });
    if (matches.length === 0) throw new Error("Anbar sətri tapılmadı. Mal siyahısını yeniləyin.");
    if (matches.length > 1) throw new Error("Bu mal anbar cədvəlində bir neçə eyni sətirdədir. Tətbiqi yeniləyib siyahıdan malı yenidən seçin.");
    rowNumber = matches[0];
  }
  const row = layout.sheet.getRange(rowNumber, 1, 1, width).getDisplayValues()[0];
  if (normalizeIssueText_(row[layout.nameColumn - 1]) !== normalizeIssueText_(record.name)
      || (record.code && layout.codeColumn && normalizeIssueText_(row[layout.codeColumn - 1]) !== normalizeIssueText_(record.code))
      || (record.shelf && normalizeIssueText_(row[layout.shelfColumn - 1]) !== normalizeIssueText_(record.shelf))) {
    throw new Error("Anbar sətri yenilənib. Mal siyahısını yeniləyib yenidən seçin.");
  }
  const balanceCell = layout.sheet.getRange(rowNumber, layout.quantityColumn);
  const quantity = parseIssueNumber_(balanceCell.getValue());
  if (!Number.isFinite(quantity) || quantity < 0) throw new Error("Seçilmiş malın cari qalığı ədədi deyil; cədvəli yoxlayın.");
  let issuedQuantity = 0;
  let issuedFormula = "";
  if (layout.issuedColumn) {
    const issuedCell = layout.sheet.getRange(rowNumber, layout.issuedColumn);
    const rawIssuedQuantity = issuedCell.getValue();
    issuedFormula = issuedCell.getFormula();
    issuedQuantity = rawIssuedQuantity === "" || rawIssuedQuantity === null
      ? 0
      : parseIssueNumber_(rawIssuedQuantity);
    if (!Number.isFinite(issuedQuantity) || issuedQuantity < 0) {
      throw new Error("Seçilmiş malın “Ümumi Verilən” göstəricisi ədədi deyil; cədvəli yoxlayın.");
    }
  }
  return { sheet: layout.sheet, row: rowNumber, quantityColumn: layout.quantityColumn,
    quantity: quantity, formula: balanceCell.getFormula(), issuedColumn: layout.issuedColumn,
    issuedQuantity: issuedQuantity, issuedFormula: issuedFormula };
}

function appendIssueJournalRow_(journal, record) {
  const sheet = journal.sheet;
  const rowNumber = Math.max(sheet.getLastRow() + 1, journal.headerRow + 1);
  const columns = journal.columns;
  const values = Array(Math.max(journal.idColumn, journal.visibleLastColumn)).fill("");
  if (columns.number > 0) values[columns.number - 1] = countIssueJournalRows_(journal) + 1;
  values[columns.date - 1] = dateValue_(record.date);
  if (columns.code > 0) values[columns.code - 1] = safeText_(record.code, 100);
  values[columns.name - 1] = safeText_(record.name, 200);
  values[columns.quantity - 1] = record.quantity;
  values[columns.unit - 1] = safeText_(record.unit, 60);
  values[columns.department - 1] = safeText_(record.department, 120);
  values[columns.recipient - 1] = safeText_(record.recipient, 120);
  if (columns.purpose > 0) values[columns.purpose - 1] = safeText_(record.purpose, 240);
  values[journal.idColumn - 1] = record.id;
  sheet.getRange(rowNumber, 1, 1, values.length).setValues([values]);
  try {
    sheet.setRowHeight(rowNumber, 34);
    sheet.getRange(rowNumber, 1, 1, journal.visibleLastColumn)
      .setBackground("#ffffff")
      .setFontColor("#19324b").setFontSize(10).setVerticalAlignment("middle")
      .setBorder(true, true, true, true, true, true, "#434343", SpreadsheetApp.BorderStyle.SOLID);
    sheet.getRange(rowNumber, columns.date).setNumberFormat("dd.mm.yyyy").setHorizontalAlignment("center");
    sheet.getRange(rowNumber, columns.quantity).setNumberFormat("0.#########").setHorizontalAlignment("center").setFontWeight("bold");
  } catch (_) {
    // Format changes are optional; do not stop the stock and journal transaction if style application fails.
  }
  return rowNumber;
}

function countIssueJournalRows_(journal) {
  const lastRow = journal.sheet.getLastRow();
  if (lastRow <= journal.headerRow) return 0;
  const cells = journal.sheet.getRange(journal.headerRow + 1, journal.columns.name, lastRow - journal.headerRow, 1).getDisplayValues();
  return cells.filter(function (row) { return String(row[0] || "").trim(); }).length;
}

function findIssueJournalRequestRow_(journal, requestId) {
  const lastRow = journal.sheet.getLastRow();
  if (lastRow <= journal.headerRow) return 0;
  const ids = journal.sheet.getRange(journal.headerRow + 1, journal.idColumn, lastRow - journal.headerRow, 1).getDisplayValues();
  const index = ids.findIndex(function (row) { return row[0] === requestId; });
  return index < 0 ? 0 : journal.headerRow + index + 1;
}

function validateIssueRecord_(record) {
  if (!record || typeof record !== "object") throw new Error("Təhvil məlumatı tapılmadı.");
  const id = validateIssueRequestId_(record.id);
  const name = String(record.name || "").trim();
  const code = String(record.code || "").trim();
  const shelf = String(record.shelf || "").trim();
  const hasSheetRow = record.sheetRow != null && String(record.sheetRow).trim() !== "";
  const sheetRow = hasSheetRow ? Number(record.sheetRow) : 0;
  const department = String(record.department || "").trim();
  const recipient = String(record.recipient || "").trim();
  const purpose = String(record.purpose || "").trim();
  const quantity = Number(record.quantity);
  const date = String(record.date || "").trim();
  const parsedDate = dateValue_(date);
  if (!name || name.length > 200) throw new Error("Malın adı düzgün deyil.");
  if (!department || department.length > 120) throw new Error("Şöbənin adını düzgün yazın.");
  if (!recipient || recipient.length > 120) throw new Error("Malı götürən işçinin adını düzgün yazın.");
  if (purpose.length > 240) throw new Error("İstifadə məqsədi 240 simvoldan çox ola bilməz.");
  if (!Number.isFinite(quantity) || quantity <= 0 || quantity > 100000000) throw new Error("Verilən miqdar düzgün deyil.");
  if (hasSheetRow && (!Number.isInteger(sheetRow) || sheetRow < 1)) throw new Error("Anbar sətri düzgün deyil. Mal siyahısını yeniləyin.");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || isNaN(parsedDate.getTime())
      || parsedDate.getFullYear() !== Number(date.slice(0, 4))
      || parsedDate.getMonth() + 1 !== Number(date.slice(5, 7))
      || parsedDate.getDate() !== Number(date.slice(8, 10))) throw new Error("Tarix düzgün deyil.");
  return { id: id, name: name, code: code, shelf: shelf, sheetRow: sheetRow, department: department,
    recipient: recipient, purpose: purpose, quantity: quantity, unit: String(record.unit || "").trim(), date: date };
}

function findIssueHeaderRow_(sheet, predicate) {
  const rowCount = Math.min(Math.max(sheet.getLastRow(), 1), 50);
  const columnCount = Math.min(Math.max(sheet.getLastColumn(), 1), 20);
  const rows = sheet.getRange(1, 1, rowCount, columnCount).getDisplayValues();
  for (let index = 0; index < rows.length; index++) {
    if (predicate(rows[index].map(normalizeIssueText_))) return index + 1;
  }
  return 0;
}

function getIssueHeaders_(sheet, rowNumber) {
  const columns = Math.min(Math.max(sheet.getLastColumn(), 1), 20);
  return sheet.getRange(rowNumber, 1, 1, columns).getDisplayValues()[0].map(normalizeIssueText_);
}

function findIssueHeader_(headers, aliases) {
  for (let aliasIndex = 0; aliasIndex < aliases.length; aliasIndex++) {
    const alias = normalizeIssueText_(aliases[aliasIndex]);
    const index = headers.findIndex(function (header) {
      return header === alias || (alias.length > 3 && header.indexOf(alias) >= 0);
    });
    if (index >= 0) return index + 1;
  }
  return 0;
}

function hasIssueHeader_(headers, aliases) {
  return findIssueHeader_(headers, aliases) > 0;
}

function normalizeIssueText_(value) {
  return normalizeHeader_(value).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ");
}

function parseIssueNumber_(value) {
  if (typeof value === "number") return value;
  let text = String(value == null ? "" : value).trim().replace(/[^\d,.-]/g, "");
  if (!text) return NaN;
  const comma = text.lastIndexOf(",");
  const dot = text.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) {
    const decimal = comma > dot ? "," : ".";
    const grouping = decimal === "," ? "." : ",";
    text = text.split(grouping).join("");
    if (decimal === ",") text = text.replace(",", ".");
  } else if (comma >= 0) {
    text = text.replace(",", ".");
  }
  return Number(text);
}

function formatIssueNumber_(value) {
  return Number(value || 0).toLocaleString("az-AZ", { maximumFractionDigits: 9 });
}
