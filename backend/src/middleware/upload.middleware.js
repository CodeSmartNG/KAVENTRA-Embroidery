import multer from 'multer';
import path from 'path';
import fs from 'fs';

// Ensure upload directories exist
const publicDir = 'public/uploads/previews';
const privateDir = 'private-storage/embroidery-files';

if (!fs.existsSync(publicDir)) fs.mkdirSync(publicDir, { recursive: true });
if (!fs.existsSync(privateDir)) fs.mkdirSync(privateDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'previewImage') {
      cb(null, publicDir);
    } else {
      cb(null, privateDir);
    }
  },
  filename: (req, file, cb) => {
    // Add a timestamp to prevent overwriting
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

// File filter to ensure only images and embroidery formats are uploaded
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'previewImage') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Preview must be an image (JPEG, PNG, etc.)'), false);
    }
  } else if (file.fieldname === 'embroideryFile') {
    // Accept any file for now, but in production, check extensions (DST, PES, etc.)
    cb(null, true);
  } else {
    cb(new Error('Unknown file field'), false);
  }
};

export const uploadFields = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
}).fields([
  { name: 'previewImage', maxCount: 1 },
  { name: 'embroideryFile', maxCount: 1 },
]);
