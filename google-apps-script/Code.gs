/**
 * Google Apps Script backend voor Lastige Regelsituaties — Princenbosch
 *
 * Script Properties (Projectinstellingen -> Scripteigenschappen):
 * - ADMIN_PASSWORD          (verplicht) Wachtwoord voor Beheer (bewerken/verwijderen)
 * - DRIVE_FOLDER_ID         (optioneel) Map-ID in Google Drive voor geüploade foto's.
 *                           Als leeg, maakt het script automatisch de map "RegelSituaties_Fotos" aan.
 * - CLUB_CODE               (optioneel) Gedeelde clubcode voor het plaatsen van nieuwe situaties.
 *                           Laat leeg als iedereen zonder code mag plaatsen.
 * - REQUIRE_CODE_FOR_READ   (optioneel) Zet op "true" als ook het bekijken achter de CLUB_CODE moet.
 */

var SHEET_NAME = 'Situaties';
var HEADERS = [
  'id',
  'lus',
  'hole',
  'title',
  'situation',
  'rule_applied',
  'notes',
  'author',
  'photos_json',
  'created_at',
  'updated_at',
];

var ADMIN_SESSION_TTL_SECONDS = 7200; // 2 uur
var MAX_LOGIN_ATTEMPTS = 5;
var LOCKOUT_SECONDS = 300; // 5 minuten

