const path = require('path');
const fs = require('fs');
const { randomUUID } = require('crypto');
const { S3Client } = require('@aws-sdk/client-s3');
const { Upload } = require('@aws-sdk/lib-storage');

const { env } = require('../shared/env');

function getS3Client() {
  if (!env.AWS_REGION || !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) return null;
  return new S3Client({
    region: env.AWS_REGION,
    credentials: {
      accessKeyId: env.AWS_ACCESS_KEY_ID,
      secretAccessKey: env.AWS_SECRET_ACCESS_KEY
    }
  });
}

async function storeDocument({ buffer, originalname, contentType, prefix }) {
  const s3 = getS3Client();

  if (s3 && env.S3_BUCKET) {
    const key = `${prefix}/${randomUUID()}-${originalname}`;
    const upload = new Upload({
      client: s3,
      params: {
        Bucket: env.S3_BUCKET,
        Key: key,
        Body: buffer,
        ContentType: contentType
      }
    });

    await upload.done();

    const url = `https://${env.S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${encodeURIComponent(key)}`;
    return { storage: 's3', key, url };
  }

  // fallback local para dev
  const uploadsDir = path.join(process.cwd(), 'uploads', prefix);
  fs.mkdirSync(uploadsDir, { recursive: true });
  const filename = `${randomUUID()}-${originalname}`;
  const localPath = path.join(uploadsDir, filename);
  fs.writeFileSync(localPath, buffer);
  return { storage: 'local', key: `${prefix}/${filename}`, url: null };
}

module.exports = { storeDocument };
