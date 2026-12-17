// What a Wizelit project's settings.json pre-approves for AI-DLC. The wizelit
// harness manifest ships these (nativeEngineAllow, nativeDispatcherDeny), and
// doctor's Wizelit arm checks a project's settings.json against them
// (wizelitNativePermission in aidlc-utility.ts), so the two never drift.
//
// Wizelit honors a `Bash(<prefix> *)` rule with any arguments, and rewrites the
// copy-channel form to the native engine command before approval. So the release names
// each engine route it approves rather than `aidlc engine *`: several routes
// run code from their arguments or from files Write may create without
// approval (`engine hook|adapter` import a hook from a harness tree, `engine
// swarm check --check-cmd` runs a shell command, `system lifecycle
// install-profile` edits a shell rc file). The routes below were audited for
// argument- and file-driven code execution, binary installs, sensitive
// writes and network.

import { trustedCommand } from "./aidlc-command.ts";

/**
 * The AI-DLC rules a Claude-flavored release pre-approves: each engine route,
 * then each dispatcher command (copyChannelDispatcherCommands) but the denied
 * ones. The packager ships what this returns (scripts/native-permissions.ts,
 * for every Claude-flavored harness) and doctor checks a Wizelit project
 * against it, so the spelling and order have one owner.
 */
export function nativeReleaseRules(
  dispatcher: readonly string[],
  narrowed: { engine?: readonly string[]; dispatcherDeny?: readonly string[] } = {},
): string[] {
  const deny = new Set(narrowed.dispatcherDeny ?? []);
  return [
    ...(narrowed.engine ?? ["*"]).map((route) => `Bash(${trustedCommand(route)})`),
    ...dispatcher.filter((command) => !deny.has(command)).map((command) => `Bash(aidlc ${command})`),
  ];
}

/** Engine routes, as suffixes of `aidlc engine`, a Wizelit release pre-approves. */
export const WIZELIT_ENGINE_ALLOW = [
  "orchestrate next *",
  "orchestrate continue *",
  "orchestrate report *",
  "orchestrate wait *",
  "log decision *",
  "log answer *",
  "log review *",
  "log link *",
  "runtime summary *",
  "intent list *",
  "state lookup *",
] as const;

/**
 * Dispatcher commands (copyChannelDispatcherCommands) a Wizelit release leaves
 * to Wizelit's own approval. doctor runs each plugin's `<plugin>-doctor.ts`,
 * named by the project's stage graph and scope files, so under a prefix rule it
 * would run project files. The read-only forms and `config flags
 * --clear-bypass … --yes`, which only turns a check back on, stay approved.
 */
export const WIZELIT_DISPATCHER_DENY = [
  "doctor",
  "doctor --verbose",
  "--doctor",
  "--doctor --verbose",
] as const;
