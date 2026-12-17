# Landing Zone, Network, and Identity

A landing zone is the foundation every workload lands on: the resource
hierarchy, guardrails, network, and identity model. Most organizations already
have one. Discover it and design within it; propose changes to it only through
its owners.

## Resource Hierarchy

| Concept | AWS | Azure | Google Cloud | Kubernetes / on-premises |
|---------|-----|-------|--------------|--------------------------|
| Top-level container | Organization | Tenant / root management group | Organization | Cluster fleet / data center |
| Grouping for policy | Organizational unit | Management group | Folder | Cluster or namespace group |
| Isolation and billing boundary | Account | Subscription | Project | Cluster or namespace |
| Resource grouping | Tags, stacks | Resource group | Labels | Namespace, labels |
| Guardrails | Service control policies, Config rules | Azure Policy | Organization policies | Admission policies (OPA Gatekeeper, Kyverno) |

### Isolation Guidelines

- Separate production from non-production at the isolation boundary
  (account/subscription/project), not just by naming.
- Give each workload or team its own boundary where the organization allows it;
  this limits blast radius and simplifies cost allocation.
- Keep shared services (networking hub, logging, security tooling) in dedicated
  boundaries owned by the platform team.
- Apply guardrails at the grouping level so new boundaries inherit them.

## Network Topology

| Pattern | Use when | Notes |
|---------|----------|-------|
| Single network per environment | Small estate, few workloads | Simple; outgrows itself quickly |
| Hub and spoke | Shared egress, inspection, or on-premises connectivity | Hub owns firewalls and gateways; spokes host workloads |
| Provider-managed transit / virtual WAN | Many networks across regions | Central routing; watch data-processing charges |
| Service networking / private endpoints only | Mostly managed services, little east-west traffic | Fewer routed networks, more private endpoints |
| Kubernetes network policies | In-cluster segmentation | Default-deny per namespace, allow by label |

### Network Design Checklist

- [ ] Address plan with non-overlapping ranges across environments, regions, and on-premises
- [ ] Public, private, and data tiers separated; data stores never in public subnets
- [ ] Ingress through managed load balancers or gateways with TLS and a web application firewall where exposed
- [ ] Egress controlled and logged; outbound to the internet only through known paths
- [ ] Private connectivity to managed services (private endpoints or equivalent)
- [ ] Firewall and security-group rules reference identities or groups, not wide address ranges
- [ ] Hybrid links (VPN, dedicated interconnect) sized and redundant to the reliability target
- [ ] DNS: private zones for internal names, clear split-horizon rules
- [ ] Flow logs enabled where investigations or compliance require them

## Identity and Access

### Human Access

- Federate workforce identity from the organization's identity provider; no
  local user accounts in cloud boundaries.
- Grant access through groups and roles, time-bound for privileged roles.
- Require MFA; use just-in-time elevation for production write access.
- Keep break-glass accounts few, monitored, and tested.

### Workload Identity

| Need | Preferred approach |
|------|--------------------|
| Workload calls cloud APIs | Platform-native workload identity (role or managed identity bound to the compute) |
| Kubernetes pod calls cloud APIs | Federated service-account identity, not node-wide credentials |
| CI/CD deploys infrastructure | OIDC federation from the CI system to a scoped deploy role |
| Service-to-service inside the platform | mTLS with workload identities (service mesh or SPIFFE/SPIRE) |
| Third-party SaaS integration | Scoped tokens stored in the secret store, rotated on a schedule |

Avoid long-lived static keys. Where one is unavoidable, store it in the secret
store, scope it narrowly, rotate it, and alert on its use from unexpected
locations.

### Least Privilege Practices

- Start from no permissions and add what the workload demonstrably needs.
- Scope permissions to specific resources, not to whole services or `*`.
- Separate deploy-time permissions (CI role) from run-time permissions (workload role).
- Review unused permissions periodically with the provider's access analysis tools and remove them.

## Encryption

- [ ] Encryption at rest enabled on every data store, volume, backup, and bucket
- [ ] Customer-managed keys where regulation or policy requires key control
- [ ] Key rotation configured; key deletion protected and approval-gated
- [ ] TLS 1.2 or later on every external and internal endpoint
- [ ] Certificates issued and renewed automatically
- [ ] Secrets in the secret store, encrypted with a managed key

## Data Residency

- Record which data classes are subject to residency rules and which regions or
  sites are allowed for each.
- Enforce allowed regions with guardrail policies, not just documentation.
- Check that backups, replicas, logs, and analytics copies stay in allowed
  regions too; these are the usual leaks.
- Confirm that each managed service used is available in the allowed regions
  before committing to it.
- Involve the Compliance Agent when residency, sovereignty, or cross-border
  transfer rules apply.

## Recording the Foundation

Capture in the infrastructure specification: the hierarchy and boundaries per
environment, guardrails inherited, network topology and address plan, human and
workload identity model, key management approach, and residency constraints.
