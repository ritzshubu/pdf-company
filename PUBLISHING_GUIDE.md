# Complete Google Play Store Publishing Guide

## 📱 App Information

### Recommended App Name
**"PDF Tools - All-in-One PDF Tools"**
- Alternative: "PDF Company - All-in-One PDF Tools"
- Max 30 characters
- Clear, descriptive, includes keywords

### Short Description (80 characters max)
**"Merge, split, compress, rotate PDFs. Convert images to PDF. 100% offline."**

### Full Description

```
PDF Tools - All-in-One PDF Editor

Transform your PDF documents with powerful, easy-to-use tools - all working completely offline on your device. No internet required, no data collection, your files stay private.

✨ KEY FEATURES:

📄 PDF Management
• Merge multiple PDFs into one document
• Split PDF by page ranges
• Compress PDF to reduce file size
• Rotate pages in any direction
• Organize pages - delete and reorder
• Crop margins from PDF documents

🖼️ Conversion Tools
• Convert JPG/PNG images to PDF
• Convert PDF pages to images
• Support for multiple image formats

🎨 Enhancement Tools
• Add text or image watermarks
• Customize watermark position, opacity, and rotation
• Add page numbers with custom styling
• Choose position, font size, and color

🔒 Security Features
• Password protect PDF documents
• Remove password protection

💡 WHY CHOOSE PDF TOOLS:

✅ 100% Offline - All processing happens on your device
✅ Privacy First - No data collection, no cloud uploads
✅ Fast & Reliable - Process PDFs instantly
✅ Easy to Use - Intuitive interface, no learning curve
✅ Dark Mode - Comfortable viewing in any light
✅ Free - All features available at no cost

📱 PERFECT FOR:
• Students organizing lecture notes
• Professionals managing documents
• Small businesses handling paperwork
• Anyone who works with PDFs regularly

🔐 PRIVACY & SECURITY:
Your PDFs never leave your device. All processing is done locally, ensuring complete privacy and security. We don't collect, store, or transmit any of your data.

Download now and take control of your PDF documents!
```

### Promotional Text (80 characters max)
**"Professional PDF tools. 100% offline. Your privacy protected."**

## 🚀 First-Time Deployment (End-to-End Checklist)

1) Prep the project  
   - Run `npx expo-doctor --check-deps` and install fixes (e.g., `expo-constants`, align async-storage/webview/drawer).  
   - Bump `versionCode`/`version` in `app.json` for every Play upload.

2) Build & test  
   - `eas build -p android --profile production` (AAB).  
   - Download AAB → Internal testing track → install on real devices → verify conversions, permissions, share/save, ZIP download.

3) Store listing & policies  
   - App name: **PDF Tools - All-in-One PDF Tools**.  
   - Upload icon (512x512), feature graphic (1024x500), screenshots.  
   - Privacy policy URL (hosted; same as in-app link).

4) Declarations  
   - Data Safety: No data collected/shared; on-device processing.  
   - Ads: No. Financial features: None. Target audience: 13+. Not a news/AI app.  
   - Photos/Media permission declaration: core use = “Allow users to pick images to convert to PDF and save/export converted images/PDFs locally.”

5) Release flow  
   - Create release in Internal testing → verify → promote to Production with staged rollout.  
   - Add release notes. Resolve any console warnings (permissions/policies).

---

## 🎨 Store Assets Required

