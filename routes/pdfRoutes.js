import express from "express";
import path from "path";
import fs from "fs";
import { cleanupFiles, cleanupAndSendError } from "../utils/fileCleanup.js";
import { createPDFFromImages } from "../utils/pdfUtils.js";

const router = express.Router();

// Images to PDF conversion endpoint
router.post("/", async (req, res) => {
  const filesToCleanup = [];
  
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: "No images uploaded" });
    }

    // Add original files to cleanup list
    req.files.forEach(file => {
      filesToCleanup.push(file.path);
    });

    // Get image order from request body (optional)
    let imageOrder = null;
    if (req.body.imageOrder) {
      try {
        imageOrder = JSON.parse(req.body.imageOrder);
        // Validate image order
        if (!Array.isArray(imageOrder)) {
          return res.status(400).json({ error: "imageOrder must be an array" });
        }
        // Check if all indices are valid
        const maxIndex = req.files.length - 1;
        if (imageOrder.some(index => index < 0 || index > maxIndex)) {
          return res.status(400).json({ error: "Invalid image order indices" });
        }
      } catch (parseError) {
        return res.status(400).json({ error: "Invalid imageOrder JSON format" });
      }
    }
    
    // Create PDF from images
    const pdfBytes = await createPDFFromImages(req.files, imageOrder);
    
    // Save PDF to file
    const pdfPath = path.join("uploads", `${Date.now()}_converted.pdf`);
    filesToCleanup.push(pdfPath);
    
    fs.writeFileSync(pdfPath, pdfBytes);

    // Send the PDF file
    res.download(pdfPath, "converted_images.pdf", (err) => {
      cleanupFiles(filesToCleanup);
      
      if (err) {
        console.error("Download error:", err);
      }
    });

  } catch (err) {
    console.error("PDF conversion error:", err);
    cleanupAndSendError(filesToCleanup, res, "PDF conversion failed: " + err.message);
  }
});

export default router;
