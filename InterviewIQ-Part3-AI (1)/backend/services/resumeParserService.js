import pdfParse from 'pdf-parse';
import ApiError from '../utils/ApiError.js';
import logger from '../utils/logger.js';

/**
 * Extracts plain text from a PDF file buffer.
 * @param {Buffer} buffer
 * @returns {Promise<string>}
 */
export const extractTextFromPdf = async (buffer) => {
  try {
    const data = await pdfParse(buffer);
    const text = (data.text || '').trim();

    if (text.length < 20) {
      throw ApiError.badRequest(
        'Could not extract readable text from this PDF. Please upload a text-based (not scanned image) resume.'
      );
    }

    return text;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    logger.error(`PDF parsing failed: ${error.message}`);
    throw ApiError.badRequest('Failed to parse the uploaded PDF. Please ensure it is a valid, non-corrupted file.');
  }
};

export default extractTextFromPdf;
