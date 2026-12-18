const { S3Client } = require('@aws-sdk/client-s3');

const region = process.env.AWS_REGION || 'ap-south-1';
const bucket = process.env.S3_BUCKET;

if (!bucket) console.warn('[s3] S3_BUCKET not set — uploads will fail');

const s3 = new S3Client({
  region,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const publicUrl = (key) =>
  process.env.S3_PUBLIC_BASE
    ? `${process.env.S3_PUBLIC_BASE.replace(/\/$/, '')}/${key}`
    : `https://${bucket}.s3.${region}.amazonaws.com/${key}`;

module.exports = { s3, bucket, region, publicUrl };
