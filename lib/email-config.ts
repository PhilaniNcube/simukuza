export const EMAIL_FROM_NAME = process.env.EMAIL_FROM_NAME?.trim() || "Simukuza";

export const EMAIL_FROM_ADDRESS =
  process.env.EMAIL_FROM_ADDRESS?.trim() || "info@simukuza.co.zw";

/**
 * RFC 5322 `From` header used by the Resend SDK. Defaults to
 * `Simukuza <info@simukuza.co.zw>` when EMAIL_FROM is not set.
 */
export const EMAIL_FROM =
  process.env.EMAIL_FROM?.trim() ||
  `${EMAIL_FROM_NAME} <${EMAIL_FROM_ADDRESS}>`;
