<!--
  .wizelit/rules/aidlc.md — the AIDLC method @-import stub (NOT a copy).

  The AIDLC method (the layered practice files: org/team/project + phase rules)
  is authored ONCE at the workspace root under aidlc/spaces/default/memory/ —
  the single hand-editable source of truth, identical on every harness. This
  file is a REFERENCE, not a copy: Wizelit loads .wizelit/rules/*.md as
  always-on project rules and resolves each @-line below relative to this
  file, one level deep and confined to the workspace. Casual chat (outside an
  AIDLC stage) therefore sees the standing practices. AIDLC's own stage
  resolver reads the same tree directly and never needs this stub.

  From .wizelit/rules/ the workspace root is ../../, so the method tree is
  ../../aidlc/spaces/default/memory/. The lines ship pointed at the
  always-present `default` space, and `/aidlc space <name>` re-points them IN
  PLACE so the next turn's ambient rules follow the active space. At `default`
  the re-point is a byte-identical no-op. (AIDLC's own stage resolver follows
  the active space directly and never needs this stub.)

  Edit the METHOD at aidlc/spaces/default/memory/*, never here. If a new method
  file is added there, add a matching @-line below.
-->

@../../aidlc/spaces/default/memory/org.md
@../../aidlc/spaces/default/memory/team.md
@../../aidlc/spaces/default/memory/project.md
@../../aidlc/spaces/default/memory/phases/ideation.md
@../../aidlc/spaces/default/memory/phases/inception.md
@../../aidlc/spaces/default/memory/phases/construction.md
@../../aidlc/spaces/default/memory/phases/operation.md
