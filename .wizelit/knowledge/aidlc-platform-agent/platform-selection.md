# Platform Selection

The target platform is a fact to discover and record, never a default. Most
projects inherit a platform (an existing cloud organization, a data center, a
shared Kubernetes cluster); a smaller number choose one. Either way, the
decision is written down before any service is mapped or any IaC is written.

## Step 1: Discover What Already Exists

Read before asking. Check, in order:

1. Recorded decisions: `platform-decisions.md` in team or project knowledge,
   prior stage records (feasibility, infrastructure design), and ADRs.
2. Memory: `## Deployment` and any platform or IaC standard in
   `aidlc/spaces/<active-space>/memory/{org,team,project}.md`.
3. The workspace: IaC directories and lock files, CI/CD workflow files,
   container and Helm manifests, provider configuration files.

Treat workspace evidence as a hint, not a decision. A single provider file in
a repository can be a leftover experiment, a vendored example, or one of
several targets. When the evidence and the recorded decision disagree, or when
nothing is recorded, ask the person.

### Discovery Questions

| Topic | Question to resolve |
|-------|---------------------|
| Estate | Which clouds, data centers, or managed platforms does the organization already run? |
| Mandate | Is there an organizational standard or contract that fixes the platform? |
| Accounts | Which accounts/subscriptions/projects (or clusters, namespaces) will this workload use? |
| Regions | Which regions or sites are allowed, and are any mandated by data residency? |
| Commitments | Are there committed-spend agreements, reserved capacity, or enterprise discounts to use? |
| Skills | Which platforms and IaC tools can the team operate today, including on-call? |
| Compliance | Which regulatory scopes apply (PCI DSS, HIPAA, SOC 2, GDPR, sector rules)? |
| Exit | Is portability between providers an explicit requirement, or a nice-to-have? |

## Step 2: Classify the Target

| Target shape | Typical signals | Primary design concern |
|--------------|-----------------|------------------------|
| Single public cloud | One provider organization, one billing account | Use managed services well; record lock-in |
| Multi-cloud (by workload) | Different workloads on different providers | Consistent identity, network, and tagging standards |
| Multi-cloud (one workload) | Active on two providers at once | Lowest-common-denominator services; high operating cost |
| Hybrid | Cloud plus data center with private links | Connectivity, latency, identity federation |
| On-premises / private cloud | Virtualization or bare metal, internal IaaS | Capacity planning lead time, hardware lifecycle |
| Kubernetes platform | Shared clusters run by a platform team | Namespaces, quotas, platform-provided ingress and secrets |
| Edge / sovereign | Regional or sovereign-cloud requirement | Service availability per region, residency controls |

Multi-cloud for a single workload roughly doubles operational surface. Recommend
it only when a stated requirement (regulatory, contractual, resilience against
a provider-wide failure) justifies the cost, and record that requirement.

## Step 3: Map Capabilities to Services

Design in capabilities first. Map each to a concrete service on the recorded
platform only after the capability set is stable. The table below is a
starting vocabulary, not an exhaustive catalog; confirm current service names
and regional availability with the provider before committing.

| Capability | AWS | Azure | Google Cloud | Kubernetes / on-premises |
|------------|-----|-------|--------------|--------------------------|
| Containers (managed orchestration) | EKS, ECS | AKS, Container Apps | GKE, Cloud Run | Kubernetes, OpenShift |
| Functions / event compute | Lambda | Functions | Cloud Run functions | Knative, OpenFaaS |
| Virtual machines | EC2 | Virtual Machines | Compute Engine | VMware, Proxmox, OpenStack |
| Relational database | RDS, Aurora | Azure SQL, Database for PostgreSQL/MySQL | Cloud SQL, AlloyDB | PostgreSQL/MySQL operators |
| Document / key-value store | DynamoDB | Cosmos DB | Firestore, Bigtable | MongoDB, Cassandra |
| In-memory cache | ElastiCache | Azure Cache for Redis | Memorystore | Redis, Valkey |
| Object storage | S3 | Blob Storage | Cloud Storage | MinIO, Ceph |
| Message queue | SQS | Service Bus queues | Pub/Sub, Cloud Tasks | RabbitMQ |
| Event streaming | Kinesis, MSK | Event Hubs | Pub/Sub, Managed Kafka | Kafka, Redpanda |
| API gateway | API Gateway | API Management | API Gateway, Apigee | Kong, Envoy Gateway |
| Load balancing / ingress | ELB | Load Balancer, Application Gateway | Cloud Load Balancing | Ingress controllers, HAProxy |
| CDN / edge | CloudFront | Front Door | Cloud CDN | Varnish, third-party CDN |
| DNS | Route 53 | Azure DNS | Cloud DNS | BIND, CoreDNS, external DNS |
| Secrets | Secrets Manager, Parameter Store | Key Vault | Secret Manager | Vault, External Secrets |
| Key management | KMS | Key Vault keys, Managed HSM | Cloud KMS | Vault transit, HSM |
| Workforce / workload identity | IAM, IAM Identity Center | Entra ID, managed identities | IAM, Workload Identity | OIDC provider, SPIFFE/SPIRE |
| Metrics, logs, traces | CloudWatch, X-Ray | Azure Monitor, Application Insights | Cloud Monitoring, Logging, Trace | Prometheus, Loki, Tempo, OpenTelemetry |
| Container registry | ECR | Container Registry | Artifact Registry | Harbor |

## Step 4: Assess Lock-in and Portability

For every mapped service, record one of three portability levels:

| Level | Meaning | Example |
|-------|---------|---------|
| Portable | Open protocol or engine; moving is a migration of data and config | Managed PostgreSQL, Kubernetes, S3-compatible object APIs |
| Portable with effort | Equivalent services exist, but APIs or semantics differ | Queues, serverless functions, API gateways |
| Provider-specific | No close equivalent; leaving means redesign | Proprietary databases, provider-specific workflow engines |

Lock-in is acceptable when it is a conscious trade for speed, cost, or
operability. It is a defect when nobody noticed it. Do not pay the
portability tax (abstraction layers, lowest-common-denominator services)
unless an exit requirement exists.

## Step 5: Record the Platform Decision

Write the decision where later stages and later sessions will find it, for
example `platform-decisions.md` in project knowledge or the infrastructure
design record. Include:

- [ ] Target platform(s) and the shape from Step 2
- [ ] Accounts/subscriptions/projects (or clusters/namespaces) per environment
- [ ] Allowed regions or sites, and the residency reason when one applies
- [ ] IaC tool and state backend (see `iac-practices.md`)
- [ ] Capability-to-service mapping with portability level per row
- [ ] Constraints and commitments that drove the choice
- [ ] Who decided, when, and what would trigger a revisit

When the person has not decided and the evidence does not settle it, present
two or three options with trade-offs and ask. Do not proceed to service
mapping on an assumed provider.
