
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

const MOVE_EFFECTS = {
  "": {
    label: "None — Standard Damage",
    fields: [],
  },
  coin_flip_bonus: {
    label: "Coin Flip — Bonus Damage",
    fields: [
      ["coin_flips", "Number of Coin Flips", 2, 1, 10],
      ["heads_required", "Heads Required", 2, 1, 10],
      ["bonus_damage", "Bonus Damage", 10, 0, 10000],
    ],
  },
  coin_flip_recoil: {
    label: "Coin Flip — Self Damage",
    fields: [
      ["chance", "Success Chance (%)", 0.5, 0, 100, true],
      ["self_damage", "Self Damage on Failure", 4, 0, 10000],
    ],
  },
  damage_per_heads: {
    label: "Damage Per Heads",
    fields: [
      ["coin_flips", "Number of Coin Flips", 3, 1, 10],
      ["damage_per_head", "Damage Per Heads", 7, 0, 10000],
      ["all_heads_bonus", "All Heads Bonus", 0, 0, 10000],
    ],
  },
  coin_streak: {
    label: "Consecutive Heads",
    fields: [
      ["max_flips", "Maximum Coin Flips", 3, 1, 10],
      ["damage_per_head", "Damage Per Consecutive Heads", 6, 0, 10000],
    ],
  },
  energy_gain: {
    label: "Energy Gain",
    fields: [
      ["chance", "Activation Chance (%)", 0.5, 0, 100, true],
      ["energy_gain", "Energy Gained", 1, 1, 5],
    ],
  },
  energy_drain: {
    label: "Energy Drain",
    fields: [
      ["chance", "Activation Chance (%)", 0.5, 0, 100, true],
      ["energy_drain", "Energy Removed", 1, 1, 5],
    ],
  },
  heal: {
    label: "Heal HP",
    fields: [
      ["heal_amount", "HP Recovered", 8, 1, 10000],
    ],
  },
  shield: {
    label: "Shield — Block Next Attack Damage",
    fields: [
      ["chance", "Activation Chance (%)", 1, 0, 100, true],
    ],
  },
  confuse: {
    label: "Confuse Opponent",
    fields: [
      ["chance", "Activation Chance (%)", 0.25, 0, 100, true],
    ],
  },
  self_confuse: {
    label: "Confuse Self",
    fields: [
      ["chance", "Activation Chance (%)", 0.25, 0, 100, true],
    ],
  },
  paralyze: {
    label: "Paralyze Opponent",
    fields: [
      ["chance", "Activation Chance (%)", 0.1, 0, 100, true],
    ],
  },
  // POKERMON BURN: editor option
  burn: {
    label: "Burn Opponent (4 damage × 2 turns)",
    fields: [["chance", "Activation Chance (%)", 0.35, 0, 100, true]],
  },
  add_debt: {
    label: "Add Debt Counter",
    fields: [],
  },
  consume_debt: {
    label: "Consume Debt Counters",
    fields: [
      ["damage_per_debt", "Damage Per Debt Counter", 3, 1, 10000],
    ],
  },
  energy_scaling: {
    label: "Energy Scaling Damage",
    fields: [
      ["damage_per_energy", "Damage Per Energy Previously Spent", 2, 1, 10000],
      ["max_bonus", "Maximum Bonus Damage", 8, 1, 10000],
    ],
  },
};

const PASSIVE_EFFECTS = {
  skip_opponent_turn: {
    label: "Skip Opponent's Turn",
    fields: [
      ["chance", "Activation Chance (%)", 0.13, 0, 100, true],
    ],
  },
  revive: {
    label: "Revive Once After Defeat",
    fields: [
      ["revive_hp", "Revival HP", 10, 1, 10000],
    ],
  },
  damage_reduction: {
    label: "Reduce Incoming Damage",
    fields: [
      ["reduction", "Damage Reduction (%)", 0.05, 0, 100, true],
    ],
  },
};

const MOVE_FIELD_KEYS = [
  ...new Set(
    Object.values(MOVE_EFFECTS).flatMap(
      (effect) => effect.fields.map((field) => field[0])
    )
  ),
];

const PASSIVE_FIELD_KEYS = [
  ...new Set(
    Object.values(PASSIVE_EFFECTS).flatMap(
      (effect) => effect.fields.map((field) => field[0])
    )
  ),
];

