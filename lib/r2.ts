import "server-only";

import { AwsClient } from "aws4fetch";

function getR2Config() {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  const bucket = process.env.R2_BUCKET_NAME;

  if (!accountId || !accessKeyId || !secretAccessKey || !bucket) {
    throw new Error(
      "Cloudflare R2 is not configured. Set R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY and R2_BUCKET_NAME."
    );
  }

  return {
    bucket,
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    client: new AwsClient({
      accessKeyId,
      secretAccessKey,
      service: "s3",
      region: "auto",
    }),
  };
}

function encodeKey(key: string) {
  return key
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export async function uploadObject({
  key,
  body,
  contentType,
}: {
  key: string;
  body: Uint8Array;
  contentType?: string;
}) {
  const { bucket, endpoint, client } = getR2Config();

  const response = await client.fetch(
    `${endpoint}/${encodeURIComponent(bucket)}/${encodeKey(key)}`,
    {
      method: "PUT",
      headers: contentType ? { "Content-Type": contentType } : undefined,
      body: body as BodyInit,
    }
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare R2 upload failed (${response.status})${detail ? `: ${detail}` : ""}`
    );
  }

  return key;
}

export async function deleteObject(key: string) {
  const { bucket, endpoint, client } = getR2Config();

  const response = await client.fetch(
    `${endpoint}/${encodeURIComponent(bucket)}/${encodeKey(key)}`,
    {
      method: "DELETE",
    }
  );

  if (!response.ok && response.status !== 404) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `Cloudflare R2 delete failed (${response.status})${detail ? `: ${detail}` : ""}`
    );
  }
}
