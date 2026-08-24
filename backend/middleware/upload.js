import multer from 'multer';
import ApiError from '../utils/ApiError.js';

const storage = multer.memoryStorage();

const imageFileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'];
  if (allowed.includes(file.mimetype)) {
    return cb(null, true);
  }
  return cb(ApiError.badRequest('Only JPG, PNG, and WEBP image files are allowed.'), false);
};

const pdfFileFilter = (req, file, cb) => {
  if (file.mimetype === 'application/pdf') {
    return cb(null, true);
  }
  return cb(ApiError.badRequest('Only PDF files are allowed.'), false);
};

const audioFileFilter = (req, file, cb) => {
  const allowed = ['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4', 'audio/x-m4a'];
  if (allowed.includes(file.mimetype)) {
    return cb(null, true);
  }
  return cb(ApiError.badRequest('Unsupported audio format. Please use webm, mp3, wav, ogg, or m4a.'), false);
};

export const uploadImage = multer({
  storage,
  fileFilter: imageFileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
});

export const uploadPdf = multer({
  storage,
  fileFilter: pdfFileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
});

export const uploadAudio = multer({
  storage,
  fileFilter: audioFileFilter,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15MB
});

export default uploadImage;
