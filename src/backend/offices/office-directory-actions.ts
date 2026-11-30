import { Effect } from "effect";
import {
  type OfficeDefinition,
  type OfficeDirectoryAction,
  OfficeDirectoryError,
  type OfficeDirectorySnapshot,
  type OfficeRecord,
} from "./office-directory-schema";

function sameMembers(left: readonly string[], right: readonly string[]): boolean {
  return left.length === right.length && left.every((id, index) => id === right[index]);
}

function sameDefinition(left: OfficeDefinition, right: OfficeDefinition): boolean {
  return (
    left.id === right.id &&
    left.name === right.name &&
    left.description === right.description &&
    left.icon.symbol === right.icon.symbol &&
    left.icon.hue === right.icon.hue &&
    left.leaderAgentId === right.leaderAgentId &&
    sameMembers(left.memberAgentIds, right.memberAgentIds)
  );
}

function replaceOffice(directory: OfficeDirectorySnapshot, updated: OfficeRecord): OfficeDirectorySnapshot {
  return { ...directory, offices: directory.offices.map((office) => (office.id === updated.id ? updated : office)) };
}

const requireKnownAgent = Effect.fn("OfficeDirectory.requireKnownAgent")(function* (
  agentId: string | null,
  knownAgentIds: ReadonlySet<string>,
) {
  if (agentId !== null && !knownAgentIds.has(agentId)) {
    return yield* new OfficeDirectoryError({ code: "unknown-agent" });
  }
});

const requireMembership = Effect.fn("OfficeDirectory.requireMembership")(function* (
  memberAgentIds: readonly string[],
  leaderAgentId: string | null,
  knownAgentIds: ReadonlySet<string>,
) {
  if (new Set(memberAgentIds).size !== memberAgentIds.length) {
    return yield* new OfficeDirectoryError({ code: "duplicate-members" });
  }
  if (leaderAgentId !== null && !memberAgentIds.includes(leaderAgentId)) {
    return yield* new OfficeDirectoryError({ code: "leader-not-member" });
  }
  for (const agentId of memberAgentIds) yield* requireKnownAgent(agentId, knownAgentIds);
});

function reconcileReferences(
  directory: OfficeDirectorySnapshot,
  knownAgentIds: ReadonlySet<string>,
): OfficeDirectorySnapshot {
  const chiefAgentId =
    directory.chiefAgentId !== null && knownAgentIds.has(directory.chiefAgentId) ? directory.chiefAgentId : null;
  let changed = chiefAgentId !== directory.chiefAgentId;
  const offices = directory.offices.map((office) => {
    const memberAgentIds = office.memberAgentIds.filter((id) => knownAgentIds.has(id));
    const leaderAgentId =
      office.leaderAgentId !== null && knownAgentIds.has(office.leaderAgentId) ? office.leaderAgentId : null;
    if (memberAgentIds.length === office.memberAgentIds.length && leaderAgentId === office.leaderAgentId) {
      return office;
    }
    changed = true;
    return { ...office, memberAgentIds, leaderAgentId };
  });
  return changed ? { ...directory, chiefAgentId, offices } : directory;
}

export const applyOfficeDirectoryAction = Effect.fn("OfficeDirectory.applyAction")(function* (
  directory: OfficeDirectorySnapshot,
  action: OfficeDirectoryAction,
  knownAgentIds: ReadonlySet<string>,
) {
  if (action.type === "set-chief") {
    yield* requireKnownAgent(action.agentId, knownAgentIds);
    return directory.chiefAgentId === action.agentId ? directory : { ...directory, chiefAgentId: action.agentId };
  }
  if (action.type === "reconcile-agent-references") return reconcileReferences(directory, knownAgentIds);
  if (action.type === "create-office") {
    yield* requireMembership(action.office.memberAgentIds, action.office.leaderAgentId, knownAgentIds);
    const existing = directory.offices.find((office) => office.id === action.office.id);
    if (existing) {
      if (sameDefinition(existing, action.office)) return directory;
      return yield* new OfficeDirectoryError({ code: "office-exists" });
    }
    return { ...directory, offices: [...directory.offices, { ...action.office, archived: false }] };
  }
  const office = directory.offices.find((entry) => entry.id === action.officeId);
  if (!office) return yield* new OfficeDirectoryError({ code: "office-not-found" });
  if (action.type === "update-office") {
    const updated = { ...office, name: action.name, description: action.description, icon: action.icon };
    return sameDefinition(office, updated) ? directory : replaceOffice(directory, updated);
  }
  if (action.type === "set-office-members") {
    yield* requireMembership(action.memberAgentIds, action.leaderAgentId, knownAgentIds);
    const updated = { ...office, memberAgentIds: action.memberAgentIds, leaderAgentId: action.leaderAgentId };
    return sameDefinition(office, updated) ? directory : replaceOffice(directory, updated);
  }
  const archived = action.type === "archive-office";
  return office.archived === archived ? directory : replaceOffice(directory, { ...office, archived });
});
