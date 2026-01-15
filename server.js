import express from "express";
import cors from "cors";
import { upload, handleUploadError } from "./middleware/upload.js";
import imageRoutes from "./routes/imageRoutes.js";
import audioRoutes from "./routes/audioRoutes.js";
import videoRoutes from "./routes/videoRoutes.js";
import pdfRoutes from "./routes/pdfRoutes.js";
import pdfZipRoutes from "./routes/pdfZipRoutes.js";
import pdfRarRoutes from "./routes/pdfRarRoutes.js";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use("/convert-multiple", upload.array("images", 20), imageRoutes);
app.use("/convert-audio", upload.single("audio"), audioRoutes);
app.use("/convert-audio/video", videoRoutes);
app.use("/convert-to-pdf", upload.array("images", 20), pdfRoutes);
app.use("/pdf-to-zip", upload.single("pdf"), pdfZipRoutes);
app.use("/pdf-to-rar", upload.single("pdf"), pdfRarRoutes);

// Error handling middleware
app.use(handleUploadError);

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ status: "OK", message: "Converter Tool Box API is running" });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Global error:", err);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📋 Available endpoints:`);
  console.log(`   POST /convert-multiple - Convert images to JPG`);
  console.log(`   POST /convert-audio - Process audio files`);
  console.log(`   POST /convert-audio/video/to-3g2 - Convert video to 3G2`);
  console.log(`   POST /convert-audio/video/to-3gp - Convert video to 3GP`);
  console.log(`   POST /convert-audio/video/to-avi - Convert video to AVI`);
  console.log(`   POST /convert-audio/video/to-flv - Convert video to FLV`);
  console.log(`   POST /convert-audio/video/to-mkv - Convert video to MKV`);
  console.log(`   POST /convert-audio/video/to-mov - Convert video to MOV`);
  console.log(`   POST /convert-audio/video/to-mp4 - Convert video to MP4`);
  console.log(`   POST /convert-audio/video/to-mpg - Convert video to MPG`);
  console.log(`   POST /convert-audio/video/to-ogv - Convert video to OGV`);
  console.log(`   POST /convert-audio/video/to-webm - Convert video to WEBM`);
  console.log(`   POST /convert-audio/video/to-wmv - Convert video to WMV`);
  console.log(`   GET /convert-audio/video/formats - Get available video formats`);
  console.log(`   POST /convert-to-pdf - Convert images to PDF`);
  console.log(`   POST /pdf-to-zip - Convert PDF to ZIP`);
  console.log(`   POST /pdf-to-rar - Convert PDF to RAR`);
  console.log(`   GET /health - Health check`);
});