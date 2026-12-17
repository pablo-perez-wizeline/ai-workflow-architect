# Deployment Strategies

Patterns for releasing software safely with minimal risk to users and the ability to roll back quickly.

## Blue/Green Deployment

**How it works**: Maintain two identical environments (blue = current, green = new). Deploy the new version to green. Switch traffic from blue to green at the load balancer or DNS level. Keep blue running as an instant rollback target.

**Implementation options** (use the platform the project recorded):
- Containers: two target groups or backend pools behind the load balancer; a deployment controller shifts traffic (for example AWS CodeDeploy for ECS, Argo Rollouts or Flagger on Kubernetes, Azure Container Apps revisions, Cloud Run revisions).
- Functions: versioned aliases or revisions with weighted traffic (for example Lambda aliases, Azure Functions deployment slots, Cloud Run functions traffic splitting).
- PaaS: swap environment URLs or deployment slots (for example Elastic Beanstalk, Azure App Service slots, App Engine versions).

**Advantages**: Instant rollback (repoint to blue), full environment validation before switch.
**Drawbacks**: Double infrastructure cost during deployment window. Database schema must be backward-compatible.

## Canary Releases

**How it works**: Route a small percentage of traffic (1-5%) to the new version. Monitor error rates, latency, and business metrics. Gradually increase traffic if healthy; roll back if anomalies are detected.

**Implementation options**:
- A progressive-delivery controller with canary or linear step configurations (for example AWS CodeDeploy, Argo Rollouts, Flagger, Spinnaker, Google Cloud Deploy canary).
- Gateway or service-mesh weighted routing with a percentage-based traffic split (API gateway canary stages, Istio, Linkerd, Envoy).
- Monitoring alarms on the canary's metrics trigger automatic rollback on breaches.

**Advantages**: Limits blast radius. Detects issues with real traffic before full rollout.
**Drawbacks**: Requires robust monitoring. Stateful services need careful handling.

## Rolling Updates

**How it works**: Replace instances/tasks in batches. New version replaces a subset while the rest continue serving. Repeat until all instances run the new version.

**Implementation options**:
- Container orchestrators: the default strategy on most (Kubernetes `RollingUpdate` with `maxUnavailable` and `maxSurge`; ECS minimum and maximum healthy percent).
- VM groups: rolling update policy with a minimum in-service count (AWS Auto Scaling groups, Azure VM Scale Sets, Google managed instance groups).

**Advantages**: No extra infrastructure cost. Gradual rollout.
**Drawbacks**: Mixed versions during deployment (ensure backward compatibility). Slower rollback (redeploy the previous version).

## A/B Testing

**How it works**: Route specific user segments to different versions based on attributes (user ID, region, account type). Measure business outcomes (conversion, engagement) to decide which version wins.

**Distinction from canary**: A/B testing serves different experiences intentionally for experimentation; canary is a deployment safety mechanism.

**Implementation options**: An experimentation or feature-management service with statistical analysis (for example LaunchDarkly, Statsig, Optimizely, Unleash, GrowthBook). Edge or CDN routing based on cookies or headers (edge functions on the chosen CDN).

## Feature Flags

**How it works**: Deploy code with features wrapped in conditional flags. Toggle features on/off without redeployment.

**Implementation options**:
- **Managed flag services**: Feature flags with validation, gradual rollout, and automatic rollback (for example AWS AppConfig, Azure App Configuration, Firebase Remote Config, LaunchDarkly).
- **Open standards and self-hosted**: OpenFeature SDKs with a provider such as flagd, Unleash, or Flagsmith keep application code portable across flag backends.

**Best Practices**:
- Use feature flags for incomplete features merged to main (trunk-based development enabler).
- Clean up flags after full rollout; stale flags become technical debt.
- Categorize flags: release flags (temporary), ops flags (kill switches), experiment flags (A/B tests).
- Never put secrets or sensitive config in feature flags.

## Rollback Strategies

### Automated Rollback
- Configure monitoring alarms on error rate, latency p99, and 5xx count.
- The deployment controller automatically rolls back when alarms trigger during deployment.
- Functions: Repoint the alias or revision traffic to the previous version instantly.
- Containers: Reroute traffic back to the original target group, pool, or revision.

### Manual Rollback
- Keep the previous artifact (container image, function package) tagged and deployable.
- Document the rollback procedure as a runbook: which commands, in what order, who approves.
- Practice rollbacks regularly; an untested rollback is not a rollback plan.

## Database Migration During Deployment

The hardest part of zero-downtime deployment is schema changes. Follow the **expand-contract** pattern:

1. **Expand**: Add new columns/tables/indexes. Do not remove or rename existing ones. Deploy application code that writes to both old and new schemas.
2. **Migrate**: Backfill data from old schema to new schema.
3. **Contract**: After all application versions use the new schema, remove old columns/tables in a later release.

Never run destructive schema changes (DROP COLUMN, rename) in the same deployment as the application change.

## Zero-Downtime Deployment Checklist

- [ ] Load balancer health checks configured with appropriate thresholds
- [ ] Connection draining enabled (deregistration delay: 30-120 seconds)
- [ ] Graceful shutdown handling in application (finish in-flight requests, close DB connections)
- [ ] Database schema changes are backward-compatible
- [ ] Rollback plan tested and documented
- [ ] Monitoring and alarms in place before deployment starts
- [ ] Pre-deployment smoke tests pass in staging

## Deployment Windows and Freeze Periods

- Define standard deployment windows (e.g., Tuesday-Thursday 10:00-16:00 local time) when the team is available to monitor.
- Enforce code freeze periods during high-traffic events (Black Friday, product launches) or compliance windows (end of fiscal quarter).
- Emergency hotfixes bypass freeze periods but require incident commander approval and post-deployment review.
- Automate freeze enforcement in the pipeline (reject deployments outside approved windows unless override flag is set).
