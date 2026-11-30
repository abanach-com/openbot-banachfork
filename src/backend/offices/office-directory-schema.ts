import { Schema } from "effect";

export const OFFICE_DIRECTORY_FILE = "openbot-office-directory.json";
export const OFFICE_DIRECTORY_VERSION = 1;

const Identifier = Schema.NonEmptyString.check(Schema.isTrimmed(), Schema.isMaxLength(160));
const OfficeName = Schema.NonEmptyString.check(Schema.isTrimmed(), Schema.isMaxLength(120));
const OfficeDescription = Schema.String.check(Schema.isMaxLength(8_000));

const OfficeIconSchema = Schema.Struct({
  symbol: Schema.NonEmptyString.check(Schema.isTrimmed(), Schema.isMaxLength(32)),
  hue: Schema.Int.check(Schema.isGreaterThanOrEqualTo(0), Schema.isLessThanOrEqualTo(359)),
});

const OfficeFields = {
  id: Identifier,
  name: OfficeName,
  description: OfficeDescription,
  icon: OfficeIconSchema,
  leaderAgentId: Schema.NullOr(Identifier),
  memberAgentIds: Schema.Array(Identifier),
};

const OfficeDefinitionSchema = Schema.Struct(OfficeFields);
export type OfficeDefinition = typeof OfficeDefinitionSchema.Type;

const OfficeRecordFieldsSchema = Schema.Struct({ ...OfficeFields, archived: Schema.Boolean });

const OfficeRecordSchema = OfficeRecordFieldsSchema.check(
  Schema.makeFilter(
    (office: typeof OfficeRecordFieldsSchema.Type) =>
      new Set(office.memberAgentIds).size === office.memberAgentIds.length &&
      (office.leaderAgentId === null || office.memberAgentIds.includes(office.leaderAgentId)),
    { message: "An office must have distinct members and its leader must be a member." },
  ),
);
export type OfficeRecord = typeof OfficeRecordSchema.Type;

const DirectoryFields = {
  revision: Schema.Natural,
  chiefAgentId: Schema.NullOr(Identifier),
  offices: Schema.Array(OfficeRecordSchema),
};

const DirectoryFieldsSchema = Schema.Struct(DirectoryFields);
const UniqueOfficeIds = Schema.makeFilter(
  (directory: typeof DirectoryFieldsSchema.Type) =>
    new Set(directory.offices.map((office) => office.id)).size === directory.offices.length,
  { message: "Each office must have a distinct ID." },
);

export const OfficeDirectorySnapshotSchema = DirectoryFieldsSchema.check(UniqueOfficeIds);
export type OfficeDirectorySnapshot = typeof OfficeDirectorySnapshotSchema.Type;

export const OfficeDirectoryFileSchema = Schema.Struct({
  version: Schema.Literal(OFFICE_DIRECTORY_VERSION),
  ...DirectoryFields,
}).check(UniqueOfficeIds);
export type OfficeDirectoryFile = typeof OfficeDirectoryFileSchema.Type;

const OfficeDirectoryActionSchema = Schema.Union([
  Schema.Struct({ type: Schema.Literal("set-chief"), agentId: Schema.NullOr(Identifier) }),
  Schema.Struct({ type: Schema.Literal("create-office"), office: OfficeDefinitionSchema }),
  Schema.Struct({
    type: Schema.Literal("update-office"),
    officeId: Identifier,
    name: OfficeName,
    description: OfficeDescription,
    icon: OfficeIconSchema,
  }),
  Schema.Struct({
    type: Schema.Literal("set-office-members"),
    officeId: Identifier,
    leaderAgentId: Schema.NullOr(Identifier),
    memberAgentIds: Schema.Array(Identifier),
  }),
  Schema.Struct({ type: Schema.Literal("archive-office"), officeId: Identifier }),
  Schema.Struct({ type: Schema.Literal("restore-office"), officeId: Identifier }),
  Schema.Struct({ type: Schema.Literal("reconcile-agent-references") }),
]);
export type OfficeDirectoryAction = typeof OfficeDirectoryActionSchema.Type;

export const OfficeDirectoryCommandSchema = Schema.Struct({
  expectedRevision: Schema.Natural,
  action: OfficeDirectoryActionSchema,
});
export type OfficeDirectoryCommand = typeof OfficeDirectoryCommandSchema.Type;

export class OfficeDirectoryError extends Schema.TaggedError<OfficeDirectoryError>()("OfficeDirectoryError", {
  code: Schema.Literals([
    "not-initialized",
    "invalid-command",
    "invalid-file",
    "unsupported-version",
    "read-failed",
    "write-failed",
    "revision-conflict",
    "revision-limit",
    "office-exists",
    "office-not-found",
    "unknown-agent",
    "duplicate-members",
    "leader-not-member",
  ]),
  expectedRevision: Schema.optional(Schema.Natural),
  actualRevision: Schema.optional(Schema.Natural),
  storedVersion: Schema.optional(Schema.Int),
}) {}
