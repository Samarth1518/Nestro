import { v2 as cloudinary } from "cloudinary";

const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
const apiKey = process.env.CLOUDINARY_API_KEY;
const apiSecret = process.env.CLOUDINARY_API_SECRET;

if (!cloudName || !apiKey || !apiSecret) {
  console.warn(
    "[cloudinary] One or more Cloudinary env vars missing — uploads will fail."
  );
}

cloudinary.config({
  cloud_name: cloudName,
  api_key: apiKey,
  api_secret: apiSecret,
  secure: true,
});

export { cloudinary };

export type SignedUploadParams = {
  signature: string;
  timestamp: number;
  apiKey: string;
  cloudName: string;
  uploadPreset: string;
  folder: string;
};

export function signUpload(folder = "nestro/listings"): SignedUploadParams {
  const timestamp = Math.floor(Date.now() / 1000);
  const uploadPreset = process.env.CLOUDINARY_UPLOAD_PRESET ?? "nestro_listings";

  // Params being signed must match what the client sends in the upload form.
  // Cloudinary signs alphabetically-sorted key=value pairs joined by &.
  const signature = cloudinary.utils.api_sign_request(
    { folder, timestamp, upload_preset: uploadPreset },
    apiSecret!
  );

  return {
    signature,
    timestamp,
    apiKey: apiKey!,
    cloudName: cloudName!,
    uploadPreset,
    folder,
  };
}

export async function deleteCloudinaryAsset(publicId: string) {
  try {
    await cloudinary.uploader.destroy(publicId, { invalidate: true });
  } catch (err) {
    console.error("[cloudinary] destroy failed for", publicId, err);
  }
}
