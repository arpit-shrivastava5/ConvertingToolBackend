import express from "express";
import { compressPdfToRar } from "../utils/compressionUtils.js";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";

const router = express.Router();

// PDF to RAR conversion endpoint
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

    const { compressionLevel = 5, archiveName = "pdf_compressed" } = req.body;
    
    // Compress PDF to RAR
    const rarPath = await compressPdfToRar(req.file, {
      compressionLevel: parseInt(compressionLevel),
      archiveName: archiveName
    });
    
    filesToCleanup.push(req.file.path, rarPath);
    
    // Send the RAR file
    res.download(rarPath, `${archiveName}.rar`, (err) => {
      cleanupFiles(filesToCleanup);
      if (err) {
        console.error("Download error:", err);
      }
    });

  } catch (err) {
    console.error("PDF to RAR conversion error:", err);
    cleanupAndSendError(filesToCleanup, res, "PDF to RAR conversion failed: " + err.message);
  }
});

export default router;

