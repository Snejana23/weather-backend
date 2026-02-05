# Weather App - Backend CI/CD Pipeline

## Project Overview
Automated CI/CD pipeline for the Weather App backend using GitHub Actions, Helm, and AWS EKS.

## Architecture
- **Backend:** Node.js API that fetches weather data
- **APIs Used:** Google Geocoding API, OpenWeather API
- **Deployment:** Kubernetes (EKS) with Helm charts
- **CI/CD:** GitHub Actions
- **Image Registry:** AWS ECR

## Prerequisites
- AWS Account with EKS cluster
- Node.js v16.18.1
- kubectl configured for EKS cluster
- AWS CLI with SSO configured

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
Create a `.env` file in the `backend/` directory:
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

## AWS Infrastructure Setup

### ECR Repository (In Progress)
```bash
aws ecr create-repository \
  --repository-name weather-backend \
  --image-scanning-configuration scanOnPush=true \
  --image-tag-mutability IMMUTABLE \
  --region us-east-1 \
  --profile weather
```

## Known Issues & Solutions

### Issue 1: Syntax Errors in utils.js
**Problem:** Template literal syntax errors in API calls
**Solution:** Fixed backtick placement in `google.get()` and `axios.get()` calls

### Issue 2: OpenWeather API Key Activation
**Problem:** New API keys return 401 error
**Solution:** Wait 1-2 hours after creation for activation

## Next Steps
- [ ] Create AWS Secrets Manager secret
- [ ] Build Helm charts
- [ ] Create GitHub Actions workflow
- [ ] Configure TLS certificates
- [ ] Test end-to-end deployment

## Team
- **Your Name** - CI/CD Pipeline Implementation
- **Classmate Name** - EKS Cluster Setup (Terraform)

## Progress Log
- **Day 1:** Local backend testing successful, API keys configured
- **Day 2:** AWS setup in progress



-------------------NOT SURE______________
5️⃣ Backend env vars vs Frontend env vars (clean comparison)
App	Env vars	Where defined	How injected
Backend	GOOGLE_API_KEY	Kubernetes Secret	Helm → Deployment
Backend	WEATHER_FORECAST_KEY	Kubernetes Secret	Helm → Deployment
Backend	DB creds (later)	AWS Secrets Manager	SecretProviderClass
Frontend	PLACES_API	frontend/.env	React Native
Frontend	SERVER_URL	frontend/.env	React Native



AWS Secrets Manager
   ├─ GOOGLE_API_KEY (for backend)
   ├─ WEATHER_FORECAST_KEY (for backend)
   └─ PLACES_API (for frontend)
        ↓
SecretProviderClass (optional, mainly for DB secrets)
        ↓
Kubernetes Secret
   ├─ weather-backend-secrets
   │    ├─ GOOGLE_API_KEY
   │    └─ WEATHER_FORECAST_KEY
   └─ frontend-secrets
        └─ PLACES_API
        ↓
Kubernetes Deployment env:
   Backend Pod:
      - GOOGLE_API_KEY -> from weather-backend-secrets
      - WEATHER_FORECAST_KEY -> from weather-backend-secrets
   Frontend Pod:
      - SERVER_URL -> points to backend service URL
      - PLACES_API -> from frontend-secrets




# test 1
# test 2
# test 3
# test 4
# test 5
# test 6