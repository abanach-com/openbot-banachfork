import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdir, mkdtemp, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { Effect, Result, Schema } from "effect";
import {
  OFFICE_DIRECTORY_FILE,
  OFFICE_DIRECTORY_VERSION,
  type OfficeDefinition,
  type OfficeDirectoryAction,
  type OfficeDirectoryError,
  OfficeDirectoryFileSchema,
  type OfficeDirectorySnapshot,
  OfficeDirectorySnapshotSchema,
} from "../src/backend/offices/office-directory-schema";
import { OfficeDirectoryStore } from "../src/backend/offices/office-directory-store";

const OUT = resolve(import.meta.dirname, "../.openbot-build/office-directory-e2e");

interface Step {
  name: string;
  passed: boolean;
  error?: string;
}

const report: { passed: boolean; unverified: string[]; steps: Step[] } = {
  passed: false,
  unverified: [
    "The directory is not connected to the application, IPC, Team API, clients, agent tools, or permissions.",
    "Multiple host processes writing the same profile and operating system failure during a write are not tested.",
    "Interrupting an Effect fiber during the commit is not directly tested.",
  ],
  steps: [],
};

async function run<A>(operation: Effect.Effect<A, OfficeDirectoryError>): Promise<A> {
  const result = await Effect.runPromise(Effect.result(operation));
  if (Result.isFailure(result)) throw result.failure;
  return result.success;
}

async function expectFailure<A>(
  operation: Effect.Effect<A, OfficeDirectoryError>,
  code: OfficeDirectoryError["code"],
): Promise<OfficeDirectoryError> {
  const result = await Effect.runPromise(Effect.result(operation));
  assert.ok(Result.isFailure(result), `Expected ${code}.`);
  assert.equal(result.failure.code, code);
  return result.failure;
}

async function step(name: string, operation: () => Promise<void>): Promise<void> {
  process.stdout.write(`- ${name}\n`);
  try {
    await operation();
    report.steps.push({ name, passed: true });
  } catch (error) {
    report.steps.push({ name, passed: false, error: error instanceof Error ? error.message : String(error) });
    throw error;
  }
}

async function mutate(
  store: OfficeDirectoryStore,
  action: OfficeDirectoryAction,
  knownAgentIds: ReadonlySet<string>,
): Promise<OfficeDirectorySnapshot> {
  const snapshot = await run(store.getSnapshot());
  return run(store.mutate({ expectedRevision: snapshot.revision, action }, knownAgentIds));
}

async function restartSnapshot(path: string): Promise<OfficeDirectorySnapshot> {
  const { stdout } = await promisify(execFile)(
    process.execPath,
    [fileURLToPath(import.meta.url), "--read-directory", path],
    { timeout: 30_000, maxBuffer: 1_048_576, encoding: "utf8" },
  );
  return Schema.decodeUnknownSync(OfficeDirectorySnapshotSchema, { onExcessProperty: "error" })(JSON.parse(stdout));
}

function stored(snapshot: OfficeDirectorySnapshot): string {
  return `${JSON.stringify({ version: OFFICE_DIRECTORY_VERSION, ...snapshot })}\n`;
}

async function testRejectedFiles(profile: string, valid: OfficeDirectorySnapshot): Promise<void> {
  const firstOffice = valid.offices[0];
  assert.ok(firstOffice);
  const cases: { name: string; contents: string; code: OfficeDirectoryError["code"] }[] = [
    { name: "truncated-json", contents: '{"version":1,"offices":[', code: "invalid-file" },
    {
      name: "future-version",
      contents: JSON.stringify({ ...valid, version: OFFICE_DIRECTORY_VERSION + 1, futureField: "preserve" }),
      code: "unsupported-version",
    },
    { name: "missing-version", contents: JSON.stringify(valid), code: "invalid-file" },
    {
      name: "duplicate-offices",
      contents: stored({ ...valid, offices: [firstOffice, firstOffice] }),
      code: "invalid-file",
    },
    {
      name: "invalid-leader",
      contents: stored({ ...valid, offices: [{ ...firstOffice, memberAgentIds: [], leaderAgentId: randomUUID() }] }),
      code: "invalid-file",
    },
    {
      name: "duplicate-members",
      contents: stored({
        ...valid,
        offices: [{ ...firstOffice, memberAgentIds: ["duplicate", "duplicate"], leaderAgentId: null }],
      }),
      code: "invalid-file",
    },
    {
      name: "unknown-field",
      contents: JSON.stringify({ version: OFFICE_DIRECTORY_VERSION, ...valid, newField: "preserve" }),
      code: "invalid-file",
    },
  ];
  for (const fixture of cases) {
    await step(`Preserve rejected file: ${fixture.name}`, async () => {
      const directory = join(profile, "rejected", fixture.name);
      const path = join(directory, OFFICE_DIRECTORY_FILE);
      await mkdir(directory, { recursive: true });
      await writeFile(path, fixture.contents, "utf8");
      const store = new OfficeDirectoryStore(path);
      await expectFailure(store.initialize(), fixture.code);
      await expectFailure(store.getSnapshot(), "not-initialized");
      await expectFailure(
        store.mutate({ expectedRevision: 0, action: { type: "set-chief", agentId: null } }, new Set()),
        "not-initialized",
      );
      assert.equal(await readFile(path, "utf8"), fixture.contents);
      assert.deepEqual(await readdir(directory), [OFFICE_DIRECTORY_FILE]);
    });
  }
}

async function main(): Promise<void> {
  const profile = await mkdtemp(join(tmpdir(), "openbot-office-directory-e2e-"));
  const path = join(profile, OFFICE_DIRECTORY_FILE);
  const chiefId = randomUUID();
  const leaderId = randomUUID();
  const workerId = randomUUID();
  const designerId = randomUUID();
  const agents = new Set([chiefId, leaderId, workerId, designerId]);
  const office: OfficeDefinition = {
    id: randomUUID(),
    name: "Engineering",
    description: "Build and review the project.",
    icon: { symbol: "code", hue: 210 },
    leaderAgentId: leaderId,
    memberAgentIds: [leaderId, workerId],
  };
  const designOffice: OfficeDefinition = {
    id: randomUUID(),
    name: "Design",
    description: "Design and review the interface.",
    icon: { symbol: "palette", hue: 280 },
    leaderAgentId: designerId,
    memberAgentIds: [designerId],
  };
  const legacyPath = join(profile, "openbot-sidebar-layout-v1.json");
  const workspacePath = join(profile, "agents", workerId, "instructions.md");
  const accountsPath = join(profile, "provider-accounts-fixture.json");
  const preservedFiles = new Map([
    [legacyPath, JSON.stringify({ version: 2, revision: 42, sections: [{ id: "legacy", name: "Existing folder" }] })],
    [workspacePath, "Existing agent role, files, and model selection stay with the agent.\n"],
    [accountsPath, JSON.stringify({ savedAccountReference: "existing-account" })],
  ]);
  const store = new OfficeDirectoryStore(path);
  try {
    await mkdir(join(profile, "agents", workerId), { recursive: true });
    for (const [file, contents] of preservedFiles) await writeFile(file, contents, "utf8");

    await step("Require initialization and load an empty directory without a file write", async () => {
      await expectFailure(store.getSnapshot(), "not-initialized");
      await expectFailure(
        store.mutate({ expectedRevision: 0, action: { type: "set-chief", agentId: chiefId } }, agents),
        "not-initialized",
      );
      assert.deepEqual(await run(store.initialize()), { revision: 0, chiefAgentId: null, offices: [] });
      assert.equal((await readdir(profile)).includes(OFFICE_DIRECTORY_FILE), false);
    });

    await step("Persist the selected chief and two separate office teams", async () => {
      await mutate(store, { type: "set-chief", agentId: chiefId }, agents);
      await mutate(store, { type: "create-office", office }, agents);
      const snapshot = await mutate(store, { type: "create-office", office: designOffice }, agents);
      assert.equal(snapshot.revision, 3);
      assert.equal(snapshot.chiefAgentId, chiefId);
      assert.equal(snapshot.offices.length, 2);
      const file = Schema.decodeUnknownSync(OfficeDirectoryFileSchema)(JSON.parse(await readFile(path, "utf8")));
      assert.deepEqual(file, {
        version: OFFICE_DIRECTORY_VERSION,
        ...snapshot,
      });
    });

    await step("Change and clear the selected chief without changing office teams", async () => {
      const before = await run(store.getSnapshot());
      const replaced = await mutate(store, { type: "set-chief", agentId: designerId }, agents);
      assert.equal(replaced.chiefAgentId, designerId);
      assert.deepEqual(replaced.offices, before.offices);
      assert.deepEqual(await restartSnapshot(path), replaced);
      const cleared = await mutate(store, { type: "set-chief", agentId: null }, agents);
      assert.equal(cleared.chiefAgentId, null);
      assert.deepEqual(cleared.offices, before.offices);
      assert.deepEqual(await restartSnapshot(path), cleared);
      const restored = await mutate(store, { type: "set-chief", agentId: chiefId }, agents);
      assert.equal(restored.revision, before.revision + 3);
      assert.deepEqual(restored.offices, before.offices);
    });

    await step("Keep stable IDs and do not write repeated or conflicting creates", async () => {
      const before = await run(store.getSnapshot());
      const bytes = await readFile(path, "utf8");
      assert.deepEqual(await mutate(store, { type: "create-office", office }, agents), before);
      assert.deepEqual(await mutate(store, { type: "set-chief", agentId: chiefId }, agents), before);
      await expectFailure(
        store.mutate(
          {
            expectedRevision: before.revision,
            action: { type: "create-office", office: { ...office, name: "Changed" } },
          },
          agents,
        ),
        "office-exists",
      );
      await expectFailure(
        store.mutate({ expectedRevision: before.revision - 1, action: { type: "create-office", office } }, agents),
        "revision-conflict",
      );
      assert.deepEqual(await run(store.getSnapshot()), before);
      assert.equal(await readFile(path, "utf8"), bytes);
    });

    await step("Reject invalid agent references and membership changes without data loss", async () => {
      const before = await run(store.getSnapshot());
      const bytes = await readFile(path, "utf8");
      const invalid: { action: OfficeDirectoryAction; code: OfficeDirectoryError["code"] }[] = [
        { action: { type: "set-chief", agentId: randomUUID() }, code: "unknown-agent" },
        {
          action: {
            type: "set-office-members",
            officeId: office.id,
            leaderAgentId: leaderId,
            memberAgentIds: [workerId],
          },
          code: "leader-not-member",
        },
        {
          action: {
            type: "set-office-members",
            officeId: office.id,
            leaderAgentId: null,
            memberAgentIds: [workerId, workerId],
          },
          code: "duplicate-members",
        },
        {
          action: {
            type: "set-office-members",
            officeId: office.id,
            leaderAgentId: null,
            memberAgentIds: [randomUUID()],
          },
          code: "unknown-agent",
        },
        { action: { type: "archive-office", officeId: randomUUID() }, code: "office-not-found" },
      ];
      for (const fixture of invalid) {
        await expectFailure(
          store.mutate({ expectedRevision: before.revision, action: fixture.action }, agents),
          fixture.code,
        );
      }
      assert.deepEqual(await run(store.getSnapshot()), before);
      assert.equal(await readFile(path, "utf8"), bytes);
    });

    await step("Reject malformed commands before changing memory or disk", async () => {
      const before = await run(store.getSnapshot());
      const bytes = await readFile(path, "utf8");
      for (const invalidOffice of [
        { ...office, id: randomUUID(), name: "" },
        { ...office, id: randomUUID(), icon: { symbol: "code", hue: -1 } },
      ]) {
        await expectFailure(
          store.mutate(
            { expectedRevision: before.revision, action: { type: "create-office", office: invalidOffice } },
            agents,
          ),
          "invalid-command",
        );
      }
      const action: OfficeDirectoryAction = { type: "set-chief", agentId: chiefId };
      await expectFailure(store.mutate({ expectedRevision: -1, action }, agents), "invalid-command");
      const extraField = { expectedRevision: before.revision, action, unexpectedField: "must not be discarded" };
      await expectFailure(store.mutate(extraField, agents), "invalid-command");
      assert.deepEqual(await run(store.getSnapshot()), before);
      assert.equal(await readFile(path, "utf8"), bytes);
    });

    await step("Accept one concurrent mutation and reject its stale peer", async () => {
      const before = await run(store.getSnapshot());
      const results = await Promise.all(
        ["Engineering A", "Engineering B"].map((name) =>
          Effect.runPromise(
            Effect.result(
              store.mutate(
                {
                  expectedRevision: before.revision,
                  action: {
                    type: "update-office",
                    officeId: office.id,
                    name,
                    description: office.description,
                    icon: office.icon,
                  },
                },
                agents,
              ),
            ),
          ),
        ),
      );
      assert.equal(results.filter(Result.isSuccess).length, 1);
      const failures = results.filter(Result.isFailure);
      assert.equal(failures.length, 1);
      assert.equal(failures[0]?.failure.code, "revision-conflict");
      const after = await run(store.getSnapshot());
      assert.equal(after.revision, before.revision + 1);
      assert.equal(after.offices.length, before.offices.length);
      assert.deepEqual(await restartSnapshot(path), after);
    });

    await step("Copy caller inputs and returned snapshots", async () => {
      const before = await run(store.getSnapshot());
      const mutableOffice = {
        ...designOffice,
        id: randomUUID(),
        name: "Review",
        icon: { ...designOffice.icon },
        memberAgentIds: [designerId],
      };
      const knownIds = new Set(agents);
      const pending = store.mutate(
        { expectedRevision: before.revision, action: { type: "create-office", office: mutableOffice } },
        knownIds,
      );
      mutableOffice.name = "Caller changed input";
      mutableOffice.icon.hue = 10;
      mutableOffice.memberAgentIds.push(randomUUID());
      knownIds.clear();
      const after = await run(pending);
      const created = after.offices.find((entry) => entry.id === mutableOffice.id);
      assert.ok(created);
      assert.equal(created.name, "Review");
      assert.equal(created.icon.hue, designOffice.icon.hue);
      assert.deepEqual(created.memberAgentIds, [designerId]);
      Reflect.set(created, "name", "Caller changed output");
      Reflect.set(created.memberAgentIds, "0", randomUUID());
      Reflect.set(after, "revision", 999);
      const untouched = await run(store.getSnapshot());
      assert.equal(untouched.revision, before.revision + 1);
      assert.equal(untouched.offices.find((entry) => entry.id === mutableOffice.id)?.name, "Review");
      assert.deepEqual(untouched.offices.find((entry) => entry.id === mutableOffice.id)?.memberAgentIds, [designerId]);
    });

    await step("Archive and restore without changing office identity or members", async () => {
      const before = await run(store.getSnapshot());
      const original = before.offices.find((entry) => entry.id === designOffice.id);
      assert.ok(original);
      const archived = await mutate(store, { type: "archive-office", officeId: designOffice.id }, agents);
      assert.deepEqual(
        archived.offices.find((entry) => entry.id === designOffice.id),
        { ...original, archived: true },
      );
      assert.deepEqual(await mutate(store, { type: "create-office", office: designOffice }, agents), archived);
      const restored = await mutate(store, { type: "restore-office", officeId: designOffice.id }, agents);
      assert.deepEqual(
        restored.offices.find((entry) => entry.id === designOffice.id),
        original,
      );
      await mutate(store, { type: "archive-office", officeId: designOffice.id }, agents);
    });

    await step("Replace an office leader and members in one mutation", async () => {
      const snapshot = await mutate(
        store,
        { type: "set-office-members", officeId: office.id, leaderAgentId: workerId, memberAgentIds: [workerId] },
        agents,
      );
      const updated = snapshot.offices.find((entry) => entry.id === office.id);
      assert.ok(updated);
      assert.equal(updated.leaderAgentId, workerId);
      assert.deepEqual(updated.memberAgentIds, [workerId]);
    });

    await step("Reconcile removed references only when explicitly requested", async () => {
      const before = await run(store.getSnapshot());
      assert.deepEqual(await restartSnapshot(path), before);
      const remaining = new Set([workerId]);
      const reconciled = await mutate(store, { type: "reconcile-agent-references" }, remaining);
      assert.equal(reconciled.chiefAgentId, null);
      assert.equal(reconciled.offices.length, before.offices.length);
      for (const original of before.offices) {
        assert.deepEqual(
          reconciled.offices.find((entry) => entry.id === original.id),
          {
            ...original,
            leaderAgentId: original.leaderAgentId === workerId ? workerId : null,
            memberAgentIds: original.memberAgentIds.filter((id) => id === workerId),
          },
        );
      }
      assert.deepEqual(await mutate(store, { type: "reconcile-agent-references" }, remaining), reconciled);
      assert.deepEqual(await restartSnapshot(path), reconciled);
    });

    await step("Keep committed state after a failed rename and allow the same revision to retry", async () => {
      const before = await run(store.getSnapshot());
      const bytes = await readFile(path, "utf8");
      const preservedPath = join(profile, "saved-directory.json");
      await rename(path, preservedPath);
      await mkdir(path);
      await expectFailure(
        store.mutate({ expectedRevision: before.revision, action: { type: "set-chief", agentId: chiefId } }, agents),
        "write-failed",
      );
      assert.deepEqual(await run(store.getSnapshot()), before);
      assert.equal(await readFile(preservedPath, "utf8"), bytes);
      assert.equal(
        (await readdir(profile)).some((entry) => entry.endsWith(".tmp")),
        false,
      );
      await rm(path, { recursive: true });
      await rename(preservedPath, path);
      const committed = await run(
        store.mutate({ expectedRevision: before.revision, action: { type: "set-chief", agentId: chiefId } }, agents),
      );
      assert.equal(committed.revision, before.revision + 1);
      assert.equal(committed.chiefAgentId, chiefId);
      assert.deepEqual(await restartSnapshot(path), committed);
    });

    await testRejectedFiles(profile, await run(store.getSnapshot()));

    await step("Refuse an unreadable directory path without initializing empty state", async () => {
      const directory = join(profile, "unreadable-directory");
      await mkdir(directory);
      const unreadable = new OfficeDirectoryStore(directory);
      await expectFailure(unreadable.initialize(), "read-failed");
      await expectFailure(unreadable.getSnapshot(), "not-initialized");
      assert.deepEqual(await readdir(directory), []);
    });

    await step("Reject a revision overflow without changing the saved file", async () => {
      const maximum = { revision: Number.MAX_SAFE_INTEGER, chiefAgentId: null, offices: [] };
      const maximumPath = join(profile, "maximum-revision.json");
      const bytes = stored(maximum);
      await writeFile(maximumPath, bytes, "utf8");
      const maximumStore = new OfficeDirectoryStore(maximumPath);
      assert.deepEqual(await run(maximumStore.initialize()), maximum);
      assert.deepEqual(await mutate(maximumStore, { type: "set-chief", agentId: null }, agents), maximum);
      await expectFailure(
        maximumStore.mutate(
          { expectedRevision: maximum.revision, action: { type: "set-chief", agentId: chiefId } },
          agents,
        ),
        "revision-limit",
      );
      assert.equal(await readFile(maximumPath, "utf8"), bytes);
      assert.deepEqual(await run(maximumStore.getSnapshot()), maximum);
    });

    await step("Keep legacy sections, agent workspace files, and account references unchanged", async () => {
      for (const [file, contents] of preservedFiles) assert.equal(await readFile(file, "utf8"), contents);
    });

    report.passed = true;
  } finally {
    await mkdir(OUT, { recursive: true });
    await writeFile(join(OUT, "report.json"), `${JSON.stringify(report, null, 2)}\n`, "utf8");
    await rm(profile, { recursive: true, force: true });
  }
}

if (process.argv[2] === "--read-directory") {
  const path = process.argv[3];
  assert.ok(path, "A directory file path is required.");
  const store = new OfficeDirectoryStore(path);
  process.stdout.write(`${JSON.stringify(await run(store.initialize()))}\n`);
} else {
  await main();
  process.stdout.write(`Report: ${join(OUT, "report.json")}\n`);
}