### 1. App Icon
- **Size**: 512x512 pixels (PNG, 32-bit)
- **Format**: Square, no transparency
- **Current**: `./assets/icon.png` (verify it's 512x512)

### 2. Feature Graphic
- **Size**: 1024x500 pixels (JPG or PNG)
- **Format**: Landscape banner
- **Content**: App name, key features, visual appeal
- **Note**: Create this if you don't have it

### 3. Screenshots (Required)
- **Phone**: At least 2, up to 8 screenshots
- **Tablet**: Optional but recommended
- **Size**: 
  - Phone: 16:9 or 9:16 aspect ratio
  - Minimum: 320px
  - Maximum: 3840px
- **Recommended Screenshots**:
  1. Home screen with all tools
  2. Merge PDF in action
  3. Split PDF interface
  4. Compress PDF result
  5. JPG to PDF conversion
  6. Watermark tool
  7. Dark mode view
  8. Recent files view

### 4. Promotional Video (Optional)
- **Length**: 30 seconds to 2 minutes
- **Format**: YouTube link
- **Content**: Demo of key features

---

## 📋 Step-by-Step Publishing Process

### Phase 1: Pre-Publishing Setup

#### Step 1: Create Google Play Developer Account
1. Go to [Google Play Console](https://play.google.com/console)
2. Pay one-time $25 registration fee
3. Complete developer profile
4. Accept Developer Distribution Agreement

#### Step 2: Create Privacy Policy
1. **Create Privacy Policy Document** (see `PRIVACY_POLICY.md` template)
2. **Host it online** (options):
   - GitHub Pages (free)
   - Google Sites (free)
   - Your own website
   - Privacy policy generators
3. **Get the URL** - You'll need this in Play Console

#### Step 3: Prepare App Assets
1. Verify app icon is 512x512
2. Create feature graphic (1024x500)
3. Take screenshots on real device or emulator
4. Optimize all images

#### Step 4: Fix Incomplete Features
**Option A: Remove Features**
- Remove Protect PDF and Unlock PDF from `constants/tools.ts`
- Remove corresponding screen files

**Option B: Add Disclaimers**
- Add clear "Coming Soon" or "Limited" badges
- Update descriptions to explain limitations

**Recommended**: Remove them for v1.0, add back in v1.1 when properly implemented.

### Phase 2: Build Production App

#### Step 5: Configure EAS Build
```bash
# Install EAS CLI if not already installed
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure
```

#### Step 6: Update app.json (if needed)
Verify these settings:
```json
{
  "expo": {
    "name": "PDF Tools - All-in-One PDF Tools",
    "slug": "pdf-tools",
    "version": "1.0.0",
    "android": {
      "package": "com.pdfcompany.app",
      "versionCode": 1,
      "permissions": [...]
    }
  }
}
```

#### Step 7: Build Android App Bundle (AAB)
```bash
# Build for production
eas build --platform android --profile production

# This will:
# - Create an AAB file (required by Google Play)
# - Sign it with your keystore
# - Upload to EAS servers
```

**Build Time**: 15-30 minutes

#### Step 8: Download and Test AAB
1. Download the AAB file from EAS dashboard
2. Test using internal testing track first
3. Verify all features work correctly

### Phase 3: Google Play Console Setup

#### Step 9: Create New App
1. Go to Google Play Console
2. Click "Create app"
3. Fill in:
   - **App name**: "PDF Tools - All-in-One PDF Tools"
   - **Default language**: English (United States)
   - **App or game**: App
   - **Free or paid**: Free
   - **Declarations**: Check all applicable boxes

#### Step 10: Complete Store Listing

**Main Store Listing:**
- **App name**: PDF Tools - All-in-One PDF Tools
- **Short description**: Merge, split, compress, rotate PDFs. Convert images to PDF. 100% offline.
- **Full description**: (Use the full description from above)
- **App icon**: Upload 512x512 icon
- **Feature graphic**: Upload 1024x500 banner
- **Screenshots**: Upload at least 2 phone screenshots
- **Promotional text**: Professional PDF tools. 100% offline. Your privacy protected.

**Graphics:**
- Upload all required graphics
- Ensure they meet size requirements

#### Step 11: Set Content Rating
1. Go to "Content rating" section
2. Complete questionnaire:
   - **Category**: Productivity
   - **Does your app access the internet?**: No (all offline)
   - **Does your app collect user data?**: No
   - **Does your app share data?**: No
   - **Does your app allow user-generated content?**: No
   - **Does your app contain ads?**: No
3. Submit for rating (usually instant for this type of app)
4. **Expected Rating**: Everyone (or PEGI 3)

#### Step 12: Set Privacy Policy
1. Go to "App content" → "Privacy Policy"
2. Enter your privacy policy URL
3. If you collect any data, complete Data Safety section (you don't, so this should be minimal)

#### Step 13: Complete App Access
1. Go to "App access"
2. Select: "All functionality is available without restrictions"
3. Explain: "All features work offline. No login or account required."

#### Step 14: Set Target Audience
1. Go to "Target audience"
2. Select: "Everyone" or appropriate age group
3. Complete questionnaire

#### Step 15: Complete Data Safety
1. Go to "Data safety"
2. Answer questions:
   - **Does your app collect or share user data?**: No
   - **Does your app collect personal information?**: No
   - **Does your app collect device or other IDs?**: No
3. This should be very simple since you don't collect data

### Phase 4: Upload and Release

#### Step 16: Upload AAB File
1. Go to "Production" → "Create new release"
2. Upload your AAB file
3. Add release notes:
   ```
   Initial release
   - Merge, split, compress, and rotate PDFs
   - Convert images to PDF
   - Add watermarks and page numbers
   - 100% offline processing
   - Dark mode support
   ```
4. Review release

#### Step 17: Review and Submit
1. Review all sections:
   - ✅ Store listing complete
   - ✅ Content rating complete
   - ✅ Privacy policy added
   - ✅ App access configured
   - ✅ Data safety complete
   - ✅ Production release uploaded
2. Click "Submit for review"

#### Step 18: Wait for Review
- **Typical Review Time**: 1-3 days
- **First-time apps**: May take longer (up to 7 days)
- You'll receive email notifications about status

#### Step 19: Handle Review Feedback (if any)
- Google may request clarifications
- Respond promptly
- Make any requested changes

#### Step 20: App Goes Live! 🎉
- Once approved, your app will be live on Google Play
- Monitor reviews and ratings
- Respond to user feedback

---

## 🔧 Technical Configuration

### app.json Updates Needed

```json
{
  "expo": {
    "name": "PDF Tools - All-in-One PDF Tools",
    "slug": "pdf-tools",
    "version": "1.0.0",
    "android": {
      "package": "com.pdfcompany.app",
      "versionCode": 1,
      "permissions": [
        "READ_EXTERNAL_STORAGE",
        "WRITE_EXTERNAL_STORAGE",
        "READ_MEDIA_IMAGES",
        "android.permission.READ_MEDIA_VISUAL_USER_SELECTED"
      ],
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#17171c"
      }
    }
  }
}
```

### EAS Build Configuration

Your `eas.json` is already configured correctly:
```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "app-bundle"
      }
    }
  }
}
```

---

## 📊 Post-Publishing Checklist

- [ ] Monitor crash reports in Play Console
- [ ] Respond to user reviews
- [ ] Track download statistics
- [ ] Monitor user feedback
- [ ] Plan updates based on feedback
- [ ] Set up Google Play Console alerts

---

## 🚨 Common Issues & Solutions

### Issue: App Rejected - Missing Privacy Policy
**Solution**: Create and host privacy policy, add URL in Play Console

### Issue: App Rejected - Misleading Features
**Solution**: Remove or clearly mark incomplete features (Protect/Unlock PDF)

### Issue: Build Fails
**Solution**: 
- Check EAS build logs
- Verify app.json is valid
- Ensure all dependencies are compatible

### Issue: Permissions Rejected
**Solution**: 
- Ensure permission descriptions are clear
- Verify permissions are necessary
- Consider using scoped storage for Android 13+

---

## 📈 Optimization Tips

1. **Keywords**: Include relevant keywords in description (PDF, merge, split, compress, etc.)
2. **Screenshots**: Show actual app usage, not just UI
3. **Reviews**: Encourage satisfied users to leave reviews
4. **Updates**: Regular updates improve visibility
5. **Localization**: Consider translating to other languages later

---

## 🎯 Success Metrics

Track these in Google Play Console:
- **Downloads**: Total and daily
- **Ratings**: Average rating and number of ratings
- **Retention**: Day 1, 7, 30 retention rates
- **Crashes**: Crash-free rate (aim for >99%)
- **Reviews**: Read and respond to reviews

---

## 📞 Support

If you encounter issues:
1. Check [Google Play Console Help](https://support.google.com/googleplay/android-developer)
2. Review [Expo Documentation](https://docs.expo.dev)
3. Check [EAS Build Documentation](https://docs.expo.dev/build/introduction/)

---

**Good luck with your app launch! 🚀**

