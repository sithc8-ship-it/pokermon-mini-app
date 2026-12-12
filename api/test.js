export default async function handler(req, res) {
  try {
    await import("@supabase/supabase-js");
  } catch (error) {
    return res.status(500).json({
      failed: "Supabase import",
      error: error.message
    });
  }

  try {
    await import("./telegram-auth.js");
  } catch (error) {
    return res.status(500).json({
      failed: "Telegram auth import",
      error: error.message
    });
  }

  return res.status(200).json({
    success: true,
    message: "Both imports work!"
  });
}