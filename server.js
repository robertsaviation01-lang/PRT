const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const HOST = process.env.HOST || "0.0.0.0";
const PORT = Number(process.env.PORT || 3000);
const AUTH_USER = process.env.AUTH_USER || "";
const AUTH_PASSWORD = process.env.AUTH_PASSWORD || "";
const AUTH_ENABLED = Boolean(AUTH_USER && AUTH_PASSWORD);
const APP_ROOT = __dirname;
const DATA_DIR = path.join(APP_ROOT, "data");
const STATE_PATH = path.join(DATA_DIR, "shared-state.json");
const TASK_ID_ALIASES = {
  "SCH-00": "T0-01",
  "GOV-01": "PM-D1",
  "GOV-02": "PM-D2",
  "GOV-03": "PM-D3",
  "GOV-04": "PM-D4",
  "GOV-05": "PM-D5",
  "SUP-01": "PM-D7",
  "SUP-02": "PM-D4",
  "CMP-01": "AC1-01",
  "PH2-01": "AC1-02",
  "PH3-01": "AC1-03",
  "PH4-01": "AC1-04",
  "CMP-03": "AC2-01",
  "PH2-03": "AC2-02",
  "PH2-02": "AC2-03",
  "PH3-02": "AC2-04",
  "PH4-03": "AC2-05",
  "CMP-04": "AC3-01",
  "PH2-04": "AC3-02",
  "CMP-02": "AC3-03",
  "PH4-02": "AC3-04",
  "PH4-04": "AC3-05"
};

const DEFAULT_START_DATE = "2026-05-01";
const BASE_TASKS = [
  ["PM-D1", "Contractor", true],
  ["PM-D2", "Contractor"],
  ["PM-D3", "Contractor"],
  ["PM-D4", "Contractor"],
  ["PM-D5", "Contractor"],
  ["PM-D6", "Contractor"],
  ["PM-D7", "Contractor"],
  ["PM-D8", "Contractor"],
  ["PM-D9", "Contractor"],
  ["T0-01", "AceHawk PM"],
  ["AC1-01", "Export Compliance"],
  ["AC1-02", "Production Lead"],
  ["AC1-03", "Flight Test"],
  ["AC1-04", "Delivery Lead"],
  ["AC2-01", "Export Compliance"],
  ["AC2-02", "Production Lead"],
  ["AC2-03", "Engineering"],
  ["AC2-04", "Flight Test"],
  ["AC2-05", "Delivery Lead"],
  ["AC3-01", "Export Compliance"],
  ["AC3-02", "Production Lead"],
  ["AC3-03", "Engineering"],
  ["AC3-04", "Flight Test"],
  ["AC3-05", "Delivery Lead"],
  ["PH1-01", "Contracts"],
  ["CP-01", "Contracts"],
  ["CP-02", "Contracts"],
  ["CP-03", "Contracts"],
  ["PH1-02", "Supply Chain"],
  ["SUP-03", "Logistics"],
  ["SUP-04", "Training Lead"],
  ["SUP-05", "Support Manager"]
];

const AIRCRAFT_PHASE_BASE_TASK_DEFINITIONS = [
  ["PH1-D1", "Customer"],
  ["PH1-D2", "Contractor"],
  ["PH1-D3", "Customer"],
  ["PH1-D4", "NSPA"],
  ["PH2-D1", "Contractor"],
  ["PH2-D2", "Contractor"],
  ["PH2-D3", "Customer"],
  ["PH2-D4", "Contractor"],
  ["PH3-D1", "Contractor"],
  ["PH3-D2", "Contractor"],
  ["PH3-D4", "Contractor"],
  ["PH3-D5", "Contractor"],
  ["PH3-D6-S", "Contractor"],
  ["PH3-D6-C", "Customer"],
  ["PH4-D1", "Customer"],
  ["PH4-D2", "Contractor"],
  ["PH4-D3", "Contractor"],
  ["PH4-D4", "NSPA"],
  ["PH5-A", "Contractor"],
  ["PH5-B", "Contractor"],
  ["PH5-C", "Contractor"],
  ["PH5-D", "Contractor"],
  ["PH5-E", "Contractor"],
  ["PH5-F", "Contractor"],
  ["PH5-G", "Contractor"]
];

function buildAircraftPhaseBaseTasks() {
  return ["AC1", "AC2", "AC3"].flatMap((aircraft) =>
    AIRCRAFT_PHASE_BASE_TASK_DEFINITIONS.map(([suffix, owner]) => [`${aircraft}-${suffix}`, owner])
  );
}

