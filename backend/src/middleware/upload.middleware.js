import multer from 'multer';

// We use simple disk storage. Multer will put it in the OS temp folder.
// The controller will upload it to Cloudinary and then delete it immediately.
const storage = multer.diskStorage({});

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
