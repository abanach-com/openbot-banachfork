import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, rename, rm } from "node:fs/promises";
import { dirname } from "node:path";
import { Effect, Schema } from "effect";
import { isMissingFileError } from "../file-errors";
import {
  OFFICE_DIRECTORY_VERSION,
  OfficeDirectoryError,
  type OfficeDirectoryFile,
  OfficeDirectoryFileSchema,
} from "./office-directory-schema";

const FileVersionSchema = Schema.Struct({ version: Schema.Int });

export const readOfficeDirectoryFile = Effect.fn("OfficeDirectory.readFile")(function* (path: string) {
  const contents = yield* Effect.tryPromise({
    try: async (signal) => {
      try {
        return await readFile(path, { encoding: "utf8", signal });
      } catch (cause) {
        if (isMissingFileError(cause)) return null;
        throw cause;
      }
    },
    catch: () => new OfficeDirectoryError({ code: "read-failed" }),
  });
  if (contents === null) return null;
  const value = yield* Effect.try({
    try: (): unknown => JSON.parse(contents.startsWith("\uFEFF") ? contents.slice(1) : contents),
    catch: () => new OfficeDirectoryError({ code: "invalid-file" }),
  });
  const header = yield* Schema.decodeUnknownEffect(FileVersionSchema)(value).pipe(
    Effect.mapError(() => new OfficeDirectoryError({ code: "invalid-file" })),
  );
  if (header.version !== OFFICE_DIRECTORY_VERSION) {
    return yield* new OfficeDirectoryError({ code: "unsupported-version", storedVersion: header.version });
  }
  return yield* Schema.decodeUnknownEffect(OfficeDirectoryFileSchema, { onExcessProperty: "error" })(value).pipe(
    Effect.mapError(() => new OfficeDirectoryError({ code: "invalid-file" })),
  );
});

export const writeOfficeDirectoryFile = Effect.fn("OfficeDirectory.writeFile")(function* (
  path: string,
  file: OfficeDirectoryFile,
) {
  yield* Effect.tryPromise({
    try: async () => {
      await mkdir(dirname(path), { recursive: true, mode: 0o700 });
      const temporaryPath = `${path}.${randomUUID()}.tmp`;
      const handle = await open(temporaryPath, "wx", 0o600);
      try {
        try {
          await handle.writeFile(`${JSON.stringify(file)}\n`, "utf8");
          await handle.sync();
        } finally {
          await handle.close();
        }
        await rename(temporaryPath, path);
      } finally {
        await rm(temporaryPath, { force: true }).catch(() => undefined);
      }
    },
    catch: () => new OfficeDirectoryError({ code: "write-failed" }),
  });
}, Effect.uninterruptible);
