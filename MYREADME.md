# Weather App - Backend CI/CD Pipeline

## Project Overview
Automated CI/CD pipeline for the Weather App backend using GitHub Actions, Helm, and AWS EKS.

## Architecture
- **Backend:** Node.js API that fetches weather data
- **APIs Used:** Google Geocoding API, OpenWeather API
- **Deployment:** Kubernetes (EKS) with Helm charts
- **CI/CD:** GitHub Actions
- **Image Registry:** AWS ECR

1. **Backend (Node.js)**  
   - Receives city names from the frontend.  
   - Uses Google Geocoding API to get coordinates.  
   - Fetches weather data from OpenWeather API.  
   - Returns the weather report to the frontend.  
   - Stores requests in Firestore Cloud Database for analytics.

2. **Frontend (React Native, Manual)**  
   - Allows users to enter a city name.  
   - Displays weather information returned by the backend.  
   - Authenticates users with Firebase Auth (optional).

3. **Ingress & TLS**  
   - NGINX Ingress routes external traffic to the backend service.  
   - cert-manager + Let's Encrypt provides TLS certificates.  
   - TLS termination occurs at the Ingress controller.

4. **CI/CD (GitHub Actions)**  
   - Builds Docker image of the backend.  
   - Pushes image to AWS ECR with git SHA tagging.  
   - Deploys backend via Helm to `weather-app` namespace.  

![weather-app-diagram](https://user-images.githubusercontent.com/77735480/183253699-705b9c38-8a1b-4231-a46c-ab996e499c5e.png)

---

## Known Issues & Solutions

### Issue 1: Syntax Errors in utils.js
**Problem:** Template literal syntax errors in API calls
**Solution:** Fixed backtick placement in `google.get()` and `axios.get()` calls

### Issue 2: OpenWeather API Key Activation
**Problem:** New API keys return 401 error
**Solution:** Wait 1-2 hours after creation for activation

## Issues Faced
- Endpoint initially showed “Not Secure” – resolved by configuring TLS in Ingress with cert-manager.  
- DNS resolution for ELB vs local testing caused confusion.  
- Cert-manager ClusterIssuer setup and Helm integration required careful testing.  
- Ensuring multiple teammates can use the same ClusterIssuer safely.

---

## Prerequisites
- AWS Account with EKS cluster
- Node.js ( v16.18.1 suggested)
- kubectl configured for EKS cluster
- AWS CLI with SSO configured
- Helm 3.x  

## Local Development Setup

### 1. Clone the Repository
```bash
git clone https://github.com/312school/weather-25b-redhat.git
cd weather-25b-redhat
git checkout feature/cicd-setup
```

### 2. Install Dependencies
```bash
cd backend
npm install
```

### 3. Configure Environment Variables
```bash
GOOGLE_API_KEY=your_google_geocoding_key
WEATHER_FORECAST_KEY=your_openweather_key
```
### 4. Run Locally
```bash
npm start
```

Test the API:
```bash
curl "http://localhost:3000/weather?location=chicago"
```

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

**Manual:**
```bash
# Build and push
docker build -t 340924313311.dkr.ecr.us-east-1.amazonaws.com/weather-backend:manual ./backend
docker push 340924313311.dkr.ecr.us-east-1.amazonaws.com/weather-backend:manual

# Deploy with Helm
helm upgrade --install weather-backend ./helm/backend/ \
  --values ./helm/backend/dev-values.yaml \
  --set image.tag=manual \
  --namespace weather-app
```

### Testing
```bash
kubectl get pods -n weather-app
curl "https://weather-redhat-dev.312redhat.com/weather?location=chicago"
```

---
