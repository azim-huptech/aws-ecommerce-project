const crypto = require('crypto');
const multer = require('multer');
const { PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { s3, bucket, publicUrl } = require('../config/s3');

const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/avif']);
const EXT = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/avif': 'avif' };

const uploader = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_BYTES, files: 6 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED.has(file.mimetype)) return cb(new Error('Only JPEG, PNG, WebP, or AVIF allowed'));
    cb(null, true);
  }
});

exports.middleware = uploader.array('images', 6);

exports.upload = async (req, res, next) => {
  try {
    if (!bucket) return res.status(500).json({ error: 'S3_BUCKET not configured' });
    if (!req.files?.length) return res.status(400).json({ error: 'No files uploaded' });

    const uploaded = [];
    for (const file of req.files) {
      const id = crypto.randomBytes(12).toString('hex');
      const key = `products/${Date.now()}-${id}.${EXT[file.mimetype]}`;
      await s3.send(new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        CacheControl: 'public, max-age=31536000, immutable'
      }));
      uploaded.push({ key, url: publicUrl(key), size: file.size, type: file.mimetype });
    }
    res.json({ files: uploaded });
  } catch (e) { next(e); }
};

exports.remove = async (req, res, next) => {
  try {
    const { key } = req.body;
    if (!key?.startsWith('products/')) return res.status(400).json({ error: 'Invalid key' });
    await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    res.json({ ok: true });
  } catch (e) { next(e); }
};