function doGet() {
  return jsonResponse({
    ok: true,
    data: { status: 'Lastige Regelsituaties API actief' },
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    var body = JSON.parse(raw);
    var action = body.action || '';

    switch (action) {
      case 'getAll':
        return handleGetAll(body);
      case 'uploadPhoto':
        return handleUploadPhoto(body);
      case 'createSituation':
        return handleCreateSituation(body);
      case 'loginAdmin':
        return handleLoginAdmin(body);
      case 'logoutAdmin':
        return handleLogoutAdmin(body);
      case 'updateSituation':
        return handleUpdateSituation(body);
      case 'deleteSituation':
        return handleDeleteSituation(body);
      case 'importSituations':
        return handleImportSituations(body);
      default:
        return jsonResponse({ ok: false, error: 'Onbekende actie: ' + action });
    }
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getProp(key) {
  return (PropertiesService.getScriptProperties().getProperty(key) || '').trim();
}

function assertClubCodeIfRequired(body, isRead) {
  var configured = getProp('CLUB_CODE');
  if (!configured) return;

  if (isRead) {
    var requireForRead = getProp('REQUIRE_CODE_FOR_READ').toLowerCase() === 'true';
    if (!requireForRead) return;
  }

  var provided = String(body.clubCode || '').trim();
  if (provided !== configured) {
    throw new Error('CLUB_CODE_REQUIRED');
  }
}

function assertAdminToken(body) {
  var token = String(body.adminToken || '').trim();
  if (!token) {
    throw new Error('ADMIN_SESSION_EXPIRED');
  }
  var cache = CacheService.getScriptCache();
  var valid = cache.get('admin_token_' + token);
  if (!valid) {
    throw new Error('ADMIN_SESSION_EXPIRED');
  }
}

function handleLoginAdmin(body) {
  var expected = getProp('ADMIN_PASSWORD');
  if (!expected) {
    throw new Error(
      'ADMIN_PASSWORD is nog niet ingesteld in Scripteigenschappen van Google Apps Script.'
    );
  }

  var cache = CacheService.getScriptCache();
  if (cache.get('admin_locked')) {
    throw new Error('Te veel foutieve pogingen. Probeer het over 5 minuten opnieuw.');
  }

  var provided = String(body.adminPassword || '');
  if (provided !== expected) {
    var attempts = Number(cache.get('admin_attempts') || '0') + 1;
    if (attempts >= MAX_LOGIN_ATTEMPTS) {
      cache.put('admin_locked', '1', LOCKOUT_SECONDS);
      cache.remove('admin_attempts');
      throw new Error('Te veel foutieve pogingen. Beheer is 5 minuten vergrendeld.');
    }
    cache.put('admin_attempts', String(attempts), LOCKOUT_SECONDS);
    throw new Error('Onjuist beheerwachtwoord.');
  }

  cache.remove('admin_attempts');
  var token = Utilities.getUuid() + '-' + new Date().getTime();
  cache.put('admin_token_' + token, '1', ADMIN_SESSION_TTL_SECONDS);
  return jsonResponse({ ok: true, data: { token: token } });
}

function handleLogoutAdmin(body) {
  var token = String(body.adminToken || '').trim();
  if (token) {
    CacheService.getScriptCache().remove('admin_token_' + token);
  }
  return jsonResponse({ ok: true, data: { ok: true } });
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    var sheets = ss.getSheets();
    for (var i = 0; i < sheets.length; i++) {
      if (sheets[i].getName().trim().toLowerCase() === SHEET_NAME.toLowerCase()) {
        sheet = sheets[i];
        break;
      }
    }
  }
  if (!sheet) {
    try {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
    } catch (e) {
      sheet = ss.getSheetByName(SHEET_NAME);
      if (!sheet) throw e;
    }
  } else if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

function getOrCreatePhotoFolder() {
  var folderId = getProp('DRIVE_FOLDER_ID');
  if (folderId) {
    try {
      return DriveApp.getFolderById(folderId);
    } catch (e) {
      // val terug op zoeken/aanmaken als ID ongeldig is
    }
  }
  var folders = DriveApp.getFoldersByName('RegelSituaties_Fotos');
  var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('RegelSituaties_Fotos');
  PropertiesService.getScriptProperties().setProperty('DRIVE_FOLDER_ID', folder.getId());
  return folder;
}

function getOrCreateSubfolder(parentFolder, name) {
  var existing = parentFolder.getFoldersByName(name);
  return existing.hasNext() ? existing.next() : parentFolder.createFolder(name);
}

function getTargetPhotoFolder(lus, hole) {
  var root = getOrCreatePhotoFolder();
  var lusCode = String(lus || '').trim().toUpperCase();
  if (!lusCode) return root;

  if (lusCode === 'ALGEMEEN') {
    return getOrCreateSubfolder(root, 'algemeen');
  }

  var lusFolderName =
    lusCode === 'PAR3' ? 'par_3' : 'lus_' + lusCode.toLowerCase().replace(/[^a-z0-9]/g, '');
  var lusFolder = getOrCreateSubfolder(root, lusFolderName);

  var holeStr = hole === null || hole === undefined || hole === '' ? '' : String(hole).trim();
  var holeNum = holeStr ? Number(holeStr) : NaN;
  var holeFolderName =
    !isNaN(holeNum) && holeNum >= 1 && holeNum <= 9 ? 'hole_' + holeNum : 'algemeen';

  return getOrCreateSubfolder(lusFolder, holeFolderName);
}

function sanitizeFilePart(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
}

function readAllSituations() {
  var sheet = getOrCreateSheet();
  var lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];

  var values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
  var list = [];

  for (var i = 0; i < values.length; i++) {
    var row = values[i];
    if (!row[0]) continue;

    var photos = [];
    if (row[8]) {
      try {
        var parsed = JSON.parse(String(row[8]));
        if (Array.isArray(parsed)) photos = parsed;
      } catch (e) {
        photos = [];
      }
    }

    var holeVal = row[2];
    var holeNum =
      holeVal === '' || holeVal === null || holeVal === undefined ? null : Number(holeVal);
    if (holeNum !== null && (isNaN(holeNum) || holeNum < 1 || holeNum > 9)) {
      holeNum = null;
    }

    list.push({
      id: String(row[0]),
      lus: String(row[1] || 'A'),
      hole: holeNum,
      title: String(row[3] || ''),
      situation: String(row[4] || ''),
      rule_applied: String(row[5] || ''),
      notes: String(row[6] || ''),
      author: String(row[7] || ''),
      photos: photos,
      created_at: String(row[9] || ''),
      updated_at: String(row[10] || row[9] || ''),
    });
  }

  return list;
}

function buildAppData() {
  return {
    situations: readAllSituations(),
    requiresClubCodeForPost: Boolean(getProp('CLUB_CODE')),
  };
}

function handleGetAll(body) {
  assertClubCodeIfRequired(body, true);
  return jsonResponse({ ok: true, data: buildAppData() });
}

function handleUploadPhoto(body) {
  // Toestaan met geldige clubcode OF geldige adminToken
  var hasAdmin = false;
  if (body.adminToken) {
    try {
      assertAdminToken(body);
      hasAdmin = true;
    } catch (e) {
      hasAdmin = false;
    }
  }
  if (!hasAdmin) {
    assertClubCodeIfRequired(body, false);
  }

  var base64Data = String(body.base64Data || '');
  if (!base64Data) {
    throw new Error('Geen foto-gegevens ontvangen.');
  }

  var mimeType = String(body.mimeType || 'image/jpeg');
  var fileName = String(body.fileName || 'foto.jpg');
  var caption = String(body.caption || '').trim();
  var titleSlug = sanitizeFilePart(body.title);
  var prefix = titleSlug ? titleSlug + '_' : '';

  var bytes = Utilities.base64Decode(base64Data);
  var blob = Utilities.newBlob(bytes, mimeType, prefix + new Date().getTime() + '_' + fileName);

  var folder = getTargetPhotoFolder(body.lus, body.hole);
  var file = folder.createFile(blob);
  file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

  var fileId = file.getId();
  var photoObj = {
    id: Utilities.getUuid(),
    fileId: fileId,
    url: 'https://drive.google.com/thumbnail?id=' + fileId + '&sz=w1600',
    caption: caption || undefined,
  };

  return jsonResponse({ ok: true, data: photoObj });
}

function handleCreateSituation(body) {
  assertClubCodeIfRequired(body, false);

  var situation = String(body.situation || '').trim();
  var ruleApplied = String(body.rule_applied || '').trim();
  if (!situation) {
    throw new Error('Omschrijf eerst de situatie.');
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getOrCreateSheet();
    var now = new Date().toISOString();
    var id = Utilities.getUuid();
    var lus = String(body.lus || 'A').toUpperCase();
    var hole =
      body.hole === null || body.hole === undefined || body.hole === '' ? '' : Number(body.hole);
    var photos = Array.isArray(body.photos) ? body.photos : [];

    sheet.appendRow([
      id,
      lus,
      hole,
      String(body.title || '').trim(),
      situation,
      ruleApplied,
      String(body.notes || '').trim(),
      String(body.author || '').trim(),
      JSON.stringify(photos),
      now,
      now,
    ]);

    return jsonResponse({ ok: true, data: buildAppData() });
  } finally {
    lock.releaseLock();
  }
}

function buildDupKey(lus, hole, situationText) {
  var lusPart = String(lus || 'A').trim().toUpperCase();
  var holePart = hole === null || hole === undefined || hole === '' ? 'GEN' : String(Number(hole));
  var textPart = String(situationText || '').trim().replace(/\s+/g, ' ').toLowerCase();
  return lusPart + '|' + holePart + '|' + textPart;
}

function buildTitleKey(lus, hole, titleText) {
  var titlePart = String(titleText || '').trim().replace(/\s+/g, ' ').toLowerCase();
  if (!titlePart) return '';
  var lusPart = String(lus || 'A').trim().toUpperCase();
  var holePart = hole === null || hole === undefined || hole === '' ? 'GEN' : String(Number(hole));
  return lusPart + '|' + holePart + '|TITLE|' + titlePart;
}

function handleImportSituations(body) {
  assertAdminToken(body);

  var items = Array.isArray(body.items) ? body.items : [];
  if (items.length === 0) {
    throw new Error('Geen regelsituaties ontvangen om te importeren.');
  }

  var conflictMode = String(body.conflictMode || '').toLowerCase();
  if (conflictMode !== 'update' && conflictMode !== 'skip' && conflictMode !== 'add') {
    conflictMode = body.skipDuplicates === false ? 'add' : 'skip';
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getOrCreateSheet();
    var existingRows = [];
    var byTitle = {};
    var byDup = {};

    if (conflictMode !== 'add') {
      var lastRow = sheet.getLastRow();
      if (lastRow > 1) {
        var vals = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
        for (var i = 0; i < vals.length; i++) {
          var row = vals[i];
          if (!row[0]) continue;
          var entry = {
            rowIndex: i + 2,
            id: String(row[0]),
            lus: String(row[1] || 'A').trim().toUpperCase(),
            hole: row[2] === '' || row[2] === null || row[2] === undefined ? '' : Number(row[2]),
            title: String(row[3] || ''),
            situation: String(row[4] || ''),
            rule_applied: String(row[5] || ''),
            notes: String(row[6] || ''),
            author: String(row[7] || ''),
            photosJson: String(row[8] || '[]'),
            created_at: String(row[9] || ''),
          };
          existingRows.push(entry);
          var tKey = buildTitleKey(entry.lus, entry.hole, entry.title);
          if (tKey && !byTitle[tKey]) byTitle[tKey] = entry;
          var dKey = buildDupKey(entry.lus, entry.hole, entry.situation);
          if (!byDup[dKey]) byDup[dKey] = entry;
        }
      }
    }

    var nowMs = new Date().getTime();
    var rowsToInsert = [];
    var updatedCount = 0;
    var skippedCount = 0;

    for (var j = 0; j < items.length; j++) {
      var item = items[j] || {};
      var sitText = String(item.situation || '').trim();
      if (!sitText) continue;

      var lus = String(item.lus || 'A').trim().toUpperCase();
      var holeVal =
        item.hole === null || item.hole === undefined || item.hole === ''
          ? ''
          : Number(item.hole);
      if (lus === 'ALGEMEEN') {
        holeVal = '';
      } else if (holeVal !== '' && (isNaN(holeVal) || holeVal < 1 || holeVal > 9)) {
        holeVal = '';
      }

      var titleText = String(item.title || '').trim();
      var ruleText = String(item.rule_applied || '').trim();
      var notesText = String(item.notes || '').trim();
      var authorText = String(item.author || '').trim();
      var photos = Array.isArray(item.photos) ? item.photos : [];
      var ts = new Date(nowMs + j).toISOString();

      var matched = null;
      if (conflictMode !== 'add') {
        var tk = buildTitleKey(lus, holeVal, titleText);
        if (tk && byTitle[tk]) {
          matched = byTitle[tk];
        } else {
          var dk = buildDupKey(lus, holeVal, sitText);
          if (byDup[dk]) matched = byDup[dk];
        }
      }

      if (matched) {
        if (conflictMode === 'skip') {
          skippedCount += 1;
          continue;
        }
        // conflictMode === 'update': werk bestaande rij bij (behoud foto's/auteur/created_at indien leeg)
        var finalTitle = titleText || matched.title;
        var finalRule = ruleText || matched.rule_applied;
        var finalNotes = notesText || matched.notes;
        var finalAuthor = authorText || matched.author;
        var finalPhotosJson = photos.length > 0 ? JSON.stringify(photos) : matched.photosJson;
        var finalCreated = matched.created_at || ts;

        sheet
          .getRange(matched.rowIndex, 1, 1, HEADERS.length)
          .setValues([
            [
              matched.id,
              lus,
              holeVal,
              finalTitle,
              sitText,
              finalRule,
              finalNotes,
              finalAuthor,
              finalPhotosJson,
              finalCreated,
              ts,
            ],
          ]);
        updatedCount += 1;
        continue;
      }

      var newId = Utilities.getUuid();
      var newPhotosJson = JSON.stringify(photos);
      rowsToInsert.push([
        newId,
        lus,
        holeVal,
        titleText,
        sitText,
        ruleText,
        notesText,
        authorText,
        newPhotosJson,
        ts,
        ts,
      ]);

      if (conflictMode !== 'add') {
        var newEntry = {
          rowIndex: -1,
          id: newId,
          lus: lus,
          hole: holeVal,
          title: titleText,
          situation: sitText,
          rule_applied: ruleText,
          notes: notesText,
          author: authorText,
          photosJson: newPhotosJson,
          created_at: ts,
        };
        var ntk = buildTitleKey(lus, holeVal, titleText);
        if (ntk && !byTitle[ntk]) byTitle[ntk] = newEntry;
        var ndk = buildDupKey(lus, holeVal, sitText);
        if (!byDup[ndk]) byDup[ndk] = newEntry;
      }
    }

    if (rowsToInsert.length > 0) {
      var startRow = sheet.getLastRow() + 1;
      sheet.getRange(startRow, 1, rowsToInsert.length, HEADERS.length).setValues(rowsToInsert);
    }

    return jsonResponse({
      ok: true,
      data: {
        data: buildAppData(),
        addedCount: rowsToInsert.length,
        updatedCount: updatedCount,
        skippedCount: skippedCount,
      },
    });
  } finally {
    lock.releaseLock();
  }
}

function handleUpdateSituation(body) {
  // Toestaan met geldige adminToken OF (voor regulier bijwerken) geldige clubcode
  var hasAdmin = false;
  if (body.adminToken) {
    try {
      assertAdminToken(body);
      hasAdmin = true;
    } catch (e) {
      throw e;
    }
  }
  if (!hasAdmin) {
    assertClubCodeIfRequired(body, false);
  }

  var id = String(body.id || '').trim();
  if (!id) throw new Error('Situatie-ID ontbreekt.');

  var situationText = String(body.situation || '').trim();
  if (!situationText) throw new Error('Omschrijf eerst de situatie.');

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getOrCreateSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) throw new Error('Regelsituatie niet gevonden.');

    var ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    var rowIndex = -1;
    for (var i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === id) {
        rowIndex = i + 2;
        break;
      }
    }
    if (rowIndex === -1) throw new Error('Regelsituatie niet gevonden.');

    var createdAt = String(sheet.getRange(rowIndex, 10).getValue() || new Date().toISOString());
    var now = new Date().toISOString();
    var lus = String(body.lus || 'A').toUpperCase();
    var hole =
      body.hole === null || body.hole === undefined || body.hole === '' ? '' : Number(body.hole);
    var photos = Array.isArray(body.photos) ? body.photos : [];

    sheet
      .getRange(rowIndex, 1, 1, HEADERS.length)
      .setValues([
        [
          id,
          lus,
          hole,
          String(body.title || '').trim(),
          String(body.situation || '').trim(),
          String(body.rule_applied || '').trim(),
          String(body.notes || '').trim(),
          String(body.author || '').trim(),
          JSON.stringify(photos),
          createdAt,
          now,
        ],
      ]);

    // Verwijderde foto's ook opruimen in Google Drive
    if (Array.isArray(body.removedPhotoFileIds)) {
      trashDriveFiles(body.removedPhotoFileIds);
    }

    return jsonResponse({ ok: true, data: buildAppData() });
  } finally {
    lock.releaseLock();
  }
}

