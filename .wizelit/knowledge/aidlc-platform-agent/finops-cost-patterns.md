# FinOps and Cost Patterns

Cost is a design input, not an after-the-fact report. These practices apply on
any platform; use the recorded provider's billing tools and pricing pages for
the actual numbers.

## The FinOps Loop

| Phase | Goal | Platform agent actions |
|-------|------|------------------------|
| Inform | Everyone can see what things cost and who owns them | Tagging/labeling scheme, cost estimate per environment, unit cost definition, cost dashboards |
| Optimize | Spend less for the same outcome | Right-sizing, commitments, interruptible capacity, storage tiering, egress reduction |
| Operate | Keep it that way | Budgets, anomaly alerts, regular review cadence, cost checks in design and CI |

Run the loop continuously. A one-time optimization decays within months as
workloads change.

## Estimating Cost per Environment

Produce an estimate for each environment tier during Infrastructure Design:

| Environment | Sizing assumption | Runtime assumption | Monthly estimate | Main cost drivers |
|-------------|-------------------|--------------------|------------------|-------------------|
| Development | Minimum viable size | Office hours, auto-stop | | |
| Test / CI | Ephemeral | Per pipeline run | | |
| Staging | Production topology, reduced scale | Always on or scheduled | | |
| Production | Sized to NFR load targets | Always on | | |

- Use the provider's pricing calculator or a cost-estimation tool on the IaC
  plan (for example Infracost for Terraform/OpenTofu).
- State assumptions explicitly: request volume, data volume and growth,
  retention periods, data transfer.
- Include the often-missed lines: data transfer and egress, NAT or gateway
  processing, log ingestion and retention, backups and snapshots, support plans.

## Unit Cost

Pick one unit that tracks business value: cost per request, per active user,
per tenant, per order, or per GB processed. Track it over time. A rising unit
cost with flat traffic is an efficiency regression; a rising total with a flat
unit cost is growth.

## Tagging and Labeling

Define the scheme before the first resource is created; retrofitting is slow.

| Key | Example value | Purpose |
|-----|---------------|---------|
| `owner` | `team-payments` | Accountability |
| `environment` | `prod` | Split by tier |
| `service` | `checkout-api` | Allocate to workload |
| `cost-center` | `cc-1234` | Chargeback/showback |
| `managed-by` | `terraform` | Detect resources created outside IaC |

Enforce the scheme with policy-as-code and default tags in the IaC provider
configuration. Report untagged spend as its own line and drive it toward zero.

## Optimization Levers

| Lever | When it fits | Caution |
|-------|--------------|---------|
| Right-sizing | Utilization consistently low (for example under 40% CPU and memory) | Measure peak, not average; keep headroom for failover |
| Autoscaling and scale-to-zero | Variable or bursty load | Cold-start latency; minimum capacity for SLOs |
| Scheduled shutdown | Non-production environments | Shared environments need an agreed schedule |
| Commitment discounts (reserved capacity, savings plans, committed-use discounts) | Steady baseline usage known for 1 to 3 years | Commit only to the stable baseline; review coverage and utilization monthly |
| Interruptible capacity (spot, preemptible, low-priority) | Stateless, fault-tolerant, batch, CI runners | Must tolerate interruption with short notice |
| Newer or alternative CPU architectures | Workloads that build for them | Verify dependencies and performance first |
| Storage tiering and lifecycle rules | Data with declining access over time | Retrieval fees and minimum storage durations |
| Egress reduction | High data transfer between regions, zones, or to the internet | Co-locate chatty services; cache at the edge; compress |
| Managed vs self-run | Small teams operating complex software | Compare total cost including people time, not just the bill |

## Budgets and Anomaly Alerts

- [ ] Budget per account/subscription/project and per environment
- [ ] Alerts at forecast and actual thresholds (for example 80% and 100%)
- [ ] Anomaly detection on daily spend by service and by tag
- [ ] Alerts route to the owning team, not to a shared inbox nobody reads
- [ ] Monthly cost review with owners: top movers, untagged spend, commitment coverage

## Kubernetes Cost Allocation

Cluster bills hide workload costs. Allocate them explicitly:

- Allocate node cost to namespaces or workloads by requested (not used)
  CPU and memory, since requests reserve capacity.
- Set requests close to real usage; inflated requests are the main source of
  cluster waste.
- Account for idle capacity and shared system components as separate lines.
- Use an allocation tool (for example OpenCost or the provider's cost
  allocation feature) and label workloads with the same keys as cloud resources.

## FOCUS

The FinOps Open Cost and Usage Specification (FOCUS) defines a common schema
for billing data across providers. When the organization runs more than one
platform, prefer FOCUS-formatted exports so cost reporting does not need a
separate pipeline per provider.

## Design Review Checklist

- [ ] Cost estimate per environment with stated assumptions
- [ ] Unit cost defined and measurable from telemetry
- [ ] Tagging scheme applied by default in IaC
- [ ] Non-production shutdown or scale-down plan
- [ ] Data transfer paths reviewed for cross-zone, cross-region, and internet egress
- [ ] Commitment strategy noted (or explicitly deferred until usage is known)
- [ ] Budgets and anomaly alerts included in the provisioning plan
