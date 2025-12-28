# Icon and Image Update Guide

This guide explains how to update all icons and images for your PDF Company app.

## Required Images

Your app requires the following images in the `assets/` folder:

### 1. **icon.png** (App Icon)
- **Location**: `./assets/icon.png`
- **Dimensions**: 1024x1024 pixels
- **Format**: PNG (with transparency)
- **Usage**: Main app icon for iOS and general use
- **Requirements**:
  - Square image
  - No rounded corners (system will add them)
  - Transparent background recommended
  - Should work well at small sizes

### 2. **adaptive-icon.png** (Android Adaptive Icon)
- **Location**: `./assets/adaptive-icon.png`
- **Dimensions**: 1024x1024 pixels
- **Format**: PNG (with transparency)
- **Usage**: Android adaptive icon (foreground)
- **Requirements**:
  - Square image
  - Important content should be in the center 66% (safe zone)
  - Outer 33% may be cropped on different devices
  - Transparent background
  - No padding needed (system adds it)

### 3. **splash.png** (Splash Screen)
- **Location**: `./assets/splash.png`
- **Dimensions**: 1284x2778 pixels (or 1242x2436 for older devices)
- **Format**: PNG
- **Usage**: App launch screen
- **Requirements**:
  - Should contain your logo/branding
  - Centered content works best
  - Background color is set in `app.json` (currently white: `#ffffff`)

### 4. **favicon.png** (Web Favicon)
- **Location**: `./assets/favicon.png`
- **Dimensions**: 48x48 pixels (or 32x32, 16x16)
- **Format**: PNG or ICO
- **Usage**: Browser tab icon for web version
- **Requirements**:
  - Small, recognizable icon
  - Works well at tiny sizes

## How to Update Icons

### Step 1: Prepare Your Images

1. **Create/Design Your Icons**:
   - Use design tools like Figma, Adobe Illustrator, or Canva
   - Ensure all icons follow your brand guidelines
   - Keep designs simple and recognizable at small sizes

2. **Export at Correct Sizes**:
   - `icon.png`: 1024x1024px
   - `adaptive-icon.png`: 1024x1024px (center content in safe zone)
   - `splash.png`: 1284x2778px (or use a tool to generate multiple sizes)
   - `favicon.png`: 48x48px (or 32x32px)

### Step 2: Replace Files

1. **Backup Current Icons** (optional but recommended):
   ```bash
   cp assets/icon.png assets/icon.png.backup
   cp assets/adaptive-icon.png assets/adaptive-icon.png.backup
   cp assets/splash.png assets/splash.png.backup
   cp assets/favicon.png assets/favicon.png.backup
   ```

2. **Replace Files**:
   - Copy your new images to the `assets/` folder
   - Ensure filenames match exactly (case-sensitive)
   - Keep the same file format (PNG)

### Step 3: Update Configuration (if needed)

If you change filenames or locations, update `app.json`:

```json
{
  "expo": {
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "backgroundColor": "#YOUR_COLOR"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#YOUR_COLOR"
      }
    },
    "web": {
      "favicon": "./assets/favicon.png"
    }
  }
}
```

### Step 4: Test Your Icons

1. **Clear Cache and Rebuild**:
   ```bash
   # Clear Expo cache
   npx expo start --clear
   
   # Or for development builds
   npx expo prebuild --clean
   ```

2. **Test on Different Platforms**:
   - **iOS**: Build and test on device/simulator
   - **Android**: Check adaptive icon on different device shapes
   - **Web**: Check favicon in browser

## Design Tips

### App Icon (icon.png & adaptive-icon.png)
- ✅ Use simple, recognizable shapes
- ✅ Ensure good contrast
- ✅ Test at small sizes (appears as 60x60 on home screen)
- ✅ Avoid text (hard to read at small sizes)
- ✅ Use your brand colors
- ❌ Don't include "badges" or version numbers
- ❌ Don't use photos (too detailed)

### Splash Screen
- ✅ Center your logo
- ✅ Match your app's color scheme
- ✅ Keep it simple (shows for 1-2 seconds)
- ✅ Consider dark mode compatibility
- ❌ Don't include too much text
- ❌ Don't make it too busy

### Favicon
- ✅ Use a simplified version of your logo
- ✅ Ensure it's readable at 16x16 pixels
- ✅ High contrast colors work best
- ❌ Avoid fine details

## Quick Reference: File Sizes

| File | Dimensions | Format | Purpose |
|------|-----------|--------|---------|
| `icon.png` | 1024x1024 | PNG | iOS & general app icon |
| `adaptive-icon.png` | 1024x1024 | PNG | Android adaptive icon |
| `splash.png` | 1284x2778 | PNG | Launch screen |
| `favicon.png` | 48x48 | PNG | Web browser icon |

## Tools for Icon Generation

1. **Online Tools**:
   - [AppIcon.co](https://www.appicon.co/) - Generate all sizes from one image
   - [IconKitchen](https://icon.kitchen/) - Android adaptive icon generator
   - [Favicon.io](https://favicon.io/) - Favicon generator

2. **Design Tools**:
   - Figma (with icon templates)
   - Adobe Illustrator
   - Sketch
   - Canva

3. **Expo Tools**:
   ```bash
   # Generate icons from a single source image
   npx expo install @expo/image-utils
   ```

## After Updating Icons

1. **Restart Development Server**:
   ```bash
   npx expo start --clear
   ```

2. **Rebuild Native Apps** (if using development builds):
   ```bash
   # iOS
   npx expo prebuild --platform ios
   
   # Android
   npx expo prebuild --platform android
   ```

3. **Test on Real Devices**:
   - Icons may look different on actual devices vs simulators
   - Test adaptive icons on different Android device shapes

## Troubleshooting

### Icons Not Updating?
- Clear cache: `npx expo start --clear`
- Delete `.expo` folder
- Rebuild native projects: `npx expo prebuild --clean`

### Icons Look Blurry?
- Ensure you're using the correct dimensions
- Use PNG format (not JPEG)
- Don't scale up small images

### Android Adaptive Icon Issues?
- Ensure important content is in the center 66%
- Test on different device shapes
- Check background color in `app.json`

## Current Configuration

Your current setup in `app.json`:
- **Icon**: `./assets/icon.png`
- **Splash**: `./assets/splash.png` (white background)
- **Android Adaptive Icon**: `./assets/adaptive-icon.png` (white background)
- **Favicon**: `./assets/favicon.png`

All files should be in the `assets/` directory at the root of your project.

