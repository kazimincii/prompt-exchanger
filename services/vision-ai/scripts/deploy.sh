#!/bin/bash

###############################################################################
# Vision AI Microservice - Deployment Automation Script
###############################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
REGISTRY="${DOCKER_REGISTRY:-your-registry.azurecr.io}"
IMAGE_NAME="vision-ai"
VERSION="${VERSION:-latest}"
NAMESPACE="vision-ai"
CONTEXT="${KUBE_CONTEXT:-production}"

# Functions
log_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

log_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

check_dependencies() {
    log_info "Checking dependencies..."

    command -v docker >/dev/null 2>&1 || {
        log_error "docker is required but not installed. Aborting."
        exit 1
    }

    command -v kubectl >/dev/null 2>&1 || {
        log_error "kubectl is required but not installed. Aborting."
        exit 1
    }

    command -v helm >/dev/null 2>&1 || {
        log_warn "helm not found. Helm deployments will be skipped."
    }

    log_info "All dependencies satisfied"
}

build_image() {
    log_info "Building Docker image..."

    docker build \
        --platform linux/amd64 \
        --build-arg VERSION=${VERSION} \
        -t ${IMAGE_NAME}:${VERSION} \
        -t ${IMAGE_NAME}:latest \
        .

    log_info "Image built successfully: ${IMAGE_NAME}:${VERSION}"
}

tag_and_push() {
    log_info "Tagging and pushing image to registry..."

    docker tag ${IMAGE_NAME}:${VERSION} ${REGISTRY}/${IMAGE_NAME}:${VERSION}
    docker tag ${IMAGE_NAME}:${VERSION} ${REGISTRY}/${IMAGE_NAME}:latest

    docker push ${REGISTRY}/${IMAGE_NAME}:${VERSION}
    docker push ${REGISTRY}/${IMAGE_NAME}:latest

    log_info "Image pushed to ${REGISTRY}/${IMAGE_NAME}:${VERSION}"
}

deploy_k8s() {
    log_info "Deploying to Kubernetes (context: ${CONTEXT})..."

    # Switch context
    kubectl config use-context ${CONTEXT}

    # Create namespace if not exists
    kubectl create namespace ${NAMESPACE} --dry-run=client -o yaml | kubectl apply -f -

    # Apply Kubernetes manifests
    kubectl apply -f k8s/ -n ${NAMESPACE}

    # Update image
    kubectl set image deployment/vision-ai \
        vision-ai=${REGISTRY}/${IMAGE_NAME}:${VERSION} \
        -n ${NAMESPACE}

    # Wait for rollout
    kubectl rollout status deployment/vision-ai -n ${NAMESPACE} --timeout=5m

    log_info "Deployment successful"
}

deploy_docker_compose() {
    log_info "Deploying with Docker Compose..."

    docker-compose down
    docker-compose up -d

    log_info "Docker Compose deployment complete"
}

run_health_check() {
    log_info "Running health check..."

    # Wait for service to be ready
    sleep 10

    # Get service URL
    if [ "$1" == "k8s" ]; then
        SERVICE_URL=$(kubectl get svc vision-ai-service -n ${NAMESPACE} -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
        if [ -z "$SERVICE_URL" ]; then
            SERVICE_URL="localhost"
            kubectl port-forward -n ${NAMESPACE} svc/vision-ai-service 8000:80 &
            sleep 5
        fi
    else
        SERVICE_URL="localhost:8000"
    fi

    # Health check
    if curl -f http://${SERVICE_URL}/health; then
        log_info "Health check passed"
    else
        log_error "Health check failed"
        exit 1
    fi
}

show_logs() {
    log_info "Showing recent logs..."

    kubectl logs -n ${NAMESPACE} \
        -l app=vision-ai \
        --tail=50 \
        --follow=false
}

# Main script
main() {
    echo "======================================"
    echo "Vision AI Deployment Script"
    echo "======================================"
    echo ""

    # Parse arguments
    DEPLOY_TYPE="${1:-docker-compose}"

    case "$DEPLOY_TYPE" in
        docker-compose)
            log_info "Deployment type: Docker Compose"
            check_dependencies
            build_image
            deploy_docker_compose
            run_health_check "docker"
            ;;

        k8s|kubernetes)
            log_info "Deployment type: Kubernetes"
            check_dependencies
            build_image
            tag_and_push
            deploy_k8s
            run_health_check "k8s"
            show_logs
            ;;

        build-only)
            log_info "Build only mode"
            check_dependencies
            build_image
            ;;

        *)
            log_error "Unknown deployment type: $DEPLOY_TYPE"
            echo "Usage: $0 [docker-compose|kubernetes|build-only]"
            exit 1
            ;;
    esac

    echo ""
    log_info "Deployment completed successfully!"
    echo "======================================"
}

# Run main
main "$@"
