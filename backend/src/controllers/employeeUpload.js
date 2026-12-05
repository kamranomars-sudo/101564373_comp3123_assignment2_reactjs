
import { Readable } from 'node:stream';

import cloudinary from '../config/cloudinary.js';
import { ApiError } from '../utils/errors.js';
import { log } from '../utils/logger.js';

const imageSignatures = [
  {
    mime: 'image/jpeg',
    check: b => b.length >= 3 &&
      b[0] === 0xff &&
      b[1] === 0xd8 &&
      b[2] === 0xff
  },
  {
    mime: 'image/png',
    check: b => b.length >= 8 &&
      b.subarray(0, 8).equals(
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
      )
  },
  {
    mime: 'image/webp',
    check: b => b.length >= 12 &&
      b.toString('ascii', 0, 4) === 'RIFF' &&
      b.toString('ascii', 8, 12) === 'WEBP'
  }
];

function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: 'comp3123-assignment2/employees',
        resource_type: 'image', unique_filename: true, use_filename: false,
        transformation: [
          {
            width: 500,
            height: 500,
            crop: 'limit'
          }
        ]
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    Readable.from([buffer]).pipe(stream);
  });
}

export async function savePicture(file) {
  if (!file) return {};
  if (!imageSignatures.some(type => type.mime === file.mimetype && type.check(file.buffer))) {
    throw new ApiError(400, 'Invalid image file');
  }
  const result = await uploadToCloudinary(file.buffer);
  return { profile_picture: result.secure_url, profile_picture_id: result.public_id };
}

export async function discardPicture(id) {
  if (!id) return;
  try {
    await cloudinary.uploader.destroy(id, { invalidate: true });
  } catch {
    log('employee_image_cleanup_failure');
  }
}