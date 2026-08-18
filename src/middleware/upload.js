const multer = require('multer');
const { ALL_ALLOWED, MAX_FILE_SIZE } = require('../utils/fileValidation');
const AppError = require('../utils/AppError');

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  if (ALL_ALLOWED.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError('Invalid file type. Allowed: images, videos, audio, PDFs', 400), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_FILE_SIZE },
});

const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError('File too large. Maximum size is 50MB', 400));
    }
    return next(new AppError(err.message, 400));
  }
  next(err);
};

module.exports = { upload, handleMulterError };
