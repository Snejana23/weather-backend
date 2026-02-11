# Weather App - Backend CI/CD Pipeline

## 📋 Overview

Automated CI/CD pipeline for the Weather App backend, enabling continuous deployment to AWS EKS using GitHub Actions and Helm.

**Key Features:**
- ✅ Automated Docker builds and deployments
- ✅ Multi-environment support (dev/staging/prod)
- ✅ Secure secrets management with AWS Secrets Manager
- ✅ TLS/HTTPS with cert-manager and Let's Encrypt
- ✅ Git SHA image tagging for traceability
- ✅ Zero-downtime rolling updates

---

## 🏗️ Architecture

### Application Stack
- **Backend:** Node.js API (Express)
- **External APIs:** Google Geocoding API, OpenWeather API
- **Container Registry:** AWS ECR
- **Orchestration:** Kubernetes (AWS EKS)
- **Deployment:** Helm charts
- **CI/CD:** GitHub Actions
- **TLS:** cert-manager + Let's Encrypt
- **DNS:** external-dns


![Architecture Diagram](https://user-images.githubusercontent.com/77735480/183253699-705b9c38-8a1b-4231-a46c-ab996e499c5e.png)

---

## 🔧 Prerequisites

### Required Tools
- Node.js v16.18.1
- Docker
- kubectl
- Helm 3.x
- AWS CLI v2 with SSO configured

### Required Access
- AWS Account (redhat-dev: 340924313311)
- GitHub repository access
- EKS cluster access (temporary-eks-cluster-dev)

### Required API Keys
- Google Geocoding API key
- OpenWeather API key

---

## API Keys Setup

### Google Geocoding API
1. Go to https://console.cloud.google.com/
2. Enable "Geocoding API"
3. Create credentials → API Key
4. Test: `curl "https://maps.googleapis.com/maps/api/geocode/json?address=chicago&key=YOUR_KEY"`

### OpenWeather API
1. Sign up at https://openweathermap.org/api
2. Get API key from account dashboard
3. Wait 1-2 hours for activation
4. Test: `curl "https://api.openweathermap.org/data/2.5/weather?q=chicago&appid=YOUR_KEY"`

## 5️⃣ Backend vs Frontend Environment Variables

| App      | Env Vars              | Where Defined             | How Injected                |
|----------|-----------------------|---------------------------|-----------------------------|
| Backend  | `GOOGLE_API_KEY`      | Kubernetes Secret (via SecretProviderClass) | Helm      |
| Backend  | `WEATHER_FORECAST_KEY`| Kubernetes Secret (via SecretProviderClass) | Helm      |
| Frontend | `PLACES_API`          | `frontend/.env`           | React Native                |
| Frontend | `SERVER_URL`          | `frontend/.env`           | React Native                |

---

## 🚀 Quick Start

### Local Development

1. **Clone the repository:**
```bash
git clone https://github.com/312school/weather-25b-redhat.git
cd weather-25b-redhat
git checkout feature/cicd-setup
```

2. **Install dependencies:**
```bash
cd backend
npm install
```

3. **Create environment file:**
```bash
# Create backend/.env
GOOGLE_API_KEY=your_google_geocoding_key
WEATHER_FORECAST_KEY=your_openweather_key
```

> ⚠️ **Never commit `.env` to Git!** It's already in `.gitignore`.

4. **Run locally:**
```bash
npm start
```

5. **Test the API:**
```bash
curl "http://localhost:3000/weather?location=chicago"
```

**Expected response:**
```json
{
  "temp": "-5.76 °C",
  "humidity": "81%",
  "windSpeed": "3.13 km/h",
  "title": "Snow",
  "description": "light snow"
}
```

---

## ☁️ Infrastructure Setup

# Weather App Backend - CI/CD Setup

### AWS Resources (Created Manually)

The following AWS resources must exist before running the CI/CD pipeline:

**IAM Roles:**
- ⚠️ Not validated in pipeline (managed manually)
- The pipeline assumes `GitHubActionsCICDrole` and `weather-backend-irsa-role` exist
- These roles must be created before first pipeline run

**ECR & Secrets Manager:**
- ✅ Auto-validated and created if missing
- Safe to run multiple times (idempotent)


## 1. IAM Role: GitHubActionsCICDrole
- **Purpose**: Allows GitHub Actions to authenticate with AWS via OIDC.
- **ARN**: `arn:aws:iam::<AWS_ACCOUNT_ID>:role/GitHubActionsCICDrole`
- **Attached Policies**:
  - `ECRPushWeatherBackend` → Allows pushing Docker images to ECR
  - `ExternalDNSpolicy` → DNS management (if required)
  - `EKSDescribeAnyClusterDev` → Read-only access to describe EKS clusters
- **Trust Policy**:
  - Trusted entity: GitHub OIDC provider
  - Condition: Repository filter: `repo:YOUR_USERNAME/weather-25b-redhat:*`
  - Environment filter: `dev`, `feature/**`, `main`
- **Notes**: This role is **assumed** in the pipeline; **do not create via CI/CD**.

## 2. IAM Role: IRSA Role (`weather-backend-irsa-role`)
- **Purpose**: Backend pods access Secrets Manager securely.
- **Namespace**: `weather-app`
- **ServiceAccount**: `weather-backend-sa` (created by Helm)
- **Attached Policies**:
  - `WeatherBackendSecretsManagerPolicy` → Read-only access to `weather-backend-secrets`
- **Trust Policy**: IRSA (IAM role for service account)
- **Notes**: Helm will create the ServiceAccount and bind it to this role.

## 3. ECR Repository
- **Name**: `weather-backend`
- **Region**: `us-east-1`
- **Settings**:
  - `imageTagMutability: IMMUTABLE`
  - `scanOnPush: true`
- **Pipeline Behavior**: CI/CD will check if the repo exists; if not, it will create it automatically.

## 4. Secrets Manager
- **Name**: `weather-backend-secrets`
- **Keys**:
  - `GOOGLE_API_KEY`
  - `WEATHER_FORECAST_KEY`
- **Pipeline Behavior**: CI/CD will check if the secret exists; if not, it will create it from GitHub secrets.

## 5. Kubernetes
- **Namespace**: `weather-app`
- **Helm Chart**: `./helm/backend`
- **ServiceAccount**: `weather-backend-sa` (binds to IRSA role)
- **Ingress**: Configured for dev environment domain: `weather-TEAM-dev.TEAM_DOMAIN`


> 📘 **Note:** IAM roles follow best practices and are managed outside the CI/CD pipeline (manually or via Terraform).

---

## 🔐 Secrets Configuration

### GitHub Secrets (Required)

Add these secrets in GitHub repository settings:

**Location:** Settings →  Environments → `dev` → Secrets

| Secret Name            | Description              | Used By                                                |
|------------------------|--------------------------|--------------------------------------------------------|
| `GOOGLE_API_KEY`       | Google Geocoding API key | Pipeline (creates AWS Secrets Manager if dosn't exist) |
| `WEATHER_FORECAST_KEY` | OpenWeather API key      | Pipeline (creates AWS Secrets Manager, if osn't exist) |

### GitHub Variables (Required)

Add these variables in GitHub environment settings:

**Location:** Settings → Environments → `dev` → Variables

| Variable Name | Value                                                  | Description                          |
|---------------|--------------------------------------------------------|--------------------------------------|
| `IAM_ROLE`    | `arn:aws:iam::340924313311:role/GitHubActionsCICDrole` | IAM role for pipeline                |
| `STAGE`       | `dev`                                                  | Environment stage (dev/staging/prod) |


---

## 🔄 Migration to Terraform Cluster

When migrating to the new Terraform-based EKS cluster:

### Resources That Stay the Same
- ✅ ECR repository (same AWS account)
- ✅ AWS Secrets Manager (same AWS account)
- ✅ GitHub Actions IAM role (same AWS account)
- ✅ Application code and Helm charts

### Resources That Need Updates
1. **IRSA Role:** Update trust policy with new cluster OIDC provider
2. **GitHub Actions Workflow:** Update cluster name in workflow
3. **aws-auth ConfigMap:** Add GitHubActionsCICDrole to new cluster
4. **Helm values:** Update IRSA role ARN (if changed)

### Migration Steps
1. Coordinate with cluster admin
2. Update cluster name in `.github/workflows/weather-backend-cicd.yaml`
3. Update IRSA role trust policy (if needed)
4. Redeploy application to new cluster
5. Verify all services are working

---

## 📦 Deployment

### Automated Deployment (GitHub Actions)

**Trigger:** Push to `feature/**` or `main` branches

```bash
git add .
git commit -m "Your changes"
git push origin feature/cicd-setup
```

**Pipeline automatically:**
1. ✅ Creates ECR repository (if missing)
2. ✅ Creates Secrets Manager secret (if missing)
3. ✅ Builds Docker image (tagged with git SHA)
4. ✅ Pushes image to ECR
5. ✅ Deploys to Kubernetes with Helm
6. ✅ Verifies rollout status

**Deployment time:** ~5 minutes



### Manual Deployment

**Build and push image:**
```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 --profile weather | \
  docker login --username AWS --password-stdin \
  340924313311.dkr.ecr.us-east-1.amazonaws.com

# Build and push
docker build -t 340924313311.dkr.ecr.us-east-1.amazonaws.com/weather-backend:manual ./backend
docker push 340924313311.dkr.ecr.us-east-1.amazonaws.com/weather-backend:manual
```

**Deploy with Helm:**
```bash
helm upgrade --install weather-backend ./helm/backend/ \
  --values ./helm/backend/dev-values.yaml \
  --set image.tag=manual \
  --namespace weather-app \
  --create-namespace
```

---

## ✅ Verification

### Check Deployment Status

```bash
# Check pods
kubectl get pods -n weather-app

# Check service
kubectl get svc -n weather-app

# Check ingress
kubectl get ingress -n weather-app

# Check certificate
kubectl get certificate -n weather-app

# Check secrets
kubectl get secret weather-backend-secrets -n weather-app
```

### Test API Endpoint

```bash
# Test via HTTPS
curl "https://weather-redhat-dev.312redhat.com/weather?location=chicago"
```

**Expected:** JSON response with weather data

---

## 🐛 Issues & Solutions

### Issue 1: Backend Syntax Errors
**Problem:** Template literal syntax errors in `utils.js`  
**Solution:** Fixed backtick placement in `google.get()` and `axios.get()` calls

### Issue 2: OpenWeather API 401 Error
**Problem:** New API keys return 401 Unauthorized  
**Solution:** Wait 1-2 hours after key creation for activation

### Issue 3: EKS Cluster Access Denied
**Problem:** `Error: Kubernetes cluster unreachable`  
**Solution:** Added GitHubActionsCICDrole to cluster's aws-auth ConfigMap

### Issue 4: Pods Stuck in ContainerCreating
**Problem:** Secrets not mounting (FailedMount error)  
**Solution:** Installed AWS Secrets Store CSI Driver (ASCP)

### Issue 5: No HTTPS Access
**Problem:** Site accessible via HTTP but not HTTPS  
**Solution:** Installed cert-manager and created ClusterIssuer

### Issue 6: DNS Not Resolving
**Problem:** Domain returns "Server not found"  
**Solution:** Installed external-dns to automatically create DNS records


## Other Issues
- Endpoint initially showed “Not Secure” – resolved by configuring TLS in Ingress with cert-manager.  
- DNS resolution for ELB vs local testing caused confusion.  
- Cert-manager ClusterIssuer setup and Helm integration required careful testing.  
- Ensuring multiple teammates can use the same ClusterIssuer safely.
---

## 📚 Project Structure

```
weather-25b-redhat/
├── .github/
│   └── workflows/
│       └── weather-backend-cicd.yaml    # CI/CD pipeline
├── backend/
├── frontend/
├── helm/
│   └── backend/
│       ├── Chart.yaml            # Helm metadata
│       ├── dev-values.yaml       # Dev configuration
│       ├── staging-values.yaml   # Staging configuration
│       ├── prod-values.yaml      # Production configuration
│       └── templates/
│           ├── deployment.yaml   # Kubernetes deployment
│           ├── service.yaml      # Kubernetes service
│           ├── ingress.yaml      # NGINX ingress + TLS
│           ├── secretproviderclass.yaml  # AWS Secrets integration
│           └── weather-backend-sa.yaml   # IRSA ServiceAccount
├── k8s/
│   ├── cluster-issuer.yaml       # cert-manager configuration
│   └── README.md
├── MYREADME.md              # Infrastructure documentation
└── README.md                      # description about the app
```

---

AWS Secrets Manager (via IRSA)
   ├─ GOOGLE_API_KEY  (for backend)
   ├─ WEATHER_FORECAST_KEY  (for backend)
        ↓
SecretProviderClass CRD (mounted via CSI driver)
        ↓
Kubernetes Secret (auto-created)
   ├─ weather-backend-secrets
   │    ├─ GOOGLE_API_KEY
   │    └─ WEATHER_FORECAST_KEY
   └─ frontend-secrets
        └─ PLACES_API
        ↓
Kubernetes Deployment → Pod environment variables
   Backend Pod:
      - GOOGLE_API_KEY  → from weather-backend-secrets
      - WEATHER_FORECAST_KEY → from weather-backend-secrets
   Frontend Pod:
      - SERVER_URL → points to backend service URL
      - PLACES_API → from frontend-secrets

---


## 🎓 Key Learnings

### Technical Skills
- Kubernetes deployments with Helm
- GitHub Actions CI/CD pipelines
- OIDC authentication (no access keys!)
- AWS Secrets Manager integration
- cert-manager for TLS automation
- IRSA for secure pod access

### Best Practices
- Never hardcode secrets in code or Git
- Use OIDC instead of long-lived credentials
- Implement TLS/HTTPS everywhere
- Tag images with git SHA for traceability
- Use read-only validation for critical resources
- Document infrastructure dependencies


---

**Last Updated:** February 2026  
**Status:** ✅ Production Ready  
**Deployed:** 
**home page** https://weather-redhat-dev.312redhat.com 
**location atlanta** http://localhost:3000/weather?location=atlanta

