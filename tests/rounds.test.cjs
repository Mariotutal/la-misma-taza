const assert = require("node:assert/strict");
const { test } = require("node:test");
const { startRoundServer } = require("./support/round-server.cjs");

const notes = "Jazmín y ciruela";
const coffee = { origin: "Finca de prueba", method: "filtrado", roasterNotes: notes };
const ballot = { notes: ["cacao"], body: "ligero", prediction: "cacao", otherNote: null };

test("cata a ciegas durante el despliegue y revelación separada", async (suite) => {
  const { db, migrate, queries, request, failNextRevealRead, failHiddenBagReads, stop } = await startRoundServer();
  suite.after(stop);

  async function createRound(body) {
    const creation = await request("/api/rounds", { body });
    assert.equal(creation.status, 201);
    return { route: `/api/rounds/${creation.data.id}`, host: creation.cookie };
  }

  async function vote(round) {
    const guest = await request(round.route);
    assert.ok(guest.cookie);
    assert.equal(guest.data.phase, "open");
    assert.equal(guest.data.result, undefined);
    const result = await request(round.route + "/votes", { cookie: guest.cookie, body: ballot });
    assert.equal(result.status, 200);
    return guest.cookie;
  }

  function reveal(round, step = "reveal", cookie = round.host) {
    return request(`${round.route}/${step}`, { cookie, body: {} });
  }

  const openDuringMigration = await createRound(coffee);
  const alreadyRevealed = await createRound(coffee);
  const legacyGuest = await vote(alreadyRevealed);

  await suite.test("la aplicación actual puede revelar una ronda con el esquema anterior", async () => {
    const result = await reveal(alreadyRevealed);
    assert.equal(result.status, 200);
    assert.equal(result.data.bagStatus, "revealed");
    assert.equal(result.data.result.coffee.roasterNotes, notes);
    const premature = await request("/api/rounds", { body: { ...coffee, twoStageReveal: true } });
    assert.equal(premature.status, 503);
  });

  await migrate();

  await suite.test("la migración conserva rondas abiertas, reveladas y clientes anteriores", async () => {
    const result = await request(alreadyRevealed.route, { cookie: legacyGuest });
    assert.equal(result.data.result.coffee.roasterNotes, notes);
    for (const legacy of [openDuringMigration, await createRound(coffee)]) {
      await vote(legacy);
      const revealed = await reveal(legacy);
      assert.equal(revealed.status, 200);
      assert.equal(revealed.data.bagStatus, "revealed");
      assert.equal(revealed.data.result.coffee.roasterNotes, notes);
    }
  });

  await suite.test("el anfitrión libera las notas y el invitado solo consulta la bolsa", async () => {
    const round = await createRound({ ...coffee, twoStageReveal: true });
    const guest = await vote(round);
    assert.equal((await reveal(round, "reveal-bag")).status, 409);
    assert.equal((await reveal(round, "reveal", guest)).status, 403);
    assert.equal((await request(round.route + "?view=bag", { cookie: guest })).status, 404);

    failNextRevealRead();
    assert.equal((await reveal(round)).status, 503);
    const votes = await request(round.route, { cookie: round.host });
    assert.equal(votes.data.bagStatus, "hidden");
    assert.equal(votes.data.result.coffee.roasterNotes, null);
    assert.equal(votes.data.result.ballots.length, 1);
    const guestResult = await request(round.route, { cookie: guest });
    assert.equal(guestResult.data.result.predictionOutcome, "correcta");
    assert.equal(guestResult.data.result.coffee.roasterNotes, null);

    const beforePoll = queries.length;
    const hidden = await request(round.route + "?view=bag", { cookie: guest });
    assert.deepEqual(hidden.data, { bagStatus: "hidden", roasterNotes: null });
    assert.deepEqual(queries.slice(beforePoll), ["taza_bag_state"]);
    assert.equal((await reveal(round, "reveal-bag", guest)).status, 403);
    failHiddenBagReads();
    assert.equal((await request(round.route + "?view=bag", { cookie: guest })).status, 503);
    for (let retry = 0; retry < 2; retry += 1) {
      const revealed = await reveal(round, "reveal-bag");
      assert.equal(revealed.status, 200);
      assert.deepEqual(revealed.data, { bagStatus: "revealed", roasterNotes: notes });
    }
    const visible = await request(round.route + "?view=bag", { cookie: guest });
    assert.deepEqual(visible.data, { bagStatus: "revealed", roasterNotes: notes });
    const final = await request(round.route, { cookie: guest });
    assert.deepEqual(final.data.result.ballots, votes.data.result.ballots);

    const { rows: [permissions] } = await db.query(`select
      has_function_privilege('anon', 'public.taza_bag_state(uuid)', 'execute') as anon_reads,
      has_function_privilege('authenticated', 'public.taza_reveal_bag(uuid,text)', 'execute') as guests_reveal,
      has_function_privilege('service_role', 'public.taza_reveal_bag(uuid,text)', 'execute') as server_reveals`);
    assert.deepEqual(permissions, { anon_reads: false, guests_reveal: false, server_reveals: true });
  });

  await suite.test("una ronda sin notas termina con el recuento", async () => {
    const round = await createRound({ ...coffee, roasterNotes: null, twoStageReveal: true });
    await vote(round);
    const result = await reveal(round);
    assert.equal(result.data.bagStatus, "none");
    assert.equal((await reveal(round, "reveal-bag")).status, 409);
  });
});
