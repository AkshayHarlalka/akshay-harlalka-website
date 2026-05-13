# Vercel Deployment Guide

## Quick Setup

### 1. Connect to Vercel
- Go to [vercel.com](https://vercel.com)
- Click **Add New → Project**
- Import your GitHub repo: `AkshayHarlalka/akshay-website`
- Vercel will auto-detect and prepare deployment

### 2. Add Environment Variables
In Vercel project settings, go to **Settings → Environment Variables** and add:

| Key | Value |
|-----|-------|
| `MAILCHIMP_API_KEY` | _your Mailchimp API key (format: `xxx-usNN`)_ |
| `MAILCHIMP_AUDIENCE_ID` | _your Mailchimp audience ID_ |

These are injected securely at runtime and never exposed in code.

### 3. Deploy
- Push to `main` branch
- Vercel auto-builds and deploys
- Your site goes live at: `https://akshay-website-nine.vercel.app`

## How It Works

- **Static files** (HTML, CSS, JS) are served by Vercel's CDN
- **API requests** (`/api/subscribe`) are routed to your Python server
- **Newsletter emails** are sent directly to Mailchimp

## Local Development

```bash
# Run locally
python3 server.py

# Visit http://localhost:8000
```

## Testing the Newsletter

1. Go to your website
2. Scroll to **"Hardware Thinking — The Newsletter"** section
3. Enter an email and click **Subscribe**
4. Check Mailchimp audience for the new subscriber

## Troubleshooting

**Issue:** API returning 500 error
- **Solution:** Check that environment variables are set in Vercel project settings

**Issue:** Button stuck on "Subscribing..."
- **Solution:** Check browser console (F12) for errors; ensure API key is valid

**Issue:** Email not appearing in Mailchimp
- **Solution:** Verify the `MAILCHIMP_AUDIENCE_ID` is correct

## Security Notes

✅ API credentials stored as Vercel environment variables (never in code)
✅ Email data sent directly to Mailchimp (no local storage)
✅ No sensitive info exposed to browser
✅ CORS headers configured for your domain
