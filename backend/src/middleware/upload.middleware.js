import multer from 'multer';

// Use memory storage to prevent Render disk crashes
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'previewImage') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Preview must be an image (JPEG, PNG, etc.)'), false);
    }
  } else if (file.fieldname === 'embroideryFile') {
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
