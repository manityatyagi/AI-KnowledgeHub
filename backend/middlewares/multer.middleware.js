import multer from 'multer';
import fs from 'fs';
import path from 'path';

const uploadDir = 'tmp/my-uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    filename: function (req, file, cb) {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
      },
    destination: function(req, file, cb) {
        cb(null, uploadDir)
    }
})

const upload = multer({ 
    storage: storage, 
    limits: { 
        fileSize: 10 * 1024 * 1024
    }
});

export default upload;