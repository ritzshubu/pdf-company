# Quick Start Guide

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the development server:**
   ```bash
   npm start
   ```

3. **Run on your device/simulator:**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app on your phone

## First Run

1. The app will open to the home screen showing all 12 PDF tools
2. Tap any tool card to open that tool's screen
3. Select a PDF file using the file picker
4. Configure options (if applicable)
5. Tap the action button to process
6. After processing, use the Share button to save or share the result

## Key Features

- **Offline Operation**: All processing happens on your device
- **Dark Mode**: Toggle in the top-right corner of the home screen
- **Progress Tracking**: See real-time progress during processing
- **Error Handling**: Clear error messages with dismiss option
- **Auto Share**: Results are automatically ready to share

## Supported Operations

✅ **Fully Working:**
- Merge PDFs
- Split PDF
- Compress PDF
- Rotate PDF
- Organize PDF (delete/reorder pages)
- JPG to PDF
- Watermark PDF
- Page Numbers

⚠️ **Limited/Coming Soon:**
- PDF to JPG (requires additional native modules)
- Crop PDF (requires canvas rendering)
- Protect/Unlock PDF (requires encryption libraries)

## Troubleshooting

**Issue: Can't select PDF files**
- Use the file picker button to select files - no permissions required
- Files are accessed through the system file picker (Storage Access Framework)

**Issue: Processing fails**
- Check that the PDF file is not corrupted
- Ensure sufficient storage space
- Try with a smaller PDF first

**Issue: App crashes**
- Clear cache: `npm start -- --clear`
- Reinstall dependencies: `rm -rf node_modules && npm install`

## Development

To modify the app:
- Tool definitions: `constants/tools.ts`
- PDF operations: `services/pdfService.ts`
- UI components: `components/`
- Tool screens: `screens/tools/`

## Notes

- All files are processed locally
- Temporary files are cleaned up automatically
- No data is sent to external servers
- Works completely offline

