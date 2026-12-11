const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const envPath = path.join(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf8");
  for (const line of envContent.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const value = trimmed.slice(eqIndex + 1).trim().replace(/^["']|["']$/g, "");
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SECRET_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_PUBLISHABLE_KEY in .env.local");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);
const cardsJsonPath = path.join(__dirname, "../public/cards.json");

async function importCards() {
  const cards = JSON.parse(fs.readFileSync(cardsJsonPath, "utf8"));

  const rowsToInsert = cards.map((card) => ({
    name: card.name,
    image: card.image,
    rarity: card.rarity || "Unassigned",
    summary: card.summary || "",
  }));

  const { data, error } = await supabase
    .from("cards")
    .insert(rowsToInsert)
    .select();

  if (error) {
    console.error("Import failed:", error);
    process.exit(1);
  }

  console.log(`Successfully imported ${data.length} cards into Supabase!`);
}

importCards();