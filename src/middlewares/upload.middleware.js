import multer, { MulterError } from 'multer';
class InvalidFileTypeError extends Error {
    constructor(message) {
        super(message);
        this.name = 'InvalidFileTypeError';
    }
}
const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
    },
    fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) {
            cb(new InvalidFileTypeError('Only image files are allowed'));
            return;
        }
        cb(null, true);
    },
});
export const uploadProductImagesMiddleware = (req, res, next) => {
    upload.array('images', 10)(req, res, (err) => {
        if (!err) {
            next();
            return;
        }
        if (err instanceof InvalidFileTypeError || err instanceof MulterError) {
            res.status(400).json({ message: err.message });
            return;
        }
        next(err);
    });
};
