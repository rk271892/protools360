# Railway Deployment Guide

This guide will help you deploy the Video Downloader backend to Railway.

## Prerequisites

- A [Railway account](https://railway.app/) (free tier available)
- Git installed on your system

## Step-by-Step Deployment

### 1. Prepare Your Railway Project

1. Go to [Railway.app](https://railway.app/) and sign in
2. Click "New Project"
3. Select "Deploy from GitHub repo"
4. Connect your GitHub account if not already connected
5. Select the `protools360` repository
6. Railway will automatically detect the backend

### 2. Configure the Backend Service

1. After selecting the repo, Railway will create a new project
2. Click on the service that was created
3. Go to the "Settings" tab
4. Under "Root Directory", set it to: `backend`
5. Click "Save"

### 3. Set Environment Variables

In the Railway dashboard, go to the "Variables" tab and add:

```
FLASK_DEBUG=False
ALLOWED_ORIGINS=https://your-frontend-domain.vercel.app,https://protools360.vercel.app
PORT=5000
```

**Important:** Replace `your-frontend-domain.vercel.app` with your actual Vercel domain where the frontend is deployed.

If you're deploying frontend elsewhere, add that domain to ALLOWED_ORIGINS (comma-separated, no spaces).

### 4. Deploy

1. Railway will automatically deploy when you push to your connected branch
2. Once deployed, you'll see a URL like: `https://your-app.railway.app`
3. Click on the deployment to see the logs
4. Check the logs to ensure the backend started successfully

### 5. Test the Deployment

Test the health endpoint:
```bash
curl https://your-app.railway.app/health
```

You should see:
```json
{"status": "ok", "message": "Video Downloader Backend is running"}
```

### 6. Configure Frontend

Update your frontend environment variables:

1. In your Vercel project settings, go to "Environment Variables"
2. Add a new variable:
   - Name: `VITE_BACKEND_URL`
   - Value: `https://your-app.railway.app` (your Railway URL)
3. Redeploy your frontend for changes to take effect

Alternatively, create a `.env` file in your frontend project root:
```
VITE_BACKEND_URL=https://your-app.railway.app
```

## Troubleshooting

### Backend won't start
- Check the logs in Railway dashboard
- Ensure `requirements.txt` has all dependencies
- Verify Python version is compatible (3.8+)

### CORS errors in frontend
- Make sure `ALLOWED_ORIGINS` includes your frontend domain
- Ensure the domain is HTTPS in production
- Check browser console for the exact error

### Downloads failing
- Railway has a 100MB memory limit on free tier
- Large video downloads might fail - consider upgrading to a paid plan
- Check Railway logs for timeout errors

### Port binding errors
- Railway automatically sets the PORT environment variable
- Don't hardcode port 5000 in production

## Cost Considerations

### Railway Free Tier
- $5 of usage per month
- Enough for testing and light usage
- No credit card required

### Paid Plans
- Hobby: $5/month minimum
- Better for production workloads
- Higher memory and CPU limits

## Automatic Deployments

Railway automatically deploys when you push to your connected branch:

1. Make changes to backend code
2. Commit and push to GitHub
3. Railway will automatically detect and deploy
4. Check deployment status in Railway dashboard

## Custom Domain (Optional)

1. Go to your Railway service settings
2. Click on "Domains"
3. Add your custom domain
4. Update DNS records as instructed
5. Update `ALLOWED_ORIGINS` and frontend `VITE_BACKEND_URL` to use the custom domain

## Environment Variables Reference

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PORT` | No | 5000 | Port to run the server (Railway sets this) |
| `FLASK_DEBUG` | No | True | Enable/disable debug mode (set to False in production) |
| `ALLOWED_ORIGINS` | Yes | localhost | Comma-separated list of allowed frontend origins |

## Security Best Practices

1. **Always set FLASK_DEBUG=False in production**
2. **Restrict ALLOWED_ORIGINS to only your frontend domains**
3. **Use HTTPS for both frontend and backend**
4. **Keep dependencies updated** - run `pip install --upgrade yt-dlp` periodically
5. **Monitor logs** for suspicious activity

## Next Steps

After successful deployment:
1. Test the video download functionality end-to-end
2. Monitor Railway usage/costs
3. Set up monitoring/alerts if needed
4. Consider adding rate limiting for production use

## Support

For Railway-specific issues, check:
- [Railway Documentation](https://docs.railway.app/)
- [Railway Discord](https://discord.gg/railway)

For backend code issues, check the backend README.md
