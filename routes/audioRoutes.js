import express from "express";
import path from "path";
import fs from "fs";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";

const router = express.Router();

// Audio file processing endpoint (simplified - returns original file with new name)
router.post("/", async (req, res) => {
  const filesToCleanup = [];
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No audio file uploaded" });
    }

    const inputPath = req.file.path;
    const originalName = req.file.originalname;
    const fileExtension = path.extname(originalName);
    const baseName = path.parse(originalName).name;
    
    // For now, we'll return the original file with a .mp3 extension
    // In a production environment, you would use FFmpeg or another audio processing library
    const outputPath = path.join("uploads", `${baseName}_converted.mp3`);
    
    // Copy the file to the output path with .mp3 extension
    fs.copyFileSync(inputPath, outputPath);
    filesToCleanup.push(inputPath, outputPath);

    console.log('Audio file processed (simplified conversion)');

    // Send the processed file
    res.download(outputPath, "converted_audio.mp3", (err) => {
      cleanupFiles(filesToCleanup);
      
      if (err) {
        console.error("Download error:", err);
      }
    });

  } catch (err) {
    console.error("Audio processing error:", err);
    cleanupAndSendError(filesToCleanup, res, "Audio processing failed: " + err.message);
  }
});

export default router;
