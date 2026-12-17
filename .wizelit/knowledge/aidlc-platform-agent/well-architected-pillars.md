# Well-Architected Pillars

AWS, Microsoft Azure, and Google Cloud each publish a well-architected
framework. They converge on the same six concerns. Review every design against
these pillars in provider-neutral terms, then use the recorded provider's own
framework as the detailed lens when one exists.

## Pillar Mapping

| Pillar | AWS Well-Architected | Azure Well-Architected | Google Cloud Well-Architected |
|--------|----------------------|------------------------|-------------------------------------|
| Operational excellence | Operational Excellence | Operational Excellence | Operational excellence |
| Security | Security | Security | Security, privacy, and compliance |
| Reliability | Reliability | Reliability | Reliability |
| Performance efficiency | Performance Efficiency | Performance Efficiency | Performance optimization |
| Cost optimization | Cost Optimization | Cost Optimization | Cost optimization |
| Sustainability | Sustainability | Sustainability workload guidance | Sustainability |

Pillar names and groupings change over time; check the current framework
before citing a specific question or recommendation by number.

## Operational Excellence

**Key questions**
- Can the workload be deployed, rolled back, and rebuilt entirely from code?
- Does every alert have an owner and a runbook?
- How is a change validated in production (canary, health checks, SLO burn)?

**Anti-patterns**
- Manual production changes with no record
- Alerts that page nobody, or page everybody
- Deployments that cannot be rolled back without a restore

## Security

**Key questions**
- Is every human and workload identity least-privilege and short-lived?
- Is data encrypted in transit and at rest, with keys under the team's control
  where regulation requires it?
- Are network paths to data stores private by default?
- Is there an audit trail for every privileged action?

**Anti-patterns**
- Long-lived static access keys in CI or on laptops
- Wildcard permissions "to get it working"
- Public storage buckets or databases reachable from the internet

## Reliability

**Key questions**
- What are the availability target, RTO, and RPO, and does the topology meet them?
- What happens when a zone, a dependency, or a region fails?
- Are backups tested by restoring them?
- Are quotas and limits known and monitored?

**Anti-patterns**
- Single-zone stateful components behind a "highly available" label
- Backups that have never been restored
- Retries without backoff that amplify an outage

## Performance Efficiency

**Key questions**
- Does the compute model fit the load shape (steady, spiky, batch, event-driven)?
- Where are the latency budgets spent, and is caching placed accordingly?
- Is scaling driven by the metric that actually saturates?

**Anti-patterns**
- Scaling on CPU for an I/O-bound or queue-bound service
- Choosing instance or node sizes by habit instead of measurement

## Cost Optimization

**Key questions**
- Is there a cost estimate per environment and a unit cost for the workload?
- Can every resource be attributed to an owner through tags or labels?
- Are non-production environments stopped or scaled down when idle?

**Anti-patterns**
- No budget or anomaly alert
- Production-sized development environments
- Ignoring data-transfer and egress costs in the design

See `finops-cost-patterns.md` for the detailed practices.

## Sustainability

**Key questions**
- Is utilization high enough that capacity is not idling?
- Can batch work shift to times or regions with lower carbon intensity?
- Is data retention as short as the requirements allow?

**Anti-patterns**
- Always-on capacity for occasional workloads
- Keeping every log and artifact forever

## Running a Review

1. Scope the review to one workload and its environments.
2. Gather inputs: architecture, NFR targets, infrastructure specification, cost
   estimate, and the recorded platform decision.
3. Walk each pillar's key questions; mark each answer as met, partially met,
   not met, or not applicable, with evidence.
4. Rate each gap by risk (high, medium, low) and effort.
5. Turn high-risk gaps into design changes or tracked items with an owner.
6. Record accepted trade-offs explicitly (see below).
7. Re-run the review after major changes, and at least once per release cycle
   for production workloads.

## Recording Trade-offs

Pillars conflict. A trade-off that is not written down becomes a surprise later.

| Trade-off | Typical tension | Record |
|-----------|-----------------|--------|
| Single region | Cost vs reliability | Availability target met, residual risk accepted by whom |
| Larger instances | Performance vs cost | Measured latency need, cost delta per month |
| Provider-specific service | Operability vs portability | Exit cost estimate, revisit trigger |
| Short log retention | Cost and sustainability vs investigation depth | Retention per log class, compliance minimums |

Each entry names the pillars in tension, the decision, the evidence, who
accepted it, and when it should be revisited.
