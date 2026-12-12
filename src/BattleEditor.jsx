const ELEMENTS = [
  "colorless",
  "fire",
  "water",
  "electric",
  "grass",
  "fighting",
  "psychic",
  "dark",
  "metal",
  "dragon",
  "fairy",
];

export function getBattleForm(card = {}) {
  return {
    battle_enabled: card.battle_enabled ?? false,
    max_hp: card.max_hp ?? 100,
    element: card.element || "colorless",
    weakness: card.weakness || "",
    weakness_multiplier: card.weakness_multiplier ?? 1.5,
    battle_moves: card.battle_moves || [],
    passive_abilities: card.passive_abilities || [],
  };
}

export default function BattleEditor({ value, onChange }) {
  function update(key, nextValue) {
    onChange({
      ...value,
      [key]: nextValue,
    });
  }

  function updateMove(index, changes) {
    update(
      "battle_moves",
      value.battle_moves.map((move, i) =>
        i === index ? { ...move, ...changes } : move
      )
    );
  }

  function addMove() {
    update("battle_moves", [
      ...value.battle_moves,
      {
        name: "",
        damage: 10,
        energy: 1,
        cooldown: 0,
      },
    ]);
  }

  function numberField(label, current, change, min, max, step = 1) {
    return (
      <div>
        <label>{label}</label>
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={current ?? ""}
          required
          onChange={(e) =>
            change(e.target.value === "" ? "" : Number(e.target.value))
          }
        />
      </div>
    );
  }

  const panel = {
    border: "1px solid #7136a0",
    borderRadius: "12px",
    padding: "14px",
    background: "#21132e",
    display: "grid",
    gap: "12px",
    minWidth: 0,
  };

  return (
    <section style={panel}>
      <h2 style={{ color: "#e8a0ff", margin: 0 }}>
        ⚔️ Battle Configuration
      </h2>

      <label style={{ color: "#00eaff" }}>
        <input
          type="checkbox"
          style={{ width: "auto", marginRight: "8px" }}
          checked={value.battle_enabled}
          onChange={(e) =>
            update("battle_enabled", e.target.checked)
          }
        />
        Enable battles and pack drops
      </label>

      {value.battle_enabled && (
        <>
          {numberField(
            "Maximum HP",
            value.max_hp,
            (v) => update("max_hp", v),
            1,
            10000
          )}

          <label>Element</label>
          <select
            value={value.element}
            onChange={(e) => update("element", e.target.value)}
          >
            {ELEMENTS.map((element) => (
              <option key={element} value={element}>
                {element}
              </option>
            ))}
          </select>

          <label>Weakness</label>
          <select
            value={value.weakness}
            onChange={(e) => update("weakness", e.target.value)}
          >
            <option value="">None</option>
            {ELEMENTS.map((element) => (
              <option key={element} value={element}>
                {element}
              </option>
            ))}
          </select>

          {numberField(
            "Weakness multiplier",
            value.weakness_multiplier,
            (v) => update("weakness_multiplier", v),
            1,
            5,
            0.1
          )}

          <h3 style={{ color: "#00eaff" }}>
            ⚡ Battle Moves
          </h3>

          <p style={{ color: "#c78aff", fontSize: "12px" }}>
            Enter actual battle damage, not printed card damage.
          </p>

          {value.battle_moves.map((move, index) => (
            <div key={index} style={panel}>
              <h3 style={{ color: "#e8a0ff" }}>
                Move {index + 1}
              </h3>

              <label>Move Name</label>
              <input
                value={move.name}
                required
                onChange={(e) =>
                  updateMove(index, { name: e.target.value })
                }
              />

              {numberField(
                "Damage",
                move.damage,
                (v) => updateMove(index, { damage: v }),
                0,
                10000
              )}

              {numberField(
                "Energy Cost",
                move.energy,
                (v) => updateMove(index, { energy: v }),
                0,
                5
              )}

              {numberField(
                "Cooldown (own turns)",
                move.cooldown,
                (v) => updateMove(index, { cooldown: v }),
                0,
                20
              )}

              <label>Special Effect</label>
              <select
                value={move.effect || ""}
                onChange={(e) => {
                  const effect = e.target.value;

                  updateMove(index, {
                    effect,
                    ...(effect === "coin_flip_bonus"
                      ? {
                          coin_flips: 2,
                          heads_required: 2,
                          bonus_damage: 18,
                        }
                      : {}),
                    ...(effect === "coin_flip_recoil"
                      ? {
                          chance: 0.5,
                          self_damage: 9,
                        }
                      : {}),
                  });
                }}
              >
                <option value="">None</option>
                <option value="coin_flip_bonus">
                  Coin Flip — Bonus Damage
                </option>
                <option value="coin_flip_recoil">
                  Coin Flip — Self Damage
                </option>
              </select>

              {move.effect === "coin_flip_bonus" && (
                <>
                  {numberField(
                    "Number of Coin Flips",
                    move.coin_flips,
                    (v) =>
                      updateMove(index, {
                        coin_flips: v,
                        heads_required: Math.min(
                          move.heads_required,
                          v
                        ),
                      }),
                    1,
                    10
                  )}

                  {numberField(
                    "Heads Required",
                    move.heads_required,
                    (v) =>
                      updateMove(index, { heads_required: v }),
                    1,
                    move.coin_flips || 1
                  )}

                  {numberField(
                    "Bonus Damage",
                    move.bonus_damage,
                    (v) =>
                      updateMove(index, { bonus_damage: v }),
                    0,
                    10000
                  )}
                </>
              )}

              {move.effect === "coin_flip_recoil" && (
                <>
                  {numberField(
                    "Success Chance (%)",
                    Math.round((move.chance ?? 0.5) * 100),
                    (v) =>
                      updateMove(index, { chance: v / 100 }),
                    0,
                    100
                  )}

                  {numberField(
                    "Self Damage on Failure",
                    move.self_damage,
                    (v) =>
                      updateMove(index, { self_damage: v }),
                    0,
                    10000
                  )}
                </>
              )}

              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  update(
                    "battle_moves",
                    value.battle_moves.filter(
                      (_, i) => i !== index
                    )
                  )
                }
              >
                Remove Move
              </button>
            </div>
          ))}

          <button
            type="button"
            className="btn-cyan"
            onClick={addMove}
          >
            + Add Battle Move
          </button>

          <h3 style={{ color: "#e8a0ff" }}>
            ✨ Passive Abilities
          </h3>

          {value.passive_abilities.map((ability, index) => (
            <div key={index} style={panel}>
              <label>Ability Name</label>
              <input
                value={ability.name}
                required
                onChange={(e) =>
                  update(
                    "passive_abilities",
                    value.passive_abilities.map((a, i) =>
                      i === index
                        ? { ...a, name: e.target.value }
                        : a
                    )
                  )
                }
              />

              <label>Effect: Skip Opponent's Turn</label>

              {numberField(
                "Activation Chance (%)",
                Math.round((ability.chance ?? 0.3) * 100),
                (v) =>
                  update(
                    "passive_abilities",
                    value.passive_abilities.map((a, i) =>
                      i === index
                        ? { ...a, chance: v / 100 }
                        : a
                    )
                  ),
                0,
                100
              )}

              <button
                type="button"
                className="btn-ghost"
                onClick={() =>
                  update(
                    "passive_abilities",
                    value.passive_abilities.filter(
                      (_, i) => i !== index
                    )
                  )
                }
              >
                Remove Ability
              </button>
            </div>
          ))}

          <button
            type="button"
            className="btn-cyan"
            onClick={() =>
              update("passive_abilities", [
                ...value.passive_abilities,
                {
                  name: "",
                  effect: "skip_opponent_turn",
                  chance: 0.3,
                },
              ])
            }
          >
            + Add Passive Ability
          </button>
        </>
      )}
    </section>
  );
}
