
import multer from 'multer';
import { ApiError } from '../utils/errors.js';

// Store uploaded images temporarily in memory.
// This is suitable for serverless deployment on Vercel.
const storage = multer.memoryStorage();

const allowedTypes = [
  'image/jpeg',
  'image/png',
  'image/webp'
];

const fileFilter = (req, file, callback) => {
  if (allowedTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(
      new ApiError(400,
        'Only JPG, PNG, and WebP images are allowed'
      )
    );
  }
};

const upload = multer({
  storage,
  limits: {
    fileSize: 2 * 1024 * 1024,
    files: 1,
    fields: 7,
    fieldSize: 1024
  },
  fileFilter
});

export default upload;