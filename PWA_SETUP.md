# PWA Setup for Android TV

## Icon Requirements

The PWA uses **kg.webp** as the icon file, which is already configured.

The icon file should be:
- Square format (same width and height)
- Recommended sizes: 192x192px minimum, 512x512px for best quality
- WebP format for optimal compression
- Placed in the `public/` directory

The current setup uses `/kg.webp` for all PWA icon purposes.

## Installation on Android TV

1. **Build the app:**
   ```bash
   npm run build
   ```

2. **Serve the built files** (using a web server that supports HTTPS):
   ```bash
   npm run preview
   # Or use any HTTPS server
   ```

3. **On Android TV Chrome:**
   - Open Chrome browser
   - Navigate to your app URL (must be HTTPS)
   - Chrome will show an "Add to Home screen" prompt
   - Or go to Chrome menu → "Add to Home screen"
   - The app will be installed as a standalone PWA

## Features Enabled

✅ **Offline Support** - Service worker caches assets
✅ **Fullscreen Mode** - Auto-enters fullscreen on TV player
✅ **Wake Lock** - Prevents screen sleep during playback
✅ **Landscape Lock** - Optimized for TV landscape orientation
✅ **TV Navigation** - Large touch targets, focus indicators
✅ **Auto-updates** - Service worker auto-updates when new version is available

## Testing PWA

1. Open Chrome DevTools
2. Go to Application tab
3. Check:
   - Service Worker status
   - Manifest file
   - Cache storage
   - Offline mode

## Production Deployment

For production, ensure:
- HTTPS is enabled (required for PWA)
- Icons are properly sized and optimized
- Service worker is working correctly
- Manifest.json is accessible
