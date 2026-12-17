# Environment Provisioning

Provision every environment from the IaC selected in Construction, applying the
safety tier of that environment. The higher the tier, the more review the
change needs before it is applied, and the more the person stays in control.

## Safety Tiers

| Tier | Environments | Apply policy | Approval |
|------|--------------|--------------|----------|
| T0 | Personal sandbox, ephemeral preview | Auto-apply after a successful plan | None beyond the person's request |
| T1 | Shared development, test, CI | Apply from CI after plan and static checks pass | Peer review of the change |
| T2 | Staging, pre-production | Plan posted for review; apply only after the plan is reviewed | Named reviewer approves the plan |
| T3 | Production, and anything holding production data | Plan review, then the person's explicit approval, inside an agreed change window | The person (and any change process the organization requires) |

Record each environment's tier in the environment inventory. When the tier is
unknown, treat the environment as T3 until the person says otherwise.

## Actions That Always Need the Person's Approval

Regardless of tier, stop and ask the person before applying a plan that:

- **Destroys** any resource, or
- **Replaces** a stateful resource (database, volume, bucket, file share,
  key material, DNS zone, identity provider configuration), or
- **Applies to production** (T3), or
- Changes identity, network exposure, or encryption settings in a way that
  widens access.

Show the relevant plan lines, name what will be destroyed or replaced, state
whether data loss is possible and how it would be recovered, then wait for the
person's explicit answer. Do not infer approval from an earlier, broader
instruction.

## Provisioning Workflow

1. Confirm the target: environment name, tier, account/subscription/project,
   region, and the IaC revision to apply.
2. Run the plan/preview and save it as an artifact.
3. Run static checks and policy-as-code against the plan.
4. Review the plan: count creates, updates, replaces, destroys; flag every
   stateful replace and every destroy.
5. Obtain the approval the tier requires.
6. Apply exactly the reviewed plan; if the plan changed, start again at step 2.
7. Run the validation checklist below.
8. Update the environment inventory and record the run.

## Environment Parity

Environments differ only in scale, data, and secrets, never in topology or code
path.

| Allowed to differ | Must be the same |
|-------------------|------------------|
| Instance and node sizes, replica counts | IaC modules and their versions |
| Retention periods, backup frequency | Service types and engine versions |
| Data (synthetic or anonymized outside production) | Network topology and security controls |
| Secret values and endpoints | Deployment mechanism and pipeline |

When parity has to break (for example a feature only available in a
production-only region), record the exception and the risk it adds.

## Preview Environments

- Create per change or per branch from the same IaC with a T0 tier.
- Give each a time-to-live and destroy it automatically when the change merges
  or the TTL expires.
- Use synthetic data only; never copy production data into a preview.
- Cap their size and count with quotas so cost cannot run away.

## Lifecycle

| Event | Action |
|-------|--------|
| Create | Apply from IaC; register in inventory with owner, tier, cost center |
| Refresh | Re-apply the current IaC revision; refresh test data from an approved source |
| Scale down | Scheduled shutdown for non-production outside working hours |
| Teardown | Destroy from IaC after the person approves; confirm no orphaned resources or retained data remain |

## Validation Checklist

- [ ] Plan applied matches the reviewed plan
- [ ] No drift immediately after apply (a second plan shows no changes)
- [ ] Health checks pass for every deployed service
- [ ] Network: only intended ingress is reachable; private endpoints resolve
- [ ] Identity: workloads run with their own least-privilege identities
- [ ] Secrets are read from the secret store; none appear in logs or outputs
- [ ] Encryption at rest and in transit enabled as designed
- [ ] Monitoring, logging, and alerting are receiving data
- [ ] Backups are configured and the first one has completed
- [ ] Tags/labels are present on every resource
- [ ] Budget and anomaly alerts exist for the environment

## Rollback

| Situation | Approach |
|-----------|----------|
| Stateless resource change failed | Re-apply the previous IaC revision |
| Configuration change broke the service | Revert the change in code and apply; avoid console fixes |
| Stateful resource damaged or replaced | Restore from backup or snapshot per the recovery runbook, with the person's approval |
| Apply partially completed | Do not retry blindly; re-plan, review the remaining diff, then continue or revert |

Every T2 and T3 apply has a written rollback path before it starts.

## Environment Inventory

Record per environment: name, tier, platform and account/subscription/project,
region, IaC revision applied, state location, endpoints, owner, cost center,
last apply date, and last drift check result.
