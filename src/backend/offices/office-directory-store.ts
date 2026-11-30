import { Effect, Schema, Semaphore } from "effect";
import { applyOfficeDirectoryAction } from "./office-directory-actions";
import { readOfficeDirectoryFile, writeOfficeDirectoryFile } from "./office-directory-file";
import {
  OFFICE_DIRECTORY_VERSION,
  type OfficeDirectoryCommand,
  OfficeDirectoryCommandSchema,
  OfficeDirectoryError,
  type OfficeDirectorySnapshot,
} from "./office-directory-schema";

export class OfficeDirectoryStore {
  readonly #path: string;
  readonly #operationQueue = Semaphore.makeUnsafe(1);
  #snapshot: OfficeDirectorySnapshot | null = null;

  constructor(path: string) {
    this.#path = path;
  }

  initialize() {
    return this.#operationQueue.withPermit(
      Effect.gen({ self: this }, function* () {
        if (this.#snapshot !== null) return structuredClone(this.#snapshot);
        const file = yield* readOfficeDirectoryFile(this.#path);
        this.#snapshot = file
          ? { revision: file.revision, chiefAgentId: file.chiefAgentId, offices: file.offices }
          : { revision: 0, chiefAgentId: null, offices: [] };
        return structuredClone(this.#snapshot);
      }),
    );
  }

  getSnapshot = Effect.fn("OfficeDirectory.getSnapshot")(function* (this: OfficeDirectoryStore) {
    if (this.#snapshot === null) return yield* new OfficeDirectoryError({ code: "not-initialized" });
    return structuredClone(this.#snapshot);
  });

  mutate(command: OfficeDirectoryCommand, knownAgentIds: ReadonlySet<string>) {
    const request = structuredClone(command);
    const agentIds = new Set(knownAgentIds);
    return this.#operationQueue.withPermit(
      Effect.gen({ self: this }, function* () {
        const current = this.#snapshot;
        if (current === null) return yield* new OfficeDirectoryError({ code: "not-initialized" });
        const decoded = yield* Schema.decodeUnknownEffect(OfficeDirectoryCommandSchema, {
          onExcessProperty: "error",
        })(request).pipe(Effect.mapError(() => new OfficeDirectoryError({ code: "invalid-command" })));
        if (decoded.expectedRevision !== current.revision) {
          return yield* new OfficeDirectoryError({
            code: "revision-conflict",
            expectedRevision: decoded.expectedRevision,
            actualRevision: current.revision,
          });
        }
        const next = yield* applyOfficeDirectoryAction(current, decoded.action, agentIds);
        if (next === current) return structuredClone(current);
        if (current.revision === Number.MAX_SAFE_INTEGER) {
          return yield* new OfficeDirectoryError({ code: "revision-limit" });
        }
        const committed = { ...next, revision: current.revision + 1 };
        yield* writeOfficeDirectoryFile(this.#path, { version: OFFICE_DIRECTORY_VERSION, ...committed });
        this.#snapshot = committed;
        return structuredClone(committed);
      }).pipe(Effect.uninterruptible),
    );
  }
}
