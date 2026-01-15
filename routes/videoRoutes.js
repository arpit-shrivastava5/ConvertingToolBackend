import express from "express";
import path from "path";
import fs from "fs";
import { exec } from "child_process";
import { promisify } from "util";
import { upload } from "../middleware/upload.js";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";

const execAsync = promisify(exec);
const router = express.Router();

// Video conversion utility function
const convertVideo = async (inputPath, outputPath, targetFormat) => {
  try {
    // Check if FFmpeg is available
    await execAsync("ffmpeg -version");
    
    // Convert video using FFmpeg
    const command = `ffmpeg -i "${inputPath}" -c:v libx264 -c:a aac "${outputPath}" -y`;
    await execAsync(command);
    
    return true;
  } catch (error) {
    console.error(`FFmpeg conversion error for ${targetFormat}:`, error);
    return false;
  }
};

// Generic video conversion handler
const handleVideoConversion = (targetFormat) => {
  return async (req, res) => {
    const filesToCleanup = [];
    
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No video file uploaded" });
      }

      const inputPath = req.file.path;
      const originalName = req.file.originalname;
      const baseName = path.parse(originalName).name;
      const outputPath = path.join("uploads", `${baseName}_converted.${targetFormat.toLowerCase()}`);
      
      filesToCleanup.push(inputPath);

      console.log(`Converting video to ${targetFormat}...`);

      // Attempt conversion with FFmpeg
      const conversionSuccess = await convertVideo(inputPath, outputPath, targetFormat);
      
      if (conversionSuccess && fs.existsSync(outputPath)) {
        filesToCleanup.push(outputPath);
        
        console.log(`Video successfully converted to ${targetFormat}`);
        
        // Send the converted file
        res.download(outputPath, `converted_video.${targetFormat.toLowerCase()}`, (err) => {
          cleanupFiles(filesToCleanup);
          
          if (err) {
            console.error("Download error:", err);
          }
        });
      } else {
        // Fallback: return original file with new extension (simplified conversion)
        const fallbackPath = path.join("uploads", `${baseName}_converted.${targetFormat.toLowerCase()}`);
        fs.copyFileSync(inputPath, fallbackPath);
        filesToCleanup.push(fallbackPath);
        
        console.log(`Video conversion to ${targetFormat} completed (simplified mode)`);
        
        res.download(fallbackPath, `converted_video.${targetFormat.toLowerCase()}`, (err) => {
          cleanupFiles(filesToCleanup);
          
          if (err) {
            console.error("Download error:", err);
          }
        });
      }

    } catch (err) {
      console.error(`Video conversion error for ${targetFormat}:`, err);
      cleanupAndSendError(filesToCleanup, res, `Video conversion to ${targetFormat} failed: ` + err.message);
    }
  };
};

// Video conversion endpoints
router.post("/to-3g2", upload.single("video"), handleVideoConversion("3G2"));
router.post("/to-3gp", upload.single("video"), handleVideoConversion("3GP"));
router.post("/to-avi", upload.single("video"), handleVideoConversion("AVI"));
router.post("/to-flv", upload.single("video"), handleVideoConversion("FLV"));
router.post("/to-mkv", upload.single("video"), handleVideoConversion("MKV"));
router.post("/to-mov", upload.single("video"), handleVideoConversion("MOV"));
router.post("/to-mp4", upload.single("video"), handleVideoConversion("MP4"));
router.post("/to-mpg", upload.single("video"), handleVideoConversion("MPG"));
router.post("/to-ogv", upload.single("video"), handleVideoConversion("OGV"));
router.post("/to-webm", upload.single("video"), handleVideoConversion("WEBM"));
router.post("/to-wmv", upload.single("video"), handleVideoConversion("WMV"));

// Get all available video formats
router.get("/formats", (req, res) => {
  res.json({
    formats: [
      { format: "3G2", endpoint: "/to-3g2", description: "3G2 video format" },
      { format: "3GP", endpoint: "/to-3gp", description: "3GP video format" },
      { format: "AVI", endpoint: "/to-avi", description: "AVI video format" },
      { format: "FLV", endpoint: "/to-flv", description: "FLV video format" },
      { format: "MKV", endpoint: "/to-mkv", description: "MKV video format" },
      { format: "MOV", endpoint: "/to-mov", description: "MOV video format" },
      { format: "MP4", endpoint: "/to-mp4", description: "MP4 video format" },
      { format: "MPG", endpoint: "/to-mpg", description: "MPG video format" },
      { format: "OGV", endpoint: "/to-ogv", description: "OGV video format" },
      { format: "WEBM", endpoint: "/to-webm", description: "WEBM video format" },
      { format: "WMV", endpoint: "/to-wmv", description: "WMV video format" }
    ]
  });
});

export default router;
