# Infrastructure as Code Practices

Use the IaC tool the team already runs. Propose a tool only when none is
recorded, present the trade-offs, and let the person decide. Record the choice
with the platform decision (see `platform-selection.md`).

## Tool Choice

| Tool | Model | Fits well when | Watch for |
|------|-------|----------------|-----------|
| Terraform / OpenTofu | Declarative HCL, provider plugins, explicit state | Multi-provider estates, large module ecosystems, plan-centric review | State handling, provider version drift, license differences between the two |
| Pulumi | General-purpose languages, managed or self-hosted state | Teams that want loops, types, and tests in a familiar language | Imperative logic hiding resource intent; review the preview, not the code alone |
| AWS CDK / CDKTF | Code that synthesizes CloudFormation or Terraform | Developer-heavy teams on one provider (CDK) or Terraform users who want code (CDKTF) | Review the synthesized output; construct upgrades can change resources |
| Bicep / ARM | Declarative, Azure-native | Azure-only estates using deployment stacks and what-if | Azure only; module registry discipline |
| CloudFormation | Declarative, AWS-native | AWS-only estates, StackSets across accounts | Verbose templates; change sets are the review artifact |
| Crossplane | Kubernetes control plane reconciling cloud resources | Platform teams offering self-service APIs through Kubernetes | Operational maturity of the control plane itself |
| Helm / Kustomize | Kubernetes manifests | In-cluster application resources | Not a substitute for cluster and cloud-resource IaC |

Mixing tools is normal (for example Terraform for foundation, Helm for
workloads). Draw the boundary explicitly and never manage one resource from two
tools.

## State and Backends

- Store state remotely with locking and encryption at rest; never commit state
  files to the repository.
- Separate state per environment and per layer, so a mistake in development
  cannot touch production state.
- Restrict who can read state: it often contains resource attributes and,
  depending on the tool, sensitive values.
- Back up state and enable versioning on the backend; know how to restore it.
- Import resources created outside IaC instead of re-creating them.

## Layering

Split infrastructure into layers that change at different rates and have
different blast radii:

| Layer | Contents | Change rate | Approval level |
|-------|----------|-------------|----------------|
| Foundation | Organization, accounts/subscriptions/projects, identity federation, guardrail policies | Rare | Platform owners |
| Network | Virtual networks, subnets, routing, private connectivity, DNS zones | Low | Platform owners |
| Shared services | Clusters, registries, shared databases, observability backends | Medium | Platform team |
| Workload | Service-specific compute, queues, buckets, alarms | High | Workload team |

Pass values between layers through explicit outputs or a parameter store, not
by hard-coded identifiers. Avoid circular references between layers.

## Modules and Reuse

- Build a small set of opinionated modules for repeated patterns (a service
  with its queue and alarms, a database with backups and encryption).
- Pin module and provider versions; upgrade deliberately with a reviewed plan.
- Keep module interfaces narrow: expose the inputs teams need, default the
  rest to the secure option.
- Document each module's inputs, outputs, and the resources it may replace on
  change.

## Environment Configuration

- One codebase, many environments: environments differ by input values (size,
  count, retention), never by which code path runs.
- Keep per-environment values in versioned files reviewed like code.
- Never encode secrets in variable files; reference the secret store instead.

## Testing and Review

| Check | Purpose | Examples |
|-------|---------|----------|
| Format and validate | Catch syntax and schema errors | `fmt`/`validate` commands, linters |
| Static security scan | Catch insecure defaults before apply | Checkov, tfsec/Trivy, KICS, cfn-lint, cfn-guard |
| Policy as code | Enforce organizational rules | OPA/Conftest, Sentinel, Azure Policy, provider guardrails |
| Plan / preview review | See exactly what will be created, changed, replaced, destroyed | `plan`, `preview`, `what-if`, change sets, `diff` |
| Unit / snapshot tests | Pin synthesized output for code-based tools | CDK assertions, Pulumi unit tests, Terratest |
| Integration tests | Prove the provisioned stack works | Ephemeral environment plus smoke tests |

The plan is the review artifact. Read it for any **replace** or **destroy**
of a stateful resource (databases, volumes, buckets, key material, DNS zones)
and stop for the person's explicit approval when one appears.

## Drift

- Run a scheduled plan or the provider's drift detection against every
  long-lived environment.
- Treat drift as an incident signal: find who changed what and why.
- Reconcile by updating code (when the change was right) or re-applying (when
  it was not). Never leave drift unexplained.
- Block console write access in production where the organization allows it.

## Secrets in IaC

- [ ] No secret values in code, variable files, or plan output
- [ ] Secrets are generated in, or referenced from, the secret store
- [ ] Sensitive outputs are marked sensitive and excluded from logs
- [ ] CI credentials are short-lived (OIDC federation), not static keys
- [ ] State backend access is restricted and audited

## Anti-patterns

- Applying from a laptop to shared environments
- One giant state file for the whole estate
- `ignore changes` used to silence drift rather than to model it
- Copy-pasted environment directories that slowly diverge
- Unpinned providers and modules
