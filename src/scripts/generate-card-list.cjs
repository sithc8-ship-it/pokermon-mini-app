
const fs = require("fs");
const path = require("path");

const cardsFolder = path.join(__dirname, "../public/cards");
const outputFile = path.join(__dirname, "../public/cards.json");

const files = fs.readdirSync(cardsFolder);

const cards = files
  .filter(file => /\.(png|jpe?g|webp|gif)$/i.test(file))
  .sort((a, b) =>
    a.localeCompare(b, undefined, { numeric: true })
  )
  .map((file, index) => ({
    id: index + 1,
    name: `Pokermon #${String(index + 1).padStart(3, "0")}`,
    image: `/cards/${file}`,
    rarity: "Unassigned",
    summary: ""
  }));

fs.writeFileSync(
  outputFile,
  JSON.stringify(cards, null, 2)
);

console.log(`Found ${cards.length} Pokermon cards!`);
