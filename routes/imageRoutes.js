import express from "express";
import sharp from "sharp";
import archiver from "archiver";
import path from "path";
import fs from "fs";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";
import { processImage } from "../utils/imageProcessing.js";

const router = express.Router();

// Image to JPG conversion endpoint
router.post("/", async (req, res) => {
  const filesToCleanup = [];
  
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No files uploaded" });
    }

    const zipPath = path.join("uploads", `${Date.now()}_converted.zip`);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip");

    archive.pipe(output);

    for (const file of req.files) {
      const outputPath = file.path + ".jpg";
      filesToCleanup.push(file.path, outputPath);
      
      await sharp(file.path).jpeg({ quality: 90 }).toFile(outputPath);
      archive.file(outputPath, { name: `${path.parse(file.originalname).name}.jpg` });
    }

    await archive.finalize();

    output.on("close", () => {
      res.download(zipPath, "converted_images.zip", (err) => {
        cleanupFiles(filesToCleanup);
        
        // Cleanup zip file
        try {
          if (fs.existsSync(zipPath)) {
            fs.unlinkSync(zipPath);
          }
        } catch (cleanupErr) {
          console.error("Error cleaning up zip file:", cleanupErr);
        }
        
        if (err) {
          console.error("Download error:", err);
        }
      });
    });

    output.on("error", (err) => {
      console.error("Archive error:", err);
      cleanupAndSendError(filesToCleanup, res, "Failed to create archive");
    });

  } catch (err) {
    console.error("Conversion error:", err);
    cleanupAndSendError(filesToCleanup, res, "Image conversion failed: " + err.message);
  }
});

export default router;