export function getBattleForm(card = {}) {
  return {
    battle_enabled: card.battle_enabled ?? false,
    max_hp: card.max_hp ?? 100,
    element: card.element || "colorless",
    weakness: card.weakness || "",
    weakness_multiplier: card.weakness_multiplier ?? 1.15,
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

  function updatePassive(index, changes) {
    update(
      "passive_abilities",
      value.passive_abilities.map((ability, i) =>
        i === index ? { ...ability, ...changes } : ability
      )
    );
  }

  function changeMoveEffect(index, effect) {
    const next = { ...value.battle_moves[index] };

    for (const key of MOVE_FIELD_KEYS) {
      delete next[key];
    }

    delete next.effect;

    if (effect) {
      next.effect = effect;

      for (const [key, , initial] of MOVE_EFFECTS[effect].fields) {
        next[key] = initial;
      }
    }

    update(
      "battle_moves",
      value.battle_moves.map((move, i) =>
        i === index ? next : move
      )
    );
  }

  function changePassiveEffect(index, effect) {
    const next = { ...value.passive_abilities[index] };

    for (const key of PASSIVE_FIELD_KEYS) {
      delete next[key];
    }

    next.effect = effect;

    for (const [key, , initial] of PASSIVE_EFFECTS[effect].fields) {
      next[key] = initial;
    }

    update(
      "passive_abilities",
      value.passive_abilities.map((ability, i) =>
        i === index ? next : ability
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

  function addPassive() {
    update("passive_abilities", [
      ...value.passive_abilities,
      {
        name: "",
        effect: "skip_opponent_turn",
        chance: 0.13,
      },
    ]);
  }

  function numberField(
    label,
    current,
    change,
    min,
    max,
    step = 1
  ) {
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
            change(
              e.target.value === ""
                ? ""
                : Number(e.target.value)
            )
          }
        />
      </div>
    );
  }

  function effectFields(item, config, change) {
    if (!config) {
      return (
        <p style={{ color: "#ffb86c" }}>
          Unknown effect. Existing settings are preserved.
        </p>
      );
    }

    return config.fields.map(
      ([key, label, initial, min, max, percentage]) => {
        const current = item[key] ?? initial;

        const displayValue =
          current === ""
            ? ""
            : percentage
              ? Number((current * 100).toFixed(2))
              : current;

        const upperLimit =
          key === "heads_required"
            ? item.coin_flips || 1
            : max;

        return (
          <div key={key}>
            {numberField(
              label,
              displayValue,
              (v) => {
                const changes = {
                  [key]:
                    v === ""
                      ? ""
                      : percentage
                        ? v / 100
                        : v,
                };

                if (
                  key === "coin_flips" &&
                  item.effect === "coin_flip_bonus" &&
                  v !== ""
                ) {
                  changes.heads_required = Math.min(
                    item.heads_required ?? 1,
                    v
                  );
                }

                change(changes);
              },
              min,
              upperLimit,
              percentage ? 0.01 : 1
            )}
          </div>
        );
      }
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

  const hint = {
    color: "#c78aff",
    fontSize: "12px",
    margin: 0,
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
            onChange={(e) =>
              update("element", e.target.value)
            }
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
            onChange={(e) =>
              update("weakness", e.target.value)
            }
          >
            <option value="">None</option>

            {ELEMENTS.map((element) => (
              <option key={element} value={element}>
                {element}
              </option>
            ))}
          </select>

          {numberField(
            "Weakness Multiplier",
            value.weakness_multiplier,
            (v) => update("weakness_multiplier", v),
            1,
            5,
            0.01
          )}

          <p style={hint}>
            Standard balanced weakness multiplier: 1.15x
          </p>

          <h3 style={{ color: "#00eaff" }}>
            ⚡ Battle Moves
          </h3>

          <p style={hint}>
            Enter actual battle damage, not printed card damage.
            Changing battle stats may affect competitive balance.
          </p>

          {value.battle_moves.map((move, index) => (
            <div key={index} style={panel}>
              <h3 style={{ color: "#e8a0ff", margin: 0 }}>
                Move {index + 1}
              </h3>

              <label>Move Name</label>
              <input
                value={move.name}
                required
                onChange={(e) =>
                  updateMove(index, {
                    name: e.target.value,
                  })
                }
              />

              {numberField(
                "Base Damage",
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
                "Cooldown (Own Turns)",
                move.cooldown ?? 0,
                (v) => updateMove(index, { cooldown: v }),
                0,
                20
              )}

              <label>Special Effect</label>

              <select
                value={move.effect || ""}
                onChange={(e) =>
                  changeMoveEffect(index, e.target.value)
                }
              >
                {move.effect && !MOVE_EFFECTS[move.effect] && (
                  <option value={move.effect}>
                    Unknown: {move.effect}
                  </option>
                )}

                {Object.entries(MOVE_EFFECTS).map(
                  ([key, config]) => (
                    <option key={key} value={key}>
                      {config.label}
                    </option>
                  )
                )}
              </select>

              {effectFields(
                move,
                MOVE_EFFECTS[move.effect || ""],
                (changes) => updateMove(index, changes)
              )}

              {move.effect === "add_debt" && (
                <p style={hint}>
                  Adds one debt counter. Maximum: 3.
                </p>
              )}

              {move.effect === "consume_debt" && (
                <p style={hint}>
                  Consumes all accumulated debt counters
                  for bonus damage.
                </p>
              )}

              {move.effect === "confuse" && (
                <p style={hint}>
                  Confusion has a 25% chance to interrupt
                  the next attack and inflict 8 self damage.
                </p>
              )}

              {move.effect === "paralyze" && (
                <p style={hint}>
                  Causes the opponent to miss their next turn.
                </p>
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
                  updatePassive(index, {
                    name: e.target.value,
                  })
                }
              />

              <label>Passive Effect</label>

              <select
                value={ability.effect || ""}
                onChange={(e) =>
                  changePassiveEffect(index, e.target.value)
                }
                required
              >
                {!ability.effect && (
                  <option value="">Select an effect</option>
                )}

                {ability.effect &&
                  !PASSIVE_EFFECTS[ability.effect] && (
                    <option value={ability.effect}>
                      Unknown: {ability.effect}
                    </option>
                  )}

                {Object.entries(PASSIVE_EFFECTS).map(
                  ([key, config]) => (
                    <option key={key} value={key}>
                      {config.label}
                    </option>
                  )
                )}
              </select>

              {effectFields(
                ability,
                PASSIVE_EFFECTS[ability.effect],
                (changes) =>
                  updatePassive(index, changes)
              )}

              {ability.effect === "revive" && (
                <p style={hint}>
                  Activates once per battle when HP reaches zero.
                </p>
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
            onClick={addPassive}
          >
            + Add Passive Ability
          </button>
        </>
      )}
    </section>
  );
}
