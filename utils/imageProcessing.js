import sharp from "sharp";
import path from "path";

/**
 * Process and optimize an image
 * @param {string} inputPath - Path to the input image
 * @param {string} outputPath - Path for the processed image
 * @param {Object} options - Processing options
 * @returns {Promise<string>} - Path to the processed image
 */
export const processImage = async (inputPath, outputPath, options = {}) => {
  const {
    quality = 90,
    maxWidth = 800,
    maxHeight = 600,
    format = 'jpeg'
  } = options;

  await sharp(inputPath)
    .jpeg({ quality })
    .resize(maxWidth, maxHeight, { fit: 'inside', withoutEnlargement: true })
    .toFile(outputPath);

  return outputPath;
};

/**
 * Get file extension from filename
 * @param {string} filename - The filename
 * @returns {string} - File extension
 */
export const getFileExtension = (filename) => {
  return path.extname(filename).toLowerCase();
};

/**
 * Check if file is an image
 * @param {string} filename - The filename
 * @returns {boolean} - True if file is an image
 */
export const isImageFile = (filename) => {
  const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'];
  const ext = getFileExtension(filename);
  return imageExtensions.includes(ext);
};
