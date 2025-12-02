#!/bin/bash

###############################################################################
# Vision AI - Deployment Testing Script
###############################################################################

set -e

# Configuration
SERVICE_URL="${SERVICE_URL:-http://localhost:8000}"
TEST_IMAGE_DIR="./test-images"

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m'

log_info() {
    echo -e "${GREEN}[TEST]${NC} $1"
}

log_error() {
    echo -e "${RED}[FAIL]${NC} $1"
}

# Test 1: Health check
test_health() {
    log_info "Testing health endpoint..."

    response=$(curl -s -o /dev/null -w "%{http_code}" ${SERVICE_URL}/health)

    if [ "$response" == "200" ]; then
        log_info "✓ Health check passed"
        return 0
    else
        log_error "✗ Health check failed (HTTP $response)"
        return 1
    fi
}

# Test 2: Readiness check
test_ready() {
    log_info "Testing readiness endpoint..."

    response=$(curl -s -o /dev/null -w "%{http_code}" ${SERVICE_URL}/ready)

    if [ "$response" == "200" ]; then
        log_info "✓ Readiness check passed"
        return 0
    else
        log_error "✗ Readiness check failed (HTTP $response)"
        return 1
    fi
}

# Test 3: Metrics endpoint
test_metrics() {
    log_info "Testing metrics endpoint..."

    response=$(curl -s ${SERVICE_URL}/metrics)

    if echo "$response" | grep -q "vision_api_requests_total"; then
        log_info "✓ Metrics endpoint working"
        return 0
    else
        log_error "✗ Metrics endpoint failed"
        return 1
    fi
}

# Test 4: Image analysis
test_analysis() {
    log_info "Testing image analysis endpoint..."

    # Create test image if not exists
    if [ ! -f "${TEST_IMAGE_DIR}/test.jpg" ]; then
        log_error "Test image not found at ${TEST_IMAGE_DIR}/test.jpg"
        return 1
    fi

    response=$(curl -s -X POST \
        -F "file=@${TEST_IMAGE_DIR}/test.jpg" \
        ${SERVICE_URL}/api/image/analyze)

    if echo "$response" | grep -q "tags"; then
        log_info "✓ Image analysis working"
        echo "$response" | jq '.' || echo "$response"
        return 0
    else
        log_error "✗ Image analysis failed"
        echo "$response"
        return 1
    fi
}

# Test 5: Load test
test_load() {
    log_info "Running basic load test (10 requests)..."

    for i in {1..10}; do
        curl -s -X POST \
            -F "file=@${TEST_IMAGE_DIR}/test.jpg" \
            ${SERVICE_URL}/api/image/analyze \
            > /dev/null &
    done

    wait
    log_info "✓ Load test completed"
}

# Main
main() {
    echo "======================================"
    echo "Vision AI Deployment Tests"
    echo "======================================"
    echo ""

    FAILED=0

    test_health || ((FAILED++))
    sleep 1

    test_ready || ((FAILED++))
    sleep 1

    test_metrics || ((FAILED++))
    sleep 1

    if [ -d "$TEST_IMAGE_DIR" ]; then
        test_analysis || ((FAILED++))
        sleep 1

        test_load || ((FAILED++))
    else
        log_error "Test image directory not found, skipping analysis tests"
    fi

    echo ""
    echo "======================================"
    if [ $FAILED -eq 0 ]; then
        log_info "All tests passed!"
        exit 0
    else
        log_error "$FAILED test(s) failed"
        exit 1
    fi
}

main "$@"
