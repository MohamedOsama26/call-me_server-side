const multer = require('multer');
const path = require('path');
const fs = require('fs');

/**
 * Multer storage configuration for general file uploads.
 * Files are stored in a subfolder under 'uploads' based on the 'folder' field in the request body.
 */
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const folder = req.body.folder || 'others';
        const uploadPath = path.join(__dirname, '..', 'uploads', folder);

        // Create the upload directory if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, {recursive: true});
        }

        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        // Generate a unique filename using timestamp and random number
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `${req.body.folder}-${uniqueSuffix}${ext}`);
    }
});

/**
 * File filter to allow only specific image types.
 * Rejects files that are not JPEG, PNG, or WEBP images.
 */
const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type'), false);
    }
};

/**
 * Multer instance for general uploads.
 * Limits file size to 5MB.
 */
const upload = multer({
    storage,
    fileFilter,
    limits: {fileSize: 5 * 1024 * 1024} // 5MB limit
});

/**
 * Multer storage configuration for prescription uploads.
 * Files are stored in the 'uploads/prescriptions' directory.
 */
const prescriptionStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadPath = path.join(__dirname, '..', 'uploads', 'prescriptions');

        // Create the prescriptions directory if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, {recursive: true});
        }

        cb(null, uploadPath);
    },

    filename: (req, file, cb) => {
        // Generate a unique filename for prescriptions
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `prescription-${uniqueSuffix}${ext}`);
    }
});

/**
 * Multer instance specifically for prescription uploads.
 * Limits file size to 5MB.
 */
const uploadPrescriptions = multer({
    storage: prescriptionStorage,
    fileFilter,
    limits: {fileSize: 5 * 1024 * 1024} // 5MB limit for prescriptions
});

/**
 * Exports both general and prescription upload middlewares.
 */
module.exports = {
    upload,
    uploadPrescriptions
};
