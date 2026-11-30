# Office management

## Status

This document separates the current backend foundation from the planned product.
The [product plan](../../plans/offices-issues/EPIC.md) and
[interface specification](../../plans/offices-interface.md) describe the full feature.

The foundation adds a backend-local office directory. No production service constructs
the store yet. There are no new IPC handlers, Team API routes, agent tools, runtime grants,
or navigation controls in this change. Existing agent profiles, sidebar sections, SQLite
data, and provider sessions keep their current behavior.

## Product model

The user selects the chief agent for the active host. The user also chooses its provider,
account, model, and supported reasoning effort through the agent profile. No model is the
default organizational owner by name. A team leader may choose configurations for delegated
work within a grant, but that does not replace the user's selected chief.

An office is an organizational workspace on a host. It is distinct from a host, a sidebar
folder, an agent job role, and the access role of a human server member. An office can own
projects, tasks, communication, and scoped execution resources as those features ship.
The first version of the directory stores its identity, display metadata, leader, members,
and archive state only.

Chiefs and team leaders manage work. Specialists implement, test, review, and integrate it.
Authority to grant an allowed execution scope to a specialist is separate from authority
to execute tools. This distinction must be checked at the host tool boundary.

## Current directory

| Value | Meaning |
| --- | --- |
| `revision` | Non-negative safe integer for optimistic concurrency |
| `chiefAgentId` | Selected chief, or `null` when unconfigured |
| `offices[].id` | Stable caller-supplied identifier |
| `offices[].name` | Display name |
| `offices[].description` | Purpose of the office |
| `offices[].icon.symbol` | Short display symbol |
| `offices[].icon.hue` | Integer hue from 0 through 359 |
| `offices[].leaderAgentId` | Leader reference, or `null` |
| `offices[].memberAgentIds` | Distinct agent references; a leader must be a member |
| `offices[].archived` | Whether the office is archived |

Effect schemas in `src/backend/offices/office-directory-schema.ts` own the local types
and validation. They stay outside `packages/contracts` until the transport work establishes
a shared process boundary. The directory refers to existing agent IDs; it does not copy
provider credentials, models, histories, or human access rules.

An agent can appear in more than one office. Membership grants no data or tool access.
Future execution must bind each assignment to an office, project, task, thread, and environment.
Separate specialists and environments are the default. Sharing an agent identity must never
silently join office histories or execution rights.

## Persistence and concurrency

`OfficeDirectoryStore` exposes Effect operations to initialize, read a snapshot, and mutate
the directory. A process owner must create one store instance for each directory path.
The semaphore serializes that instance; it is not a lock across processes or independent
store instances. Production wiring must give that owner the same lifetime as its host.

The stable file name is `openbot-office-directory.json`. The file contains `version: 1`.
It stores small host configuration, as the sidebar layout does. Agent conversations and
work execution remain in their existing stores. Do not put an unbounded task history in this file.

Initialization treats a missing file as an empty directory with revision zero. It does not
write a file. An invalid, unreadable, or unsupported-version file returns a typed failure.
It is not reset, moved aside, migrated to an empty structure, or replaced by a fallback file.
Unknown fields in a version-one payload are rejected to avoid dropping data during a rewrite.

A mutation includes `expectedRevision`. The comparison and update occur in the same queue.
A stale command fails without a disk write. A successful change advances the revision once.
A no-op preserves the revision. Commands and the supplied agent ID set are copied before
queued work runs, and returned snapshots are defensive copies.

Each write creates an exclusive temporary file in the destination directory, flushes and
closes it, then renames it onto the destination. A failed rename does not fall back to an
in-place write. The stored in-memory snapshot changes only after the replacement succeeds.
The commit region is not interruptible, so cancellation cannot split a successful file
replacement from the memory update. This provides atomic replacement and process-restart
consistency; it is not a guarantee against every filesystem or power-loss failure.

The current actions are:

- Select, replace, or clear the chief.
- Create an office with a stable ID and complete initial membership.
- Change office metadata.
- Replace the office leader and member list together.
- Archive or restore an office.
- Explicitly reconcile references to removed agents.

Creating the same office ID with the same definition is a no-op at the current revision.
A different definition for an existing ID is a conflict. This does not replace durable
operation receipts for future multi-service resource creation. Archive and restore preserve
the office record and agent references; the foundation has no permanent-delete action.
Archiving this metadata does not stop active agents. Runtime stopping belongs to the later
office lifecycle service.

The caller must supply a complete authoritative set of agent IDs for its host. A disconnected
client, incomplete list, or permission-filtered view is not a valid reconciliation source.
Initialization never prunes references. The future agent deletion path must coordinate with
office mutations before it can use reconciliation. It must not select a replacement chief.

## Planned integration boundaries

| Area | Required owner and behavior |
| --- | --- |
| Configuration API | Host service validates input, human access, revision, and audit outcome |
| Shared transport | Append an optional `V10` capability to the current registry; preserve released schemas |
| Desktop and web | Separate adapters call the same host service; scope lives inside the server-keyed provider |
| Mobile | Equivalent chief and office selection, using the same host state |
| Agent tools | Verify caller, real origin, office scope, and delegated grant on every call |
| Provider routing | Use the actual per-account model catalogue and supported reasoning levels |
| Execution isolation | Enforce file, process, tool, MCP, browser, and credential boundaries in the runtime |
| Workflows | Persist plans, run snapshots, dependency state, receipts, retries, and cancellation |

The fixed chief icon opens `MAIN_THREAD_ID`. It must not restore the agent's last task thread.
Office selection is an organizational scope, not a dynamically added window-page identifier.
All applicable agent, channel, pin, search, and count selectors use that scope. An empty office
must not show the previous office's active chat. Existing all-agent navigation stays available.

Do not extend the released sidebar-folder protocol to carry offices. Do not reuse the human
`AgentAccessRole` as the agent's job role. Do not turn an agent-origin action into a person-origin
action to pass the existing workflow or channel checks. Use explicit grants with the real origin.

Office permissions and quotas must cover the whole descendant tree. Limits shared by an account
must be shared across offices as well. Unknown quota data stays unknown. A stop operation must
block new descendants, cancel active work, and reject late attempts to revive stopped tasks.

Independent review names the exact artifact version. A later change invalidates its earlier
approval. Leaders accept the outcome; an execution specialist performs any shell-based merge,
build, test, or integration.

## Verification

Run the focused end-to-end script from the repository root:

```sh
bun scripts/office-directory-e2e.ts
```

The script uses isolated temporary profiles and real filesystem operations. Its repeatable
report is written under `.openbot-build/office-directory-e2e/`. Coverage includes restart from
another process, two offices, chief changes, membership validation, concurrent revision conflicts,
no-ops, archive and restore, defensive copies, explicit reconciliation, rejected file preservation,
and failed writes. Existing profile and sidebar fixtures must remain unchanged.

This test covers the current storage boundary. It does not claim UI, network authorization,
sandbox isolation, provider routing, or autonomous workflow coverage. Those checks are acceptance
criteria in the [implementation issues](../../plans/offices-issues/README.md).
