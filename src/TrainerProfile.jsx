import { useEffect, useState } from "react";
import "./TrainerProfile.css";

export default function TrainerProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    async function loadProfile() {
      try {
        const initData = window.Telegram?.WebApp?.initData;

        if (!initData) {
          throw new Error(
            "Open Pokermon through Telegram to access your trainer profile."
          );
        }

        const response = await fetch("/api/trainer-profile", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ initData })
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Unable to load profile.");
        }

        setProfile(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  if (loading) {
    return <div className="trainer-notice">⚡ Loading trainer...</div>;
  }

  if (error) {
    return <div className="trainer-notice">{error}</div>;
  }

  const { player, cards, inventory } = profile;
  const progress = player.xp % 100;

  return (
    <div className="trainer-profile">

      <div className="trainer-header">
        <div className="trainer-avatar">⚡</div>

        <h2>{player.display_name}</h2>

        {player.username && (
          <p>@{player.username}</p>
        )}

        <div className="trainer-level">
          LEVEL {player.level} · {player.xp} XP
        </div>

        <div className="trainer-xp-bar">
          <div style={{ width: `${progress}%` }} />
        </div>

        <small>{100 - progress} XP until next level</small>
      </div>

      <div className="trainer-stats">
        <div className="trainer-stat">
          <strong>{player.wins}</strong>
          <span>WINS</span>
        </div>

        <div className="trainer-stat">
          <strong>{player.losses}</strong>
          <span>LOSSES</span>
        </div>

        <div className="trainer-stat">
          <strong>{cards.length}</strong>
          <span>CARDS</span>
        </div>
      </div>

      <div className="trainer-packs">
        <h3>🎁 UNOPENED PACKS</h3>
        <strong>{player.unopened_packs || 0}</strong>
        <p>Use /openpack in Telegram to open a pack.</p>
      </div>

      <h2 className="trainer-section-title">
        MY POKERMON
      </h2>

      {cards.length === 0 ? (
        <div className="trainer-notice">
          You haven't collected any Pokermon yet!
        </div>
      ) : (
        <div className="trainer-card-grid">
          {cards.map(card => {
            const owned = inventory.find(
              item => String(item.card_id) === String(card.id)
            );

            return (
              <button
                key={card.id}
                className="trainer-card"
                onClick={() => setSelectedCard(card)}
              >
                <img src={card.image} alt={card.name} />
                <span>{card.name}</span>

                {owned?.is_starter && (
                  <small>⚡ STARTER</small>
                )}
              </button>
            );
          })}
        </div>
      )}

      {selectedCard && (
        <div
          className="trainer-card-overlay"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="trainer-card-modal"
            onClick={e => e.stopPropagation()}
          >
            <button onClick={() => setSelectedCard(null)}>
              ✕
            </button>

            <img
              src={selectedCard.image}
              alt={selectedCard.name}
            />

            <h2>{selectedCard.name}</h2>
            <p>{selectedCard.summary}</p>
          </div>
        </div>
      )}

    </div>
  );
}