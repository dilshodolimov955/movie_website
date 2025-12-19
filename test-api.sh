#!/bin/bash

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

API_URL="http://localhost:3000/api"

echo -e "${BLUE}🚀 Kinolar Sayti API Testing${NC}\n"

# Test 1: Register user
echo -e "${BLUE}📝 Test 1: Register User${NC}"
REGISTER_RESPONSE=$(curl -s -X POST "$API_URL/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "testuser@example.com",
    "password": "test123456"
  }')
echo $REGISTER_RESPONSE | jq .
USER_ID=$(echo $REGISTER_RESPONSE | jq -r '.data.user_id // empty')
echo ""

# Test 2: Login
echo -e "${BLUE}🔓 Test 2: Login${NC}"
LOGIN_RESPONSE=$(curl -s -X POST "$API_URL/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "user123456"
  }')
echo $LOGIN_RESPONSE | jq .
TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')
echo ""

# Test 3: Get profile
echo -e "${BLUE}👤 Test 3: Get Profile${NC}"
curl -s -X GET "$API_URL/profile" \
  -H "Authorization: Bearer $TOKEN" | jq .
echo ""

# Test 4: Get all movies
echo -e "${BLUE}🎬 Test 4: Get All Movies${NC}"
curl -s -X GET "$API_URL/movies?page=1&limit=10" | jq .
echo ""

# Test 5: Get movie by slug
echo -e "${BLUE}🎬 Test 5: Get Movie by Slug${NC}"
curl -s -X GET "$API_URL/movies/qasoskorlar-abadiyat-jangi" \
  -H "Authorization: Bearer $TOKEN" | jq .
echo ""

# Test 6: Get subscription plans
echo -e "${BLUE}💳 Test 6: Get Subscription Plans${NC}"
curl -s -X GET "$API_URL/subscription/plans" | jq .
PLAN_ID=$(curl -s -X GET "$API_URL/subscription/plans" | jq -r '.data[0].id')
echo ""

# Test 7: Add to favorites
echo -e "${BLUE}❤️  Test 7: Add to Favorites${NC}"
MOVIE_ID=$(curl -s -X GET "$API_URL/movies?limit=1" | jq -r '.data.movies[0].id')
curl -s -X POST "$API_URL/favorites" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"movie_id\": \"$MOVIE_ID\"}" | jq .
echo ""

# Test 8: Get favorites
echo -e "${BLUE}❤️  Test 8: Get Favorites${NC}"
curl -s -X GET "$API_URL/favorites" \
  -H "Authorization: Bearer $TOKEN" | jq .
echo ""

# Test 9: Create review
echo -e "${BLUE}⭐ Test 9: Create Review${NC}"
curl -s -X POST "$API_URL/movies/$MOVIE_ID/reviews" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "rating": 5,
    "comment": "Juda ajoyib film!"
  }' | jq .
echo ""

# Test 10: Get reviews
echo -e "${BLUE}⭐ Test 10: Get Reviews${NC}"
curl -s -X GET "$API_URL/movies/$MOVIE_ID/reviews" | jq .
echo ""

# Test 11: Get subscription plans
echo -e "${BLUE}💳 Test 11: Purchase Subscription${NC}"
curl -s -X POST "$API_URL/subscription/purchase" \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{
    \"plan_id\": \"$PLAN_ID\",
    \"payment_method\": \"card\",
    \"auto_renew\": true,
    \"payment_details\": {
      \"card_number\": \"4242XXXXXXXX4242\",
      \"expiry\": \"04/26\",
      \"card_holder\": \"TEST USER\"
    }
  }" | jq .
echo ""

# Test 12: Get admin movies
echo -e "${BLUE}🔐 Test 12: Get Admin Movies${NC}"
curl -s -X GET "$API_URL/admin/movies?page=1&limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq .
echo ""

echo -e "${GREEN}✅ Testing Complete!${NC}"
