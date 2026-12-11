const { spawn } = require("node:child_process");
const { once } = require("node:events");
const { readFileSync, readdirSync } = require("node:fs");
const { createServer } = require("node:http");
const { resolve } = require("node:path");
const { setTimeout: delay } = require("node:timers/promises");
const { PGlite } = require("@electric-sql/pglite");

const migrationsPath = resolve(__dirname, "../../supabase/migrations");
const migrations = readdirSync(migrationsPath).filter((file) => file.endsWith(".sql")).sort();
const releaseIndex = migrations.findIndex((file) => file.endsWith("_reveal_bag_notes.sql"));
const insertColumns = ["host_session_id", "origin", "method", "method_detail", "roaster_notes"];
const rpcArgs = {
  taza_state: ["p_round", "p_session"],
  taza_bag_state: ["p_round"],
  taza_vote: ["p_round", "p_session", "p_notes", "p_body", "p_prediction", "p_other_note"],
  taza_reveal: ["p_round", "p_session"],
  taza_reveal_bag: ["p_round", "p_session"],
};

async function listen(server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return server.address().port;
}

async function close(server) {
  server.closeAllConnections();
  await new Promise((done) => server.close(done));
}

function bind(count) {
  return Array.from({ length: count }, (_, index) => `$${index + 1}`).join(",");
}

async function startRoundServer() {
  if (releaseIndex < 0) throw new Error("Missing reveal_bag_notes migration");
  const db = new PGlite();
  const queries = [];
  let rest;
  let app;
  let log = "";
  let failAfterReveal = false;
  let failNextStateFor;
  let failHiddenBag = false;

  async function migrate(files) {
    for (const file of files) await db.exec(readFileSync(resolve(migrationsPath, file), "utf8"));
  }

  async function stop() {
    if (app?.exitCode === null && !app.signalCode) {
      app.kill("SIGTERM");
      await once(app, "exit");
    }
    if (rest?.listening) await close(rest);
    await db.close();
  }

  try {
    await db.exec("create role anon; create role authenticated; create role service_role bypassrls;");
    await migrate(migrations.slice(0, releaseIndex));

    rest = createServer(async (request, response) => {
      try {
        if (request.headers.apikey !== "isolated-test-key") {
          response.writeHead(403).end();
          return;
        }
        const chunks = [];
        for await (const chunk of request) chunks.push(chunk);
        const body = JSON.parse(Buffer.concat(chunks).toString());
        const path = new URL(request.url, "http://127.0.0.1").pathname;
        const name = path.split("/").at(-1);
        queries.push(name);

        let data;
        if (path === "/rest/v1/rounds") {
          const columns = Object.hasOwn(body, "two_stage_reveal") ? [...insertColumns, "two_stage_reveal"] : insertColumns;
          const sql = `insert into public.rounds (${columns.join(",")}) values (${bind(columns.length)}) returning id`;
          data = (await db.query(sql, columns.map((key) => body[key]))).rows;
        } else if (path.startsWith("/rest/v1/rpc/") && Object.hasOwn(rpcArgs, name)) {
          if (name === "taza_state" && body.p_round === failNextStateFor?.round && body.p_session === failNextStateFor?.session) {
            failNextStateFor = undefined;
            response.writeHead(503).end();
            return;
          }
          const args = rpcArgs[name];
          const sql = `select public.${name}(${bind(args.length)}) as result`;
          data = (await db.query(sql, args.map((key) => body[key]))).rows[0].result;
          if (name === "taza_bag_state" && data?.bagStatus === "hidden" && failHiddenBag) {
            response.writeHead(503).end();
            return;
          }
          if (name === "taza_reveal" && data === "ok" && failAfterReveal) {
            failAfterReveal = false;
            failNextStateFor = { round: body.p_round, session: body.p_session };
          }
        } else {
          response.writeHead(404).end();
          return;
        }
        response.writeHead(200, { "Content-Type": "application/json" }).end(JSON.stringify(data));
      } catch (error) {
        response.writeHead(400, { "Content-Type": "application/json" }).end(JSON.stringify({ message: error.message }));
      }
    });
    const restPort = await listen(rest);
    const reservation = createServer();
    const appPort = await listen(reservation);
    await close(reservation);
    const origin = `http://127.0.0.1:${appPort}`;
    app = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(appPort)], {
      env: { ...process.env, SUPABASE_URL: `http://127.0.0.1:${restPort}`, SUPABASE_SECRET_KEY: "isolated-test-key" },
      stdio: ["ignore", "pipe", "pipe"],
    });
    app.stdout.on("data", (chunk) => { log += chunk; });
    app.stderr.on("data", (chunk) => { log += chunk; });

    async function request(path, { cookie, body, requestOrigin = origin } = {}) {
      const headers = cookie ? { Cookie: cookie } : {};
      if (body !== undefined) {
        headers["Content-Type"] = "application/json";
        headers.Origin = requestOrigin;
      }
      const response = await fetch(origin + path, { headers, method: body === undefined ? "GET" : "POST", body: JSON.stringify(body) });
      return { status: response.status, data: await response.json(), cookie: response.headers.get("set-cookie")?.split(";")[0] };
    }

    for (let tries = 0; tries < 80; tries++) {
      try {
        if ((await fetch(origin + "/ejemplo")).ok) return {
          origin, request, stop, queries, db,
          migrate: () => migrate(migrations.slice(releaseIndex)),
          failNextRevealRead: () => { failAfterReveal = true; },
          failHiddenBagReads: () => { failHiddenBag = true; },
        };
      } catch { /* The HTTP server is still starting. */ }
      if (app.exitCode !== null) break;
      await delay(100);
    }
    throw new Error("Couldn't start Next for round tests.\n" + log);
  } catch (error) {
    await stop();
    throw error;
  }
}

module.exports = { startRoundServer };
