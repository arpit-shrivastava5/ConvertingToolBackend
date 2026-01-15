import fs from "fs";

/**
 * Clean up files from the filesystem
 * @param {string[]} filePaths - Array of file paths to clean up
 */
export const cleanupFiles = (filePaths) => {
  filePaths.forEach(filePath => {
    try {
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    } catch (cleanupErr) {
      console.error("Error cleaning up file:", cleanupErr);
    }
  });
};

/**
 * Clean up files and send error response
 * @param {string[]} filePaths - Array of file paths to clean up
 * @param {Object} res - Express response object
 * @param {string} errorMessage - Error message to send
 */
export const cleanupAndSendError = (filePaths, res, errorMessage) => {
  cleanupFiles(filePaths);
  res.status(500).json({ error: errorMessage });
};
