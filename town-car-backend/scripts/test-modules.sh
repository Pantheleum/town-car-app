#!/bin/bash

###############################################################################
# Notifications and User Management Module Testing Script
#
# Usage: ./scripts/test-modules.sh [JWT_TOKEN] [ADMIN_TOKEN]
#
# If tokens not provided, will use test tokens (update in script)
###############################################################################

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
BASE_URL="http://localhost:3000/api"
USER_TOKEN="${1:-YOUR_USER_JWT_TOKEN_HERE}"
ADMIN_TOKEN="${2:-YOUR_ADMIN_JWT_TOKEN_HERE}"

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}Testing Notifications & User Management${NC}"
echo -e "${BLUE}========================================${NC}\n"

# Function to make API call and show result
test_endpoint() {
    local method=$1
    local endpoint=$2
    local token=$3
    local data=$4
    local description=$5

    echo -e "${YELLOW}Testing:${NC} $description"
    echo -e "${BLUE}$method${NC} $endpoint"

    if [ -z "$data" ]; then
        response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X $method \
            -H "Authorization: Bearer $token" \
            -H "Content-Type: application/json" \
            "$BASE_URL$endpoint")
    else
        response=$(curl -s -w "\nHTTP_STATUS:%{http_code}" -X $method \
            -H "Authorization: Bearer $token" \
            -H "Content-Type: application/json" \
            -d "$data" \
            "$BASE_URL$endpoint")
    fi

    http_status=$(echo "$response" | grep "HTTP_STATUS:" | cut -d: -f2)
    body=$(echo "$response" | grep -v "HTTP_STATUS:")

    if [ $http_status -ge 200 ] && [ $http_status -lt 300 ]; then
        echo -e "${GREEN}✓ SUCCESS${NC} (Status: $http_status)"
    else
        echo -e "${RED}✗ FAILED${NC} (Status: $http_status)"
    fi

    echo -e "Response: $(echo $body | jq -C '.' 2>/dev/null || echo $body)"
    echo ""
}

###############################################################################
# NOTIFICATION MODULE TESTS
###############################################################################

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}NOTIFICATION MODULE TESTS${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Test 1: Get my notifications
test_endpoint "GET" "/notifications/my-notifications?page=1&limit=5" \
    "$USER_TOKEN" "" \
    "Get user notifications"

# Test 2: Get unread count
test_endpoint "GET" "/notifications/unread-count" \
    "$USER_TOKEN" "" \
    "Get unread notification count"

# Test 3: Mark all as read
test_endpoint "PUT" "/notifications/mark-all-read" \
    "$USER_TOKEN" "" \
    "Mark all notifications as read"

# Test 4: Get all notifications (Admin)
test_endpoint "GET" "/notifications?page=1&limit=10" \
    "$ADMIN_TOKEN" "" \
    "Get all notifications (Admin)"

# Test 5: Send notification (Admin)
test_endpoint "POST" "/notifications/send" \
    "$ADMIN_TOKEN" \
    '{
        "userId": "test-user-id",
        "title": "Test Notification",
        "message": "This is a test notification from API",
        "channels": ["PUSH"]
    }' \
    "Send notification to user (Admin)"

###############################################################################
# USER MANAGEMENT MODULE TESTS
###############################################################################

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}USER MANAGEMENT MODULE TESTS${NC}"
echo -e "${GREEN}========================================${NC}\n"

# Test 6: Get user profile
test_endpoint "GET" "/users/profile" \
    "$USER_TOKEN" "" \
    "Get user profile"

# Test 7: Update profile
test_endpoint "PUT" "/users/profile" \
    "$USER_TOKEN" \
    '{
        "firstName": "Test",
        "lastName": "User"
    }' \
    "Update user profile"

# Test 8: Get all users (Admin)
test_endpoint "GET" "/users?page=1&limit=10&role=CUSTOMER" \
    "$ADMIN_TOKEN" "" \
    "Get all users (Admin)"

# Test 9: Get user statistics (Admin)
test_endpoint "GET" "/users/stats" \
    "$ADMIN_TOKEN" "" \
    "Get user statistics (Admin)"

# Test 10: Get user by ID (Admin)
test_endpoint "GET" "/users/test-user-id" \
    "$ADMIN_TOKEN" "" \
    "Get user by ID (Admin)"

###############################################################################
# SUMMARY
###############################################################################

echo -e "${BLUE}========================================${NC}"
echo -e "${BLUE}TEST SUMMARY${NC}"
echo -e "${BLUE}========================================${NC}\n"

echo -e "Test completed!"
echo -e "\nNote: Some tests may fail if:"
echo -e "  - Tokens are not valid"
echo -e "  - Server is not running"
echo -e "  - Database is not seeded"
echo -e "  - IDs don't exist in database"
echo -e "\nFor file upload testing, use:"
echo -e "  ${YELLOW}curl -X POST http://localhost:3000/api/users/profile/image \\${NC}"
echo -e "    ${YELLOW}-H \"Authorization: Bearer \$TOKEN\" \\${NC}"
echo -e "    ${YELLOW}-F \"image=@/path/to/image.jpg\"${NC}"
