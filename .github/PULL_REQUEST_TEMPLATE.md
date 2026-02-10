# Description of the change
<!---Please include a summary of the changes, the related issue and any context. --->

# CI/CD Pipeline for Weather App Backend

This PR sets up the automated CI/CD for the Weather App backend using GitHub Actions and Helm. It enables building, pushing, and deploying the backend app to the **dev environment** with readiness for staging and production.

## Highlights
- Builds Docker image and pushes to AWS ECR (tagged with Git SHA).  
- Deploys backend to Kubernetes (`weather-app` namespace) using Helm.  
- Configures Ingress and hostnames for public access.  
- Integrates AWS SecretsManager for database credentials.  
- TLS termination via Ingress with existing certificate.  
- GitHub Actions pipeline ready for feature branches (`dev`) and `main` branch (future production).



## Jira Ticket
https://312school.atlassian.net/browse/[ticket-here]