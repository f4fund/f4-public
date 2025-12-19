import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID || "",
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY || "",
  },
});

const BUCKET_NAME = process.env.R2_BUCKET_NAME || "f4-public-decks";
const SIGNED_URL_EXPIRY = 3600; // 1 hour

/**
 * Generate a signed URL for an R2 object
 */
export async function getSignedR2Url(key: string): Promise<string> {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
  });

  return getSignedUrl(s3Client, command, { expiresIn: SIGNED_URL_EXPIRY });
}

/**
 * Generate signed URLs for all slides in a deck
 */
export async function getDeckSlideUrls(
  r2Prefix: string,
  slideCount: number
): Promise<string[]> {
  const urls: string[] = [];

  for (let i = 1; i <= slideCount; i++) {
    const key = `${r2Prefix}slide-${i.toString().padStart(3, "0")}.png`;
    const url = await getSignedR2Url(key);
    urls.push(url);
  }

  return urls;
}
