# APK Build Guide

This guide explains how to build an APK for your PDF Company app.

## Prerequisites

1. **Expo CLI** (if not installed):
   ```bash
   npm install -g expo-cli
   ```

2. **EAS CLI** (recommended method):
   ```bash
   npm install -g eas-cli
   ```

3. **Expo Account** (free account works):
   - Sign up at https://expo.dev if you don't have an account

## Method 1: EAS Build (Recommended - Cloud Build)

This is the easiest and recommended method. Expo builds your app in the cloud.

### Step 1: Install EAS CLI
```bash
npm install -g eas-cli
```

### Step 2: Login to Expo
```bash
eas login
```

### Step 3: Configure EAS Build
```bash
eas build:configure
```

This will create an `eas.json` file. You can customize it if needed.

### Step 4: Build APK
```bash
# Build APK (for testing - can be installed directly)
eas build --platform android --profile preview

# Or build AAB (for Google Play Store)
eas build --platform android --profile production
```

The build will be done in the cloud. You'll get a download link when it's complete.

### Build Profiles

The `eas.json` file will have different profiles:
- **preview**: For testing (generates APK)
- **production**: For Play Store (generates AAB)

## Method 2: Local Build (Advanced)

If you want to build locally, you need Android Studio and the Android SDK.

### Step 1: Generate Native Code
```bash
npx expo prebuild --platform android
```

### Step 2: Build with Gradle
```bash
cd android
./gradlew assembleRelease
```

The APK will be at: `android/app/build/outputs/apk/release/app-release.apk`

### Step 3: Sign the APK (Required for Release)

You need to create a keystore and sign the APK. See Android documentation for details.

## Method 3: Development Build (For Testing)

For quick testing during development:

```bash
# Start development server
npx expo start

# Then press 'a' to open on Android device/emulator
# Or scan QR code with Expo Go app
```

## Build Configuration

Your current `app.json` configuration:
- **Package Name**: `com.pdfcompany.app`
- **Version**: `1.0.0`
- **App Name**: `PDF company`

## Troubleshooting

### Build Fails
- Check that all dependencies are installed: `npm install`
- Ensure you have the latest Expo CLI: `npm install -g expo-cli@latest`
- Clear cache: `npx expo start --clear`

### APK Too Large
- Use `eas build` with optimization flags
- Consider enabling ProGuard for release builds

### Missing Permissions
- Check `app.json` has all required permissions
- For Android 13+, some permissions need runtime requests

## Quick Start (EAS Build)

```bash
# 1. Install EAS CLI
npm install -g eas-cli

# 2. Login
eas login

# 3. Configure (first time only)
eas build:configure

# 4. Build APK
eas build --platform android --profile preview
```

The build will take 10-20 minutes. You'll receive a download link via email or in the terminal.

## Notes

- **Preview builds** (APK) can be installed directly on devices
- **Production builds** (AAB) are for Google Play Store submission
- First build may take longer as Expo sets up the build environment
- You can track build progress at https://expo.dev

