# Regulatory Frameworks

Overview of major compliance frameworks, their requirements, and practical implementation guidance for cloud-native applications. The frameworks are provider-independent; the examples name equivalent services on several platforms, so map each control to the target platform the project recorded.

## PCI-DSS (Payment Card Industry Data Security Standard)

**Applies to**: Any system that stores, processes, or transmits cardholder data.

**Key Requirements** (organized by the 12 requirements):
1. **Network security**: Use network segmentation (security groups, network security groups, firewall rules, network policies) to segment the cardholder data environment (CDE). No public internet access to CDE resources.
2. **Default credentials**: Change all vendor-supplied defaults. Automate with hardened machine images and container images.
3. **Protect stored data**: Encrypt cardholder data at rest with a managed key service or HSM (AES-256). Implement data retention and disposal policies.
4. **Encrypt transmission**: TLS 1.2+ for all data in transit. Enforce HTTPS at the load balancer or API gateway.
5. **Anti-malware**: Use a vulnerability scanner and a threat-detection service (for example Amazon Inspector and GuardDuty, Microsoft Defender for Cloud, Google Security Command Center, or Wiz and Falco).
6. **Secure systems**: Automated patch management (for example AWS Systems Manager Patch Manager, Azure Update Manager, Google VM Manager, or immutable image rebuilds). IaC security scanning in CI.
7. **Access control**: Least-privilege identity and access policies. No shared credentials. Role-based access.
8. **Authentication**: MFA for all administrative access. A managed identity provider or SSO for user management (for example Amazon Cognito or IAM Identity Center, Microsoft Entra ID, Google Identity Platform, Okta, Keycloak).
9. **Physical security**: Inherited from the cloud or hosting provider for its infrastructure. Document the provider's shared responsibility model and keep its attestation (AOC) on file.
10. **Logging and monitoring**: Control-plane audit logs for API activity (for example AWS CloudTrail, Azure Activity Log, Google Cloud Audit Logs). Centralized application logs. Retain for 1 year minimum.
11. **Testing**: Quarterly vulnerability scans. Annual penetration testing. IaC scanning in CI.
12. **Security policy**: Document and maintain an information security policy. Review annually.

**Scope reduction**: Use tokenization (via a PCI-compliant payment processor like Stripe) to minimize the CDE footprint. If you never touch raw card numbers, most PCI requirements do not apply.

## HIPAA (Health Insurance Portability and Accountability Act)

**Applies to**: Organizations handling Protected Health Information (PHI) in the US healthcare context.

**Key Requirements**:
- **BAA (Business Associate Agreement)**: Required with the cloud provider and every other business associate before storing PHI. Major providers (AWS, Microsoft Azure, Google Cloud) offer BAAs covering a defined list of services.
- **BAA-covered services only**: Not every service of a provider is covered. Verify each service against the provider's current HIPAA eligibility list.
- **Encryption**: PHI must be encrypted at rest (managed keys) and in transit (TLS). This satisfies the Safe Harbor provision.
- **Access controls**: Role-based access to PHI. Audit all access with control-plane and data-access audit logs.
- **Audit trail**: Log all access to, creation of, and modification of PHI. Retain logs for 6 years.
- **Minimum necessary**: Only access and expose the minimum PHI required for the specific purpose.
- **Breach notification**: Notify affected individuals within 60 days of discovering a breach. Report to HHS.

**Architecture considerations**: Isolate PHI in dedicated accounts, subscriptions, or projects and private networks. Use private service endpoints (for example AWS PrivateLink, Azure Private Link, Google Private Service Connect) to avoid PHI traversing the public internet. Tag all resources containing PHI for governance.

## SOC 2 (Service Organization Control 2)

**Applies to**: Service providers that store or process customer data. Increasingly expected by enterprise customers.

**Type I vs Type II**:
- **Type I**: Point-in-time assessment. "Controls are properly designed as of a specific date." Faster to achieve.
- **Type II**: Assessment over a period (usually 6-12 months). "Controls operated effectively during the review period." More rigorous and more valued.

**Trust Service Criteria**:
1. **Security** (required): Protection against unauthorized access. Covers firewalls, access controls, encryption, monitoring.
2. **Availability**: System is operational and accessible per SLA commitments.
3. **Processing Integrity**: System processing is complete, valid, accurate, and timely.
4. **Confidentiality**: Information designated as confidential is protected.
5. **Privacy**: Personal information is collected, used, retained, and disposed of per the privacy notice.