BASE_TASKS.push(...buildAircraftPhaseBaseTasks());

start().catch((error) => {
  console.error(error);
  process.exit(1);
});

function checkAuth(request, response) {
  if (!AUTH_ENABLED) {
    return true;
  }

  const authHeader = request.headers["authorization"] || "";
  if (!authHeader.startsWith("Basic ")) {
    response.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="PRT Programme", charset="UTF-8"',
      "Content-Type": "application/json"
    });
    response.end(JSON.stringify({ error: "Authentication required" }));
    return false;
  }

  let user, password;
  try {
    const decoded = Buffer.from(authHeader.slice(6), "base64").toString("utf8");
    const colon = decoded.indexOf(":");
    if (colon === -1) throw new Error("bad format");
    user = decoded.slice(0, colon);
    password = decoded.slice(colon + 1);
  } catch {
    response.writeHead(400, { "Content-Type": "application/json" });
    response.end(JSON.stringify({ error: "Malformed Authorization header" }));
    return false;
  }

  const expectedUser = Buffer.from(AUTH_USER, "utf8");
  const expectedPassword = Buffer.from(AUTH_PASSWORD, "utf8");
  const givenUser = Buffer.from(user, "utf8");
  const givenPassword = Buffer.from(password, "utf8");

  // Timing-safe comparison to prevent enumeration attacks
  const userMatch =
    givenUser.length === expectedUser.length &&
    crypto.timingSafeEqual(givenUser, expectedUser);
  const passMatch =
    givenPassword.length === expectedPassword.length &&
    crypto.timingSafeEqual(givenPassword, expectedPassword);

  if (!userMatch || !passMatch) {
    response.writeHead(401, {
      "WWW-Authenticate": 'Basic realm="PRT Programme", charset="UTF-8"',
      "Content-Type": "application/json"
    });
    response.end(JSON.stringify({ error: "Invalid credentials" }));
    return false;
  }

  return true;
}

async function start() {
  await ensureStateFile();

  const server = http.createServer(async (request, response) => {
    try {
      if (!checkAuth(request, response)) {
        return;
      }

      if (request.url === "/api/state" && request.method === "GET") {
        await handleGetState(response);
        return;
      }

      if (request.url === "/api/state" && request.method === "PUT") {
        await handlePutState(request, response);
        return;
      }

      if (request.method === "GET") {
        await serveStaticAsset(request.url || "/", response);
        return;
      }

      writeJson(response, 405, { error: "Method not allowed" });
    } catch (error) {
      writeJson(response, 500, { error: error.message || "Server error" });
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`PRT action list server running at http://localhost:${PORT}`);
  });
}

async function handleGetState(response) {
  const payload = await readStateFile();
  writeJson(response, 200, payload);
}

async function handlePutState(request, response) {
  const incoming = await readRequestJson(request);
  if (!incoming || typeof incoming !== "object" || !incoming.state || !incoming.state.tasks) {
    writeJson(response, 400, { error: "Invalid state payload" });
    return;
  }

  const current = await readStateFile();
  if (incoming.version && current.version && incoming.version !== current.version) {
    writeJson(response, 409, { error: "Version conflict", version: current.version, updatedAt: current.updatedAt });
    return;
  }

  const updated = {
    version: createVersion(),
    updatedAt: new Date().toISOString(),
    reason: typeof incoming.reason === "string" ? incoming.reason : "User update",
    state: sanitizeState(incoming.state)
  };

  await fs.writeFile(STATE_PATH, `${JSON.stringify(updated, null, 2)}\n`, "utf8");
  writeJson(response, 200, updated);
}

async function serveStaticAsset(urlPath, response) {
  const safePath = urlPath === "/" ? "/index.html" : urlPath;
  const assetPath = path.normalize(path.join(APP_ROOT, decodeURIComponent(safePath)));
  if (!assetPath.startsWith(APP_ROOT)) {
    writeJson(response, 403, { error: "Forbidden" });
    return;
  }

  try {
    const stat = await fs.stat(assetPath);
    if (stat.isDirectory()) {
      await serveStaticAsset(path.join(safePath, "index.html"), response);
      return;
    }

    const content = await fs.readFile(assetPath);
    const isAppShellAsset = [".html", ".css", ".js", ".webmanifest"].includes(path.extname(assetPath).toLowerCase());
    response.writeHead(200, {
      "Content-Type": getContentType(assetPath),
      "Cache-Control": assetPath.endsWith("sw.js") || isAppShellAsset ? "no-store" : "public, max-age=60"
    });
    response.end(content);
  } catch {
    response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Not found");
  }
}

