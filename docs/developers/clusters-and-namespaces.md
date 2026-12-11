---
sidebar_position: 1
id: clusters-and-namespaces
---

# Clusters and Namespaces

OpenControlPlane spans multiple Kubernetes clusters, each with its own namespace conventions.

## Cluster Overview

OpenControlPlane uses four types of clusters, each with a distinct role:

| Cluster          | Purpose                                                                                                      | Primary Audience                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- |
| **Onboarding**   | User-facing API surface for managing Projects, Workspaces, and ControlPlanes                                 | End users                                       |
| **Platform**     | Runs all operators (openmcp-operator, service providers, cluster providers) and manages per-tenant resources | Platform operators, service provider developers |
| **ControlPlane** | Per-tenant lightweight Kubernetes cluster                                                                    | End users                                       |
| **Workload**     | Shared multi-tenant cluster for running DomainService controllers (optional)                                 | Service provider developers                     |

## Namespace Model

The following diagram shows how namespaces are organized across all four cluster types:

```mermaid
---
config:
  themeVariables:
    fontSize: 25px
---
graph LR
    subgraph OnboardingCluster["Onboarding"]
        ON1["<b>project-platform-team</b><br/>Workspaces, ServiceAPIs"]
        ON2["<b>project-platform-team--ws-dev</b><br/>ControlPlane resources"]
    end

    subgraph PlatformCluster["Platform"]
        PN1["<b>openmcp-system</b><br/>All provider pods, operator"]
        PN2["<b>mcp--&lt;uuid&gt;</b><br/>AccessRequests, secrets for Tenant A"]
        PN3["<b>mcp--&lt;uuid&gt;</b><br/>AccessRequests, secrets for Tenant B"]
    end

    subgraph MCPCluster["ControlPlane (per tenant)"]
        MN1["<b>service-specific namespace</b><br/>Service provider resources"]
    end

    subgraph WorkloadCluster["Workload (optional)"]
        WN1["<b>service-specific namespace</b><br/>DomainService controllers"]
    end

    OnboardingCluster ~~~ PlatformCluster
    MCPCluster ~~~ WorkloadCluster

    style OnboardingCluster fill:#f0f9ff,stroke:#0284c7
    style PlatformCluster fill:#fef3c7,stroke:#d97706
    style MCPCluster fill:#f0fdf4,stroke:#16a34a
    style WorkloadCluster fill:#fdf2f8,stroke:#db2777
```

### Onboarding Cluster

The Onboarding Cluster is the entry point for end users. Namespaces follow a hierarchical pattern:

| Namespace                                     | Created By             | Contains                                    |
| --------------------------------------------- | ---------------------- | ------------------------------------------- |
| `project-<project-name>`                      | Creating a `Project`   | Workspaces, project-scoped resources        |
| `project-<project-name>--ws-<workspace-name>` | Creating a `Workspace` | `ControlPlane` resources, service resources |


For example, a project named `platform-team` with a workspace `dev` results in:
- `project-platform-team` for the project
- `project-platform-team--ws-dev` for the workspace

[Service Providers](../users/concepts/providers) install CRDs on the Onboarding Cluster so that all tenants can discover available services.

### Platform Cluster

The Platform Cluster runs all operators. Tenant resources are isolated using namespaces:

| Namespace        | Purpose                                                                                                                                                                                                        |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `openmcp-system` | System namespace where all provider pods (service providers, cluster providers, platform services) and the openmcp-operator run                                                                                |
| `mcp--<uuid>`    | One per ControlPlane tenant. Auto-generated using a deterministic SHAKE128 hash of the ControlPlane name and namespace. Contains AccessRequests, ClusterRequests, and kubeconfig secrets scoped to that tenant |

The `mcp--<uuid>` namespaces are created and managed automatically by the platform.

:::info
The `POD_NAMESPACE` environment variable, available to all provider pods, refers to the provider's namespace on the Platform Cluster (typically `openmcp-system`). See the [deployment guide](./serviceprovider/05-deployment.mdx) for all available environment variables.
:::

