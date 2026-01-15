import { PDFDocument } from "pdf-lib";
import fs from "fs";
import sharp from "sharp";

/**
 * Create a PDF from images with optional ordering
 * @param {Array} files - Array of uploaded files
 * @param {Array} imageOrder - Optional array of indices for custom ordering
 * @returns {Promise<Buffer>} - PDF buffer
 */
export const createPDFFromImages = async (files, imageOrder = null) => {
  const pdfDoc = await PDFDocument.create();
  const filesToCleanup = [];
  
  // Process images in the specified order or default order
  const imagesToProcess = imageOrder ? 
    imageOrder.map(index => files[index]).filter(Boolean) : 
    files;

  for (const file of imagesToProcess) {
    try {
      // Convert image to JPEG format and resize if needed
      const processedImagePath = file.path + "_processed.jpg";
      filesToCleanup.push(processedImagePath);
      
      await sharp(file.path)
        .jpeg({ quality: 90 })
        .resize(800, 600, { fit: 'inside', withoutEnlargement: true })
        .toFile(processedImagePath);

      // Read the processed image
      const imageBytes = fs.readFileSync(processedImagePath);
      
      // Embed the image in the PDF
      let image;
      try {
        image = await pdfDoc.embedJpg(imageBytes);
      } catch (jpgError) {
        // If JPEG fails, try PNG
        const pngImagePath = file.path + "_processed.png";
        filesToCleanup.push(pngImagePath);
        
        await sharp(file.path)
          .png({ quality: 90 })
          .resize(800, 600, { fit: 'inside', withoutEnlargement: true })
          .toFile(pngImagePath);
          
        const pngBytes = fs.readFileSync(pngImagePath);
        image = await pdfDoc.embedPng(pngBytes);
      }

      // Add a new page with the image
      const page = pdfDoc.addPage([image.width, image.height]);
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: image.width,
        height: image.height,
      });

    } catch (imageError) {
      console.error(`Error processing image ${file.originalname}:`, imageError);
      // Continue with other images even if one fails
    }
  }

  // Clean up processed files
  filesToCleanup.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (cleanupErr) {
      console.error("Error cleaning up processed file:", cleanupErr);
    }
  });

  return await pdfDoc.save();
};
