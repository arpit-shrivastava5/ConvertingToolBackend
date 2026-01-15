# Converter Tool Box Backend

A Node.js backend API for converting files between different formats.

## 🏗️ Project Structure

```
Backend/
├── server.js                 # Main server file
├── package.json             # Dependencies
├── middleware/
│   └── upload.js            # File upload middleware
├── routes/
│   ├── imageRoutes.js       # Image conversion routes
│   ├── audioRoutes.js       # Audio processing routes
│   └── pdfRoutes.js         # PDF conversion routes
├── utils/
│   ├── fileCleanup.js       # File cleanup utilities
│   ├── imageProcessing.js   # Image processing utilities
│   └── pdfUtils.js         # PDF creation utilities
└── uploads/                 # Temporary file storage
```

## 🚀 API Endpoints

### Image Conversion
- **POST** `/convert-multiple` - Convert multiple images to JPG format

### Audio Processing
- **POST** `/convert-audio` - Process audio files

### PDF Conversion
- **POST** `/convert-to-pdf` - Convert images to PDF with optional ordering

### Health Check
- **GET** `/health` - API health status

## 🛠️ Installation

```bash
npm install
npm start
```

## 📋 Features

- ✅ Modular architecture
- ✅ File upload handling
- ✅ Image optimization
- ✅ PDF generation with custom ordering
- ✅ Automatic file cleanup
- ✅ Error handling
- ✅ CORS support

## 🔧 Development

The codebase is organized into separate modules:

- **Routes**: Handle specific endpoint logic
- **Middleware**: Handle cross-cutting concerns like file uploads
- **Utils**: Reusable utility functions
- **Server**: Main application setup and configuration