function writeJson(response, statusCode, payload) {
  response.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  response.end(JSON.stringify(payload));
}

async function readRequestJson(request) {
  const chunks = [];
  for await (const chunk of request) {
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString("utf8");
  return body ? JSON.parse(body) : null;
}

async function ensureStateFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(STATE_PATH);
  } catch {
    const initial = {
      version: createVersion(),
      updatedAt: new Date().toISOString(),
      reason: "Initial shared state",
      state: createDefaultState()
    };
    await fs.writeFile(STATE_PATH, `${JSON.stringify(initial, null, 2)}\n`, "utf8");
  }
}

async function readStateFile() {
  const raw = await fs.readFile(STATE_PATH, "utf8");
  const parsed = JSON.parse(raw);
  return {
    ...parsed,
    state: sanitizeState(parsed.state)
  };
}

function createDefaultState() {
  const tasks = {};
  for (const [taskId, owner, isFirst] of BASE_TASKS) {
    tasks[taskId] = {
      owner,
      status: isFirst ? "in-progress" : "not-started",
      progress: isFirst ? 15 : 0,
      notes: "",
      documents: []
    };
  }

  return {
    contractStartDate: DEFAULT_START_DATE,
    planningMode: "master-locked",
    ownerFilter: "all",
    statusFilter: "all",
    searchTerm: "",
    phaseFilter: "all",
    tasks
  };
}

function sanitizeState(candidate) {
  const defaults = createDefaultState();
  const incomingTasksRaw = candidate && typeof candidate === "object" ? candidate.tasks || {} : {};
  const incomingTasks = normalizeTaskMap(incomingTasksRaw);
  const tasks = { ...defaults.tasks };

  for (const [taskId, taskState] of Object.entries(incomingTasks)) {
    if (!tasks[taskId] || !taskState || typeof taskState !== "object") {
      continue;
    }

    tasks[taskId] = {
      owner: typeof taskState.owner === "string" ? taskState.owner : tasks[taskId].owner,
      status: ["not-started", "in-progress", "blocked", "done"].includes(taskState.status) ? taskState.status : tasks[taskId].status,
      progress: Number.isFinite(Number(taskState.progress)) ? Math.max(0, Math.min(100, Number(taskState.progress))) : tasks[taskId].progress,
      notes: typeof taskState.notes === "string" ? taskState.notes : tasks[taskId].notes,
      documents: sanitizeDocuments(taskState.documents, taskState)
    };
  }

  return {
    contractStartDate: typeof candidate?.contractStartDate === "string" ? candidate.contractStartDate : defaults.contractStartDate,
    planningMode: ["master-locked", "shift-all"].includes(candidate?.planningMode) ? candidate.planningMode : defaults.planningMode,
    ownerFilter: typeof candidate?.ownerFilter === "string" ? candidate.ownerFilter : defaults.ownerFilter,
    statusFilter: typeof candidate?.statusFilter === "string" ? candidate.statusFilter : defaults.statusFilter,
    searchTerm: typeof candidate?.searchTerm === "string" ? candidate.searchTerm : defaults.searchTerm,
    phaseFilter: typeof candidate?.phaseFilter === "string" ? candidate.phaseFilter : defaults.phaseFilter,
    tasks
  };
}

