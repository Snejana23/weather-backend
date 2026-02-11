# Kubernetes Manifests

This folder contains Kubernetes manifests that are used for cluster-wide resources and configuration, outside of individual applications.  

## ClusterIssuer for TLS

The `cluster-issuer.yaml` file defines a **ClusterIssuer** for cert-manager using Let's Encrypt. This is used to automatically issue TLS certificates for Ingress resources in the cluster.

### Details

- **Name:** `letsencrypt-prod`
- **ACME Server:** https://acme-v02.api.letsencrypt.org/directory
- **Email:** usa.snejana@gmail.com (used for certificate registration)
- **Ingress Class:** `nginx`
- **Secret:** The private key is stored in `letsencrypt-prod-key`

### Usage

1. Make sure `cert-manager` is installed in your cluster.  
2. Apply the ClusterIssuer:

```bash
kubectl apply -f k8s/cluster-issuer.yaml
