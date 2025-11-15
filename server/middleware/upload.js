const multer = require('multer');
const path = require('path');

// Set up storage engine for images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './uploads'); // Upload folder
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Naming the file with a timestamp
  }
});

// Filter to only accept image files
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
    cb(null, true); // Accept file
  } else {
    cb(new Error('Only images are allowed'), false); // Reject file
  }
};

// Initialize multer with storage and file filter
const upload = multer({ 
  storage: storage, 
  fileFilter: fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 } 
}).array('images', 10); // 'images' is the field name for file uploads, 5 is the max files allowed

module.exports = upload;
