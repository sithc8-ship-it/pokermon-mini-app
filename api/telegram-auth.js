import { createHmac, timingSafeEqual } from "node:crypto";

export function verifyTelegramUser(initData) {
  const token = process.env.TELEGRAM_BOT_TOKEN;

  if (!token || typeof initData !== "string") {
    throw new Error("Authentication unavailable.");
  }

  const params = new URLSearchParams(initData);
  const hash = params.get("hash");

  if (!hash || !/^[a-f0-9]{64}$/i.test(hash)) {
    throw new Error("Invalid Telegram authentication.");
  }

  params.delete("hash");
  params.sort();

  const dataCheckString = [...params.entries()]
    .map(([key, value]) => `${key}=${value}`)
    .join("\n");

  const secretKey = createHmac("sha256", "WebAppData")
    .update(token)
    .digest();

  const calculatedHash = createHmac("sha256", secretKey)
    .update(dataCheckString)
    .digest();

  if (!timingSafeEqual(calculatedHash, Buffer.from(hash, "hex"))) {
    throw new Error("Invalid Telegram signature.");
  }

  const authDate = Number(params.get("auth_date"));
  const now = Math.floor(Date.now() / 1000);

  if (
    !Number.isSafeInteger(authDate) ||
    authDate <= 0 ||
    authDate > now + 60 ||
    now - authDate > 3600
  ) {
    throw new Error("Session expired. Reopen Pokermon.");
  }

  const user = JSON.parse(params.get("user") || "null");

  if (!user || !Number.isSafeInteger(user.id) || user.id <= 0) {
    throw new Error("Telegram user not found.");
  }

  return user;
}

export default function handler(req, res) {
  res.status(404).json({ error: "Not found" });
}