# WellnessPal - Troubleshooting Guide

## Issue: Can't Sign Up or See Dashboard

If you're having trouble signing up or seeing the dashboard, please try these solutions:

### Solution 1: Clear Browser Cache & Cookies
1. Press `Ctrl+Shift+Delete` (Windows/Linux) or `Cmd+Shift+Delete` (Mac)
2. Select "Cookies and other site data" and "Cached images and files"
3. Click "Clear data"
4. Refresh the page (`F5` or `Ctrl+R`)

### Solution 2: Check Browser Console for Errors
1. Open Developer Tools: `F12` or right-click → "Inspect"
2. Click on the "Console" tab
3. Try to sign up again
4. Look for error messages (in red)
5. Take a screenshot and share any errors you see

Common error messages and fixes:
- **"Network Error"** → Backend is not accessible, check if services are running
- **"CORS error"** → Access the app through the correct URL
- **"Failed to fetch"** → Connection issue, check internet connection

### Solution 3: Try a Different Browser
Sometimes browser extensions or settings can interfere. Try:
- Chrome (Incognito mode)
- Firefox (Private window)
- Edge
- Safari

### Solution 4: Check Services Status
Run these commands to ensure all services are running:

```bash
sudo supervisorctl status
```

Expected output:
```
backend                          RUNNING   pid 721, uptime 0:XX:XX
frontend                         RUNNING   pid 2485, uptime 0:XX:XX
mongodb                          RUNNING   pid XXX, uptime 0:XX:XX
```

If any service is not RUNNING:
```bash
sudo supervisorctl restart all
```

###  Solution 5: Verify Backend Connection
Test if the backend is responding:

```bash
curl http://localhost:8001/api/health
```

Expected response:
```json
{"status":"healthy"}
```

### Solution 6: Create Test Account via Command Line
If signup still doesn't work, create an account directly:

```bash
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "TestUser",
    "email": "test@example.com",
    "password": "password123",
    "selected_pet": "raccoon"
  }'
```

Then try logging in with:
- Email: `test@example.com`
- Password: `password123`

### Solution 7: Check MongoDB Connection
Ensure MongoDB is running and accessible:

```bash
# Check MongoDB status
sudo supervisorctl status mongodb

# Test MongoDB connection
mongosh --eval "db.adminCommand('ping')"
```

### Solution 8: Review Backend Logs
Check for backend errors:

```bash
tail -n 50 /var/log/supervisor/backend.err.log
```

### Solution 9: Review Frontend Logs
Check for frontend errors:

```bash
tail -n 50 /var/log/supervisor/frontend.err.log
```

### Solution 10: Restart All Services
If nothing else works:

```bash
sudo supervisorctl restart all
sleep 10
sudo supervisorctl status
```

Then clear your browser cache and try again.

## Still Having Issues?

### Check These Common Problems:

1. **Using the correct URL**: Make sure you're accessing the app through the correct Emergent platform URL, not just `localhost:3000`

2. **JavaScript Disabled**: Ensure JavaScript is enabled in your browser

3. **Ad Blockers**: Disable ad blockers or browser extensions that might interfere

4. **Firewall/Network**: Check if your firewall or network is blocking the connection

### Debug Information to Collect:

When reporting issues, please provide:
1. Browser and version (e.g., Chrome 120)
2. Screenshot of browser console errors
3. Output of `sudo supervisorctl status`
4. Last 20 lines of backend logs: `tail -n 20 /var/log/supervisor/backend.err.log`
5. Last 20 lines of frontend logs: `tail -n 20 /var/log/supervisor/frontend.err.log`

## How Signup Should Work:

1. Click "Get Started" button
2. Modal appears with "Welcome Back!" (login form)
3. Click "Don't have an account? Sign up"
4. Fill in:
   - Username
   - Select a pet (click one of the 6 options)
   - Email address
   - Password
5. Click "Sign Up" button
6. After ~2 seconds, you should see the dashboard with:
   - Greeting: "Hi, [YourUsername]! 👋"
   - Your selected pet displayed
   - Mode switcher (Self-Care Mode / Nutrition Mode)
   - Mood tracking section (if in Self-Care mode)

## Quick Test:

To verify signup is working, you can use our automated test:

```bash
curl -X POST http://localhost:8001/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{
    \"username\": \"QuickTest\",
    \"email\": \"quicktest$(date +%s)@example.com\",
    \"password\": \"test123\",
    \"selected_pet\": \"cat\"
  }"
```

If this returns a token and user object, the backend is working and the issue is likely on the frontend/browser side.

## Contact Support:

If you've tried all solutions and still can't sign up, please provide:
- All debug information listed above
- Steps you've already tried
- Any error messages you see

---

**Note**: The app has been tested and verified working. Most signup issues are related to browser cache, incorrect URLs, or network configurations.