**Practical implementation**: Use the platform's configuration-compliance service to continuously evaluate controls (for example AWS Config, Azure Policy, Google Cloud Security Command Center posture). Automate evidence collection with packaged control sets or a compliance-automation tool (for example Vanta, Drata). Centralize findings in one security posture dashboard.

## GDPR (General Data Protection Regulation)

**Applies to**: Any organization processing personal data of EU/EEA residents, regardless of where the organization is located.

**Core Principles**:
- **Lawfulness**: Process data only with a legal basis (consent, contract, legitimate interest, legal obligation).
- **Purpose limitation**: Collect data only for specified, explicit purposes.
- **Data minimization**: Process only the data necessary for the stated purpose.
- **Accuracy**: Keep personal data accurate and up to date.
- **Storage limitation**: Retain data only as long as necessary. Define and enforce retention policies.
- **Integrity and confidentiality**: Protect data with appropriate security measures.

**Data Subject Rights**:
- Right of access (provide a copy of their data)
- Right to rectification (correct inaccurate data)
- Right to erasure ("right to be forgotten")
- Right to data portability (export in machine-readable format)
- Right to object to processing

**Technical implementation**: Build data subject access request (DSAR) automation. Implement soft-delete with configurable retention. Use database TTL features and object-storage lifecycle policies for automatic data expiry. Tag PII data stores for governance.

## Data Residency and Sovereignty

- **Data residency**: Data must be stored within a specific geographic region. Choose provider regions accordingly (for example an EU region for EU data, an Australian region for Australian data).
- **Data sovereignty**: Data is subject to the laws of the country where it is stored.
- Use organization-level guardrails to restrict resource creation to approved regions (for example AWS Organizations SCPs, Azure Policy allowed locations, Google Cloud resource-location organization policy).
- Configure storage and database locations and access policies to enforce residency.
- Cross-region replication must respect residency requirements; do not replicate to unapproved regions.
- Document data flows across regions for compliance audits.

## Privacy Impact Assessment (PIA)

Conduct a PIA when introducing a new system or significantly changing data processing:

1. **Describe the processing**: What data, from whom, for what purpose, how long retained.
2. **Assess necessity**: Is the processing proportionate to the goal? Could the same outcome be achieved with less data?
3. **Identify risks**: Unauthorized access, accidental disclosure, data loss, function creep.
4. **Define mitigations**: Encryption, access controls, anonymization, pseudonymization, retention limits.
5. **Document and review**: Record the assessment. Review when processing changes or annually.

## Compliance-as-Code Patterns

Automate compliance verification rather than relying on manual audits:

- **Runtime configuration rules**: Continuously evaluate resource configurations against compliance requirements such as encrypted volumes, restricted SSH, and MFA for privileged users (for example AWS Config, Azure Policy, Google Cloud organization policies, Kubernetes admission policies with OPA Gatekeeper or Kyverno).
- **Packaged control sets**: Pre-built rule sets mapped to PCI-DSS, HIPAA, SOC2, NIST 800-53, or CIS (provider conformance packs and regulatory-compliance initiatives). Deploy them through the team's IaC.
- **Posture aggregation**: Aggregate findings from configuration rules, threat detection, vulnerability scanners, and third-party tools in one place, scored against compliance frameworks.
- **Pre-deployment policy checks**: Enforce compliance rules in CI before anything is provisioned (for example Checkov, OPA/Conftest, tfsec/Trivy, cdk-nag for CDK).
- **Custom rules**: Write policy-as-code rules for organization-specific requirements.

## Audit Trail Requirements

Across all frameworks, a robust audit trail is a common requirement:

- **Control-plane audit logs**: Enable in all regions and all accounts, subscriptions, or projects. Send to a centralized, immutable store (object storage with write-once retention locks).
- **Application-level audit logs**: Log who did what, when, to which resource. Include the authentication context (user ID, role, IP).
- **Integrity protection**: Use the audit service's log integrity validation or digest files, and write-once (WORM) retention for immutability.
- **Retention**: PCI-DSS: 1 year. HIPAA: 6 years. SOC2: per policy (typically 1-3 years). GDPR: as long as necessary for the purpose.
- **Access to logs**: Restrict log access to security and compliance roles. Log access to logs (meta-auditing) for sensitive environments.
