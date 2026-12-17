# Observability Patterns

Building visibility into system behaviour through metrics, logs, and traces to enable fast diagnosis and proactive detection. The patterns are provider-neutral; map each capability to the observability stack recorded for the project (for example AWS CloudWatch and X-Ray, Azure Monitor and Application Insights, Google Cloud Monitoring, Logging, and Trace, or Prometheus, Grafana, Loki, and Tempo).

## The Three Pillars of Observability

### 1. Metrics
Numeric measurements aggregated over time. Low cardinality, low cost, ideal for alerting and dashboards.
- **Types**: Counters (always increase), Gauges (can go up/down), Histograms (distribution of values).
- **Emission**: Prefer OpenTelemetry metrics or the platform's structured metric format so custom metrics come from the same code path on any backend.
- Emit custom business metrics: orders placed per minute, payment failures per hour, sign-ups per day.

### 2. Logs
Timestamped records of discrete events. High cardinality, high volume.
- Use structured logging (JSON) with consistent fields: `timestamp`, `level`, `requestId`, `service`, `message`.
- Correlate logs across services using a shared `requestId` or `traceId` propagated through headers.
- **Organisation**: One log stream, group, or index per service and environment in the chosen log backend.

### 3. Traces
End-to-end path of a request through multiple services. Shows latency breakdown and dependency relationships.
- **Instrumentation**: Use OpenTelemetry SDKs and auto-instrumentation where available; export to the tracing backend the project chose.
- Instrument custom spans for business logic, database queries, and external HTTP calls.
- Use service maps to visualize service dependencies and identify latency bottlenecks.

## The Four Golden Signals (Google SRE)

Monitor these four signals for every service:

1. **Latency**: Time to serve a request. Measure as percentiles (p50, p95, p99). Track separately for successful and failed requests.
2. **Traffic**: Demand on the system. Requests per second for APIs, messages per second for queues, active connections for WebSocket.
3. **Errors**: Rate of failed requests. Include both explicit errors (5xx) and implicit errors (wrong responses, timeouts, retries).
4. **Saturation**: How full the system is. CPU utilization, memory usage, disk I/O, connection pool usage, serverless concurrent executions vs the concurrency limit.

## Dashboards and Alarms

### Dashboard Design
- One dashboard per service with golden signals at the top.
- Include dependency health: downstream service latency, database connections, queue depth.
- Use the backend's metric math or query language for derived metrics: error rate = errors / (errors + successes) * 100.
- Standardize dashboard layouts across services for consistency (dashboards as code where the tool supports it).

### Alarm Configuration
- Alarm on symptoms, not causes. Alert on "error rate > 1%" not "CPU > 80%".
- Use composite alarms or alert grouping to reduce noise: only alert when multiple conditions are true simultaneously.
- Set appropriate evaluation periods: avoid single-datapoint alarms that fire on transient spikes. Use `3 out of 5 datapoints` for stability.
- Define alarm actions: on-call paging or notification topic, automated remediation, incident or ticket creation.
- Severity tiers: P1 (page on-call), P2 (Slack alert, fix within hours), P3 (ticket, fix within sprint).

## Distributed Tracing

- Enable tracing at every hop the platform supports: API gateway or load balancer, compute (functions, containers, VMs), and message queues.
- Create custom spans for application logic that matters to diagnosis.
- Add indexed, searchable attributes for key dimensions: `customerId`, `orderStatus`, `region`.
- Add non-indexed detail for debugging: request/response bodies (redacted), query parameters.
- Save trace filters for recurring questions, such as all traces for `payment-service` slower than 3 seconds.

## Log Query Patterns

Keep a small library of saved queries, written in the log backend's query language (for example CloudWatch Logs Insights, KQL, Cloud Logging query language, or LogQL):

| Question | Query shape |
|----------|-------------|
| Error rate over time | Filter `level = ERROR`, count per 5-minute bucket |
| Slowest requests | Filter duration above 1 s, sort by duration descending, top 20 |
| Requests by status code | Extract `statusCode`, count grouped by it |
| Cold-start impact (serverless) | Filter start-up records, average and max of init and total duration per 10-minute bucket |

Store the queries with the runbooks so responders do not write them under pressure.

## Anomaly Detection

- Use the backend's anomaly detection (ML baselines or seasonal forecasts) to alert on deviations.
- Enable on latency and error rate metrics that have stable patterns.
- Set the detection band width based on acceptable variance (2 standard deviations is a common starting point).
- Combine anomaly detection with static thresholds: anomaly detection catches gradual drift, static thresholds catch acute failures.

## Log Aggregation and Retention

- Route all logs to one aggregation backend with consistent naming, for example `{environment}/{service}` per log group or index.
- Set retention policies per log group: 30 days for development, 90 days for staging, 1-3 years for production (or per compliance requirements).
- Archive to object storage for long-term retention and cost optimization. Move logs older than 90 days to an archive storage tier.
- Aggregate logs centrally across accounts, subscriptions, or projects in multi-tenant estates.

## Synthetic Monitoring

- Run scripted synthetic checks (canaries) on a schedule (every 1-5 minutes) using the platform's synthetic monitoring or a third-party probe service.
- Test critical user journeys: login, place order, view dashboard.
- Run probes from outside the workload's own infrastructure; detect issues before real users report them.
- Alert on canary failure with P1 severity; it means the user-facing path is broken.
- Use visual monitoring (screenshot comparison) for UI-heavy applications.
