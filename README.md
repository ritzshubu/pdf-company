# PDF Company - All-in-One PDF Tools

A comprehensive React Native (Expo) mobile application for performing multiple PDF operations completely offline and client-side.

## Features

### Core PDF Operations
- **Merge PDF**: Combine multiple PDFs into one document
- **Split PDF**: Extract pages from PDF by range
- **Compress PDF**: Reduce PDF file size with optimization
- **Rotate PDF**: Rotate pages in PDF documents
- **Organize PDF**: Delete and reorder pages

### Conversion Tools
- **JPG to PDF**: Convert multiple images to a single PDF
- **PDF to JPG**: Convert PDF pages to images (coming soon)

### Enhancement Tools
- **Watermark PDF**: Add text or image watermarks with customizable position, opacity, and rotation
- **Page Numbers**: Add page numbers with position, font size, and color options
- **Crop PDF**: Crop margins from PDF documents (coming soon)

### Security Tools
- **Protect PDF**: Add password protection (requires additional native modules)
- **Unlock PDF**: Remove password protection (requires additional native modules)

## Tech Stack

- **React Native** with **Expo** (~52.0.0)
- **TypeScript** for type safety
- **pdf-lib** for PDF manipulation
- **expo-document-picker** for file and image selection (no permissions required)
- **expo-file-system** for file operations
- **expo-sharing** for sharing PDFs (uses system share sheet)
- **lucide-react-native** for icons
- **expo-router** for navigation

## Project Structure

```
├── app/
│   ├── _layout.tsx          # Root layout with providers
│   ├── index.tsx            # Home screen with tool grid
│   └── tools/
│       └── [id].tsx         # Dynamic tool screen router
├── components/
│   ├── Button.tsx           # Reusable button component
│   ├── Card.tsx             # Card container component
│   ├── ErrorDisplay.tsx     # Error message display
│   ├── FilePicker.tsx       # PDF file picker
│   ├── ImagePicker.tsx       # Image picker for JPG to PDF
│   ├── ProgressBar.tsx      # Progress indicator
│   ├── ShareButton.tsx       # Share PDF button
│   └── ToolCard.tsx         # Tool card for home screen
├── contexts/
│   └── PDFContext.tsx       # PDF state management
├── screens/
│   └── tools/               # Individual tool implementations
│       ├── MergePDF.tsx
│       ├── SplitPDF.tsx
│       ├── CompressPDF.tsx
│       ├── RotatePDF.tsx
│       ├── OrganizePDF.tsx
│       ├── JPGToPDF.tsx
│       ├── PDFToJPG.tsx
│       ├── WatermarkPDF.tsx
│       ├── PageNumbersPDF.tsx
│       ├── CropPDF.tsx
│       ├── ProtectPDF.tsx
│       └── UnlockPDF.tsx
├── services/
│   └── pdfService.ts         # Core PDF manipulation service
├── theme/
│   ├── colors.ts            # Color schemes
│   └── ThemeContext.tsx     # Theme management
├── types/
│   └── index.ts             # TypeScript type definitions
└── constants/
    └── tools.ts              # Tool definitions

```

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (for Mac) or Android Emulator

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Run on your preferred platform:
```bash
# iOS
npm run ios

# Android
npm run android

# Web
npm run web
```

## Key Features

### Offline-First Architecture
- All PDF operations are performed client-side
- No backend or API dependencies
- Files are processed locally using pdf-lib

### Dark & Light Mode
- Automatic theme detection
- Manual theme toggle
- Consistent color scheme across the app

### User Experience
- Step-by-step tool flows
- Progress indicators during processing
- Clear success and error states
- Automatic file sharing after processing
- Clean, modern UI with smooth animations

### Performance
- Background task pattern for large PDFs
- Optimized file handling
- Automatic cleanup of temporary files

## Limitations & Future Enhancements

### Current Limitations
1. **PDF to JPG**: Requires additional native modules for PDF rendering
2. **Crop PDF**: Requires canvas-based rendering capabilities
3. **Password Protection/Unlock**: pdf-lib doesn't support encryption directly; requires additional libraries

### Planned Enhancements
- Drag & drop reordering for merge PDF
- Batch processing for multiple files
- PDF preview before processing
- More compression options
- Advanced watermark options
- PDF form filling
- OCR capabilities

## Development

### Adding a New Tool

1. Add tool definition to `constants/tools.ts`
2. Create tool screen in `screens/tools/`
3. Add tool method to `services/pdfService.ts`
4. Register in `app/tools/[id].tsx`

### Theming

Colors are defined in `theme/colors.ts` with separate light and dark schemes. The theme context provides automatic switching based on system preferences.

## License

This project is open source and available for personal and commercial use.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

