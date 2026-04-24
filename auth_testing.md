# Go Farm Work - Auth-Gated App Testing Playbook

## Step 1: Create Test User & Session
```bash
mongosh --eval "
use('test_database');
var userId = 'test-user-' + Date.now();
var sessionToken = 'test_session_' + Date.now();
db.users.insertOne({
  user_id: userId,
  email: 'test.user.' + Date.now() + '@example.com',
  name: 'Test Farm Owner',
  picture: 'https://via.placeholder.com/150',
  role: 'farm_owner',
  auth_provider: 'google',
  onboarded: true,
  created_at: new Date()
});
db.user_sessions.insertOne({
  user_id: userId,
  session_token: sessionToken,
  expires_at: new Date(Date.now() + 7*24*60*60*1000),
  created_at: new Date()
});
print('Session token: ' + sessionToken);
print('User ID: ' + userId);
"
```

## Step 2: Test Backend API
```bash
# Test auth endpoint
curl -X GET "https://find-farm-work-now.preview.emergentagent.com/api/auth/me" \
  -H "Authorization: Bearer YOUR_SESSION_TOKEN"

# Test email/password signup + login
curl -X POST "https://find-farm-work-now.preview.emergentagent.com/api/auth/signup" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!","full_name":"Test User"}'

curl -X POST "https://find-farm-work-now.preview.emergentagent.com/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test1234!"}'
```

## Step 3: Browser Testing
```javascript
await page.context.add_cookies([{
    "name": "session_token",
    "value": "YOUR_SESSION_TOKEN",
    "domain": "find-farm-work-now.preview.emergentagent.com",
    "path": "/",
    "httpOnly": true,
    "secure": true,
    "sameSite": "None"
}]);
await page.goto("https://find-farm-work-now.preview.emergentagent.com/dashboard");
```

## Checklist
- [ ] User has `user_id` field (UUID)
- [ ] Session `user_id` matches user's `user_id`
- [ ] All queries use `{"_id": 0}` projection
- [ ] `/api/auth/me` returns user data (not 401)
- [ ] Dashboard loads without redirect
- [ ] Role-based routing works (farm_owner vs farm_partner vs admin)