function handleDeleteSituation(body) {
  assertAdminToken(body);

  var id = String(body.situationId || '').trim();
  if (!id) throw new Error('Situatie-ID ontbreekt.');

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var sheet = getOrCreateSheet();
    var lastRow = sheet.getLastRow();
    if (lastRow <= 1) throw new Error('Regelsituatie niet gevonden.');

    var rows = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
    var rowIndex = -1;
    var photosJson = '';
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][0]) === id) {
        rowIndex = i + 2;
        photosJson = String(rows[i][8] || '');
        break;
      }
    }
    if (rowIndex === -1) throw new Error('Regelsituatie niet gevonden.');

    sheet.deleteRow(rowIndex);

    // Gekoppelde foto's opruimen in Google Drive
    if (photosJson) {
      try {
        var photos = JSON.parse(photosJson);
        if (Array.isArray(photos)) {
          var fileIds = photos
            .map(function (p) {
              return p && p.fileId ? String(p.fileId) : '';
            })
            .filter(Boolean);
          trashDriveFiles(fileIds);
        }
      } catch (e) {
        // negeer parsefout
      }
    }

    return jsonResponse({ ok: true, data: buildAppData() });
  } finally {
    lock.releaseLock();
  }
}

function trashDriveFiles(fileIds) {
  for (var i = 0; i < fileIds.length; i++) {
    var fid = String(fileIds[i] || '').trim();
    if (!fid) continue;
    try {
      DriveApp.getFileById(fid).setTrashed(true);
    } catch (e) {
      // bestand bestaat mogelijk al niet meer
    }
  }
}
