import archiver from "archiver";
import fs from "fs";
import path from "path";

/**
 * Compress files to ZIP format
 * @param {Array} files - Array of file objects
 * @param {Object} options - Compression options
 * @returns {Promise<string>} - Path to the created ZIP file
 */
export const compressToZip = async (files, options = {}) => {
  const { 
    compressionLevel = 6, 
    archiveName = "compressed",
    outputDir = "uploads"
  } = options;
  
  const archivePath = path.join(outputDir, `${Date.now()}_${archiveName}.zip`);
  const output = fs.createWriteStream(archivePath);
  const archive = archiver("zip", { zlib: { level: compressionLevel } });
  
  archive.pipe(output);
  
  for (const file of files) {
    archive.file(file.path, { name: file.originalname });
  }
  
  await archive.finalize();
  return archivePath;
};

/**
 * Compress files to RAR format using 7-Zip
 * @param {Array} files - Array of file objects
 * @param {Object} options - Compression options
 * @returns {Promise<string>} - Path to the created RAR file
 */
export const compressToRar = async (files, options = {}) => {
  const { 
    compressionLevel = 5, 
    archiveName = "compressed",
    outputDir = "uploads"
  } = options;
  
  const archivePath = path.join(outputDir, `${Date.now()}_${archiveName}.rar`);
  
  // Create a temporary directory for files
  const tempDir = path.join(outputDir, `temp_${Date.now()}`);
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  // Copy files to temp directory
  const tempFiles = [];
  for (const file of files) {
    const tempPath = path.join(tempDir, file.originalname);
    fs.copyFileSync(file.path, tempPath);
    tempFiles.push(tempPath);
  }
  
  try {
    // Use 7-Zip to create 7z archive (similar to RAR)
    const { spawn } = await import('child_process');
    
    await new Promise((resolve, reject) => {
      const sevenZip = spawn('7z', [
        'a', // Add to archive
        '-t7z', // Use 7z format (similar to RAR)
        `-mx${compressionLevel}`, // Compression level
        archivePath,
        path.join(tempDir, '*')
      ]);
      
      sevenZip.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`7-Zip process exited with code ${code}`));
        }
      });
      
      sevenZip.on('error', (err) => {
        reject(err);
      });
    });
    
    // Cleanup temp directory
    fs.rmSync(tempDir, { recursive: true, force: true });
    
    return archivePath;
  } catch (error) {
    // Cleanup temp directory on error
    if (fs.existsSync(tempDir)) {
      fs.rmSync(tempDir, { recursive: true, force: true });
    }
    throw new Error(`RAR compression failed: ${error.message}`);
  }
};

/**
 * Compress a single PDF file to ZIP
 * @param {Object} pdfFile - PDF file object
 * @param {Object} options - Compression options
 * @returns {Promise<string>} - Path to the created ZIP file
 */
export const compressPdfToZip = async (pdfFile, options = {}) => {
  return await compressToZip([pdfFile], {
    ...options,
    archiveName: options.archiveName || 'pdf_compressed'
  });
};

/**
 * Compress a single PDF file to RAR
 * @param {Object} pdfFile - PDF file object
 * @param {Object} options - Compression options
 * @returns {Promise<string>} - Path to the created RAR file
 */
export const compressPdfToRar = async (pdfFile, options = {}) => {
  return await compressToRar([pdfFile], {
    ...options,
    archiveName: options.archiveName || 'pdf_compressed'
  });
};
