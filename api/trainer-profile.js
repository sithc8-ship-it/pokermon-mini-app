import { createClient } from "@supabase/supabase-js";
import { verifyTelegramUser } from "./telegram-auth.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Method not allowed."
    });
  }

  let user;

  try {
    user = verifyTelegramUser(req.body?.initData);
  } catch {
    return res.status(401).json({
      error: "Please reopen Pokermon through Telegram."
    });
  }

  try {
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_SECRET_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    const telegramId = String(user.id);

    const { data: player, error: playerError } =
      await supabase
        .from("pokermon_players")
        .upsert(
          {
            telegram_id: telegramId,
            username: user.username || null,
            display_name: [
              user.first_name,
              user.last_name
            ].filter(Boolean).join(" ")
          },
          { onConflict: "telegram_id" }
        )
        .select("*")
        .single();

    if (playerError) throw playerError;

    const { data: inventory, error: inventoryError } =
      await supabase
        .from("pokermon_inventory")
        .select("*")
        .eq("telegram_id", telegramId);

    if (inventoryError) throw inventoryError;

    let cards = [];

    if (inventory.length > 0) {
      const { data, error } = await supabase
        .from("cards")
        .select("*")
        .in(
          "id",
          inventory.map(item => item.card_id)
        );

      if (error) throw error;

      cards = data || [];
    }

    return res.status(200).json({
      player,
      inventory,
      cards
    });

  } catch (error) {
    console.error("Trainer profile:", error.message);

    return res.status(500).json({
      error: "Unable to load trainer profile."
    });
  }
}