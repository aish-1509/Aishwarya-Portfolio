// Serve the portfolio's production build *inside* Electron's main process:
// Next's request handler + its own request/response mocks, wired to
// protocol.handle — no TCP or Unix socket is ever opened.
const path = require("path");
const fs = require("fs");
const { protocol, net } = require("electron");

// The project this harness lives in (so a copy of the project tests itself).
const PROJECT = process.env.QA_PROJECT || path.resolve(__dirname, "../..");
const HOST = "localhost:3100";

async function startServer({ dir = PROJECT } = {}) {
  process.env.NODE_ENV = "production";
  process.env.NEXT_TELEMETRY_DISABLED = "1";
  const next = require(path.join(dir, "node_modules/next"));
  const mocks = require(path.join(dir, "node_modules/next/dist/server/lib/mock-request.js"));
  const { createRequestResponseMocks } = mocks;
  // Fill in the few Node response methods the mocks leave unimplemented.
  const R = mocks.MockedResponse.prototype;
  R.setTimeout = function () { return this; };
  R.writeEarlyHints = function () {};
  R.writeContinue = function () {};
  R.writeProcessing = function () {};
  R.assignSocket = function () {};
  R.detachSocket = function () {};
  R.addTrailers = function () {};
  R.flushHeaders = R.flushHeaders || function () {};
  R.setHeaders = function (headers) {
    const it = headers instanceof Map || (headers && typeof headers.forEach === "function" && !Array.isArray(headers)) ? headers : new Map(Object.entries(headers || {}));
    it.forEach((v, k) => this.setHeader(k, v));
    return this;
  };
  mocks.MockedRequest.prototype.setTimeout = function () { return this; };
  const app = next({ dev: false, dir, quiet: true, hostname: "localhost", port: 3100 });
  await app.prepare();
  const handle = app.getRequestHandler();
  const stats = { requests: 0, bytes: 0, errors: [] };

  protocol.handle("http", async (request) => {
    const u = new URL(request.url);
    if (u.host !== HOST) return net.fetch(request, { bypassCustomProtocolHandlers: true });
    stats.requests++;
    if (u.pathname === "/__tw.css") {
      // Test builds only: the Tailwind layers the Turbopack loader would have produced (see tw-build.cjs).
      return new Response(fs.readFileSync(require("path").join(__dirname, "tw.css")), { headers: { "content-type": "text/css; charset=utf-8", "cache-control": "no-store" } });
    }
    const chunks = [];
    const headers = {};
    request.headers.forEach((v, k) => (headers[k] = v));
    headers.host = HOST;
    let bodyReadable;
    if (request.method !== "GET" && request.method !== "HEAD" && request.body) {
      const { Readable } = require("stream");
      bodyReadable = Readable.from(Buffer.from(await request.arrayBuffer()));
    }
    const { req, res } = createRequestResponseMocks({
      url: u.pathname + u.search,
      headers,
      method: request.method,
      bodyReadable,
      // A plain socket stand-in (the default mock throws on anything but these fields).
      socket: Object.assign(new (require("events"))(), { encrypted: false, remoteAddress: "127.0.0.1", server: undefined, setTimeout() {}, destroy() {}, writable: true, readable: true }),
      resWriter: (chunk) => {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
        return true;
      },
    });
    try {
      await handle(req, res);
      await res.hasStreamed;
    } catch (e) {
      stats.errors.push(u.pathname + ": " + (e && e.message));
      return new Response("server error: " + (e && e.message), { status: 500 });
    }
    let body = Buffer.concat(chunks);
    if (String(res.getHeader("content-type") || "").includes("text/html")) {
      body = Buffer.from(body.toString("utf8").replace("<head>", '<head><link rel="stylesheet" href="/__tw.css"/>'));
    }
    stats.bytes += body.length;
    const h = new Headers();
    const raw = res.getHeaders();
    for (const [k, v] of Object.entries(raw)) {
      if (v == null) continue;
      if (k === "content-length" || k === "transfer-encoding" || k === "connection") continue;
      if (Array.isArray(v)) v.forEach((x) => h.append(k, String(x)));
      else h.set(k, String(v));
    }
    const status = res.statusCode || 200;
    const nullBody = status === 204 || status === 304 || request.method === "HEAD";
    return new Response(nullBody ? null : body, { status, headers: h });
  });
  return { base: `http://${HOST}`, stats };
}

module.exports = { startServer, HOST };