### ControlPlane cluster

Each tenant gets a dedicated ControlPlane cluster — a lightweight Kubernetes cluster with its own API server and data store. This provides the strongest isolation boundary between tenants.

| Namespace                                                                     | Purpose                                                         |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Service-specific (e.g., `crossplane-system`, `ls-system-<id>`, `flux-system`) | Resources deployed by service providers and platform components |

Each service provider chooses its own namespace on the ControlPlane cluster — there is no single default namespace convention. For example, Crossplane uses the fixed namespace `crossplane-system`, while Landscaper derives an instance-specific namespace like `ls-system-<id>`. When building a new service provider, you decide which namespace to deploy your resources into.

### Workload Cluster

Workload Clusters are shared multi-tenant clusters. Multiple service instances from different tenants can run on the same cluster, so tenant isolation via namespaces is required.

Each service provider must use a unique namespace per tenant service instance. For example, by [hashing the tenant resource's name and namespace into an instance ID](#service-provider-landscaper-controlplane--workload-cluster) and using it as a namespace suffix.

| Namespace                                           | Purpose                                         |
| --------------------------------------------------- | ----------------------------------------------- |
| `<provider>-<instance-id>` (e.g., `ls-system-<id>`) | Service provider workloads, isolated per tenant |

:::info
Newly developed services should prioritize deploying their workloads on Workload Clusters rather than ControlPlane clusters. See the [service provider design](./serviceprovider/01-design.mdx#deployment-model) for details.
:::

## Real-World Examples

The following examples show how two production service providers use namespaces across all cluster types.

### service-provider-crossplane (ControlPlane-only, no Workload Cluster)

| Cluster          | Namespace                                  | What goes there                                                                             |
| ---------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------- |
| **Platform**     | pod namespace (typically `openmcp-system`) | Provider pod; source for image pull secrets                                                 |
| **Platform**     | `mcp--<uuid>` (tenant namespace)           | HelmRelease + OCIRepository for Flux; AccessRequest + kubeconfig secret; chart pull secrets |
| **Onboarding**   | `project-<p>--ws-<w>`                      | `Crossplane` ServiceAPI objects                                                             |
| **ControlPlane** | `crossplane-system` (fixed)                | Crossplane pods, provider pods, image pull secrets (copied from platform)                   |

Image pull secrets are copied from the pod namespace on the Platform Cluster to `crossplane-system` on the ControlPlane cluster.

### service-provider-landscaper (ControlPlane + Workload Cluster)

| Cluster          | Namespace                                  | What goes there                                                                                                             |
| ---------------- | ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- |
| **Platform**     | pod namespace (typically `openmcp-system`) | Provider pod; source for image pull secrets                                                                                 |
| **Platform**     | `mcp--<uuid>` (tenant namespace)           | AccessRequests for ControlPlane and Workload cluster access                                                                 |
| **Onboarding**   | `project-<p>--ws-<w>`                      | `Landscaper` ServiceAPI objects                                                                                             |
| **ControlPlane** | `ls-system-<instance-id>` (derived)        | Namespace + RBAC resources                                                                                                  |
| **Workload**     | `ls-system-<instance-id>` (derived)        | Landscaper controller, webhooks server, manifest-deployer, helm-deployer; config and kubeconfig Secrets; image pull secrets |

The instance ID is a base32-encoded SHA1 hash of the Landscaper resource's namespace and name, producing a unique namespace per instance. Image pull secrets are synced from the pod namespace on the Platform Cluster to the instance namespace on the Workload Cluster.

:::tip For Service Provider Developers
You access ControlPlane and Workload clusters via the [`ClusterContext`](./serviceprovider/02-develop.mdx#createorupdate-operation) provided by the service-provider-runtime. See the [service provider development guide](./serviceprovider/02-develop.mdx#cluster-and-namespace-context) for the full mapping.
:::