function sanitizeDocuments(documents, legacyTaskState) {
  const result = [];

  // Migrate legacy flat fields if present
  const legacyData = legacyTaskState?.documentData;
  const legacyFileName = legacyTaskState?.documentFileName;
  const legacyUrl = (legacyTaskState?.documentUrl || "").trim();

  if (typeof legacyData === "string" && legacyData && typeof legacyFileName === "string" && legacyFileName) {
    result.push({
      id: `migrated-file-${Date.now()}`,
      type: "upload",
      name: legacyFileName,
      fileName: legacyFileName,
      data: legacyData,
      contentType: typeof legacyTaskState?.documentContentType === "string" ? legacyTaskState.documentContentType : "application/octet-stream",
      addedAt: typeof legacyTaskState?.documentUpdatedAt === "string" ? legacyTaskState.documentUpdatedAt : new Date().toISOString()
    });
  }

  if (legacyUrl) {
    result.push({
      id: `migrated-url-${Date.now()}`,
      type: "url",
      name: legacyUrl,
      url: legacyUrl,
      addedAt: typeof legacyTaskState?.documentUpdatedAt === "string" ? legacyTaskState.documentUpdatedAt : new Date().toISOString()
    });
  }

  if (!Array.isArray(documents)) {
    return result;
  }

  for (const doc of documents) {
    if (!doc || typeof doc !== "object") {
      continue;
    }

    if (doc.type === "upload" && typeof doc.data === "string" && typeof doc.fileName === "string") {
      result.push({
        id: typeof doc.id === "string" ? doc.id : `file-${Date.now()}`,
        type: "upload",
        name: typeof doc.name === "string" ? doc.name : doc.fileName,
        fileName: doc.fileName,
        data: doc.data,
        contentType: typeof doc.contentType === "string" ? doc.contentType : "application/octet-stream",
        addedAt: typeof doc.addedAt === "string" ? doc.addedAt : new Date().toISOString()
      });
    } else if (doc.type === "url" && typeof doc.url === "string" && doc.url.trim()) {
      result.push({
        id: typeof doc.id === "string" ? doc.id : `url-${Date.now()}`,
        type: "url",
        name: typeof doc.name === "string" ? doc.name : doc.url,
        url: doc.url.trim(),
        addedAt: typeof doc.addedAt === "string" ? doc.addedAt : new Date().toISOString()
      });
    }
  }

  return result;
}

function sanitizeDocuments(documents, legacyTaskState) {
  const result = [];

  // Migrate legacy flat fields if present
  const legacyData = legacyTaskState?.documentData;
  const legacyFileName = legacyTaskState?.documentFileName;
  const legacyUrl = (legacyTaskState?.documentUrl || "").trim();

  if (typeof legacyData === "string" && legacyData && typeof legacyFileName === "string" && legacyFileName) {
    result.push({
      id: `migrated-file-${Date.now()}`,
      type: "upload",
      name: legacyFileName,
      fileName: legacyFileName,
      data: legacyData,
      contentType: typeof legacyTaskState?.documentContentType === "string" ? legacyTaskState.documentContentType : "application/octet-stream",
      addedAt: typeof legacyTaskState?.documentUpdatedAt === "string" ? legacyTaskState.documentUpdatedAt : new Date().toISOString()
    });
  }

  if (legacyUrl) {
    result.push({
      id: `migrated-url-${Date.now()}`,
      type: "url",
      name: legacyUrl,
      url: legacyUrl,
      addedAt: typeof legacyTaskState?.documentUpdatedAt === "string" ? legacyTaskState.documentUpdatedAt : new Date().toISOString()
    });
  }

  if (!Array.isArray(documents)) {
    return result;
  }

  for (const doc of documents) {
    if (!doc || typeof doc !== "object") {
      continue;
    }

    if (doc.type === "upload" && typeof doc.data === "string" && typeof doc.fileName === "string") {
      result.push({
        id: typeof doc.id === "string" ? doc.id : `file-${Date.now()}`,
        type: "upload",
        name: typeof doc.name === "string" ? doc.name : doc.fileName,
        fileName: doc.fileName,
        data: doc.data,
        contentType: typeof doc.contentType === "string" ? doc.contentType : "application/octet-stream",
        addedAt: typeof doc.addedAt === "string" ? doc.addedAt : new Date().toISOString()
      });
    } else if (doc.type === "url" && typeof doc.url === "string" && doc.url.trim()) {
      result.push({
        id: typeof doc.id === "string" ? doc.id : `url-${Date.now()}`,
        type: "url",
        name: typeof doc.name === "string" ? doc.name : doc.url,
        url: doc.url.trim(),
        addedAt: typeof doc.addedAt === "string" ? doc.addedAt : new Date().toISOString()
      });
    }
  }

  return result;
}

function normalizeTaskMap(taskMap) {
  const normalized = {};
  for (const [taskId, taskState] of Object.entries(taskMap || {})) {
    const normalizedId = TASK_ID_ALIASES[taskId] || taskId;
    if (!normalized[normalizedId]) {
      normalized[normalizedId] = { ...taskState };
      continue;
    }

    normalized[normalizedId] = {
      ...taskState,
      ...normalized[normalizedId]
    };
  }

  return normalized;
}

function createVersion() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function getContentType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  switch (extension) {
    case ".html":
      return "text/html; charset=utf-8";
    case ".css":
      return "text/css; charset=utf-8";
    case ".js":
      return "application/javascript; charset=utf-8";
    case ".json":
    case ".webmanifest":
      return "application/json; charset=utf-8";
    case ".svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
}