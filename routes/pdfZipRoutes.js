import express from "express";
import { compressPdfToZip } from "../utils/compressionUtils.js";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";

const router = express.Router();

// PDF to ZIP conversion endpoint
router.post("/", async (req, res) => {
  const filesToCleanup = [];
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: "No PDF file uploaded" });
    }

    // Check if uploaded file is a PDF
    const fileExtension = req.file.originalname.toLowerCase().split('.').pop();
    if (fileExtension !== 'pdf') {
      return res.status(400).json({ error: "Only PDF files are allowed" });
    }

    const { compressionLevel = 6, archiveName = "pdf_compressed" } = req.body;
    
    // Compress PDF to ZIP
    const zipPath = await compressPdfToZip(req.file, {
      compressionLevel: parseInt(compressionLevel),
      archiveName: archiveName
    });
    
    filesToCleanup.push(req.file.path, zipPath);
    
    // Send the ZIP file
    res.download(zipPath, `${archiveName}.zip`, (err) => {
      cleanupFiles(filesToCleanup);
      if (err) {
        console.error("Download error:", err);
      }
    });

  } catch (err) {
    console.error("PDF to ZIP conversion error:", err);
    cleanupAndSendError(filesToCleanup, res, "PDF to ZIP conversion failed: " + err.message);
  }
});

export default router;

