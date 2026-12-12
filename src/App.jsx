import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";
import BattleEditor, { getBattleForm } from "./BattleEditor";
const CARDS_PER_PAGE = 12;
import TrainerProfile from "./TrainerProfile";

function BoltIcon({ className = "", gradientId = "bolt-grad" }) {
  return (
    <svg className={className} viewBox="0 0 28 32" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#c026ff" />
          <stop offset="55%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <path
        d="M11.5 2H23.5L15.2 12.2H24.5L9.2 30L12.6 17.8H4.5L11.5 2Z"
        fill={`url(#${gradientId})`}
      />
    </svg>
  );
}

function App() {
  const [cards, setCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCard, setSelectedCard] = useState(null);

  const [session, setSession] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [formName, setFormName] = useState("");
  const [formRarity, setFormRarity] = useState("Unassigned");
  const [formSummary, setFormSummary] = useState("");
  const [formAliases, setFormAliases] = useState("");
  const [formImage, setFormImage] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [savingCard, setSavingCard] = useState(false);
  const [formError, setFormError] = useState("");
const [battleForm, setBattleForm] = useState(getBattleForm());
const [activeTab, setActiveTab] = useState("gallery");
  const [manageMode, setManageMode] = useState(false);
  const [draggedId, setDraggedId] = useState(null);
  const [savingOrder, setSavingOrder] = useState(false);
  const [manageError, setManageError] = useState("");

  async function loadCards() {
    setLoadingCards(true);

    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .order("sort_order", { ascending: true, nullsFirst: false })
      .order("id", { ascending: true });

    if (error) {
      console.error(error);
      setManageError(error.message);
    } else {
      setCards(data || []);
    }

    setLoadingCards(false);
  }

  useEffect(() => {
    loadCards();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);

      if (!nextSession) {
        setManageMode(false);
        setShowFormModal(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor("#100b19");
      tg.setBackgroundColor("#100b19");
    } catch (err) {
      console.warn(err);
    }
  }, []);

  useEffect(() => {
    const backButton = window.Telegram?.WebApp?.BackButton;
    if (!backButton) return;

    function handleBack() {
      if (showFormModal) {
        setShowFormModal(false);
      } else if (showLoginModal) {
        setShowLoginModal(false);
      } else if (selectedCard) {
        setSelectedCard(null);
      } else if (manageMode) {
        setManageMode(false);
      }
    }

    if (showFormModal || showLoginModal || selectedCard || manageMode) {
      backButton.show();
      backButton.onClick(handleBack);
    } else {
      backButton.hide();
    }

    return () => {
      backButton.offClick(handleBack);
      backButton.hide();
    };
  }, [showFormModal, showLoginModal, selectedCard, manageMode]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if (!session) setShowLoginModal(true);
        else setManageMode((prev) => !prev);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [session]);

  const filteredCards = cards.filter((card) =>
    card.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(
    1,
    Math.ceil(filteredCards.length / CARDS_PER_PAGE)
  );

  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * CARDS_PER_PAGE;

  const paginatedCards = filteredCards.slice(
    startIndex,
    startIndex + CARDS_PER_PAGE
  );

  function handleSearchChange(value) {
    setSearch(value);
    setCurrentPage(1);
  }

  function goToPage(page) {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleLogin(e) {
    e.preventDefault();
    setAuthError("");
    setAuthLoading(true);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setAuthLoading(false);

    if (error) {
      setAuthError(error.message);
      return;
    }

    setEmail("");
    setPassword("");
    setShowLoginModal(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setManageMode(false);
  }
  function openAddModal() {
    setBattleForm(getBattleForm());
    setEditingCard(null);
    setFormName("");
    setFormRarity("Unassigned");
    setFormSummary("");
    setFormAliases("");
    setFormImage("");
    setImageFile(null);
    setFormError("");
    setShowFormModal(true);
  }

  function openEditModal(e, card) {
    setBattleForm(getBattleForm(card));
    e.stopPropagation();
    setEditingCard(card);
    setFormName(card.name || "");
    setFormRarity(card.rarity || "Unassigned");
    setFormSummary(card.summary || "");
    setFormAliases(card.aliases || "");
    setFormImage(card.image || "");
    setImageFile(null);
    setFormError("");
    setShowFormModal(true);
  }

  async function uploadCardImageIfSelected() {
    if (!imageFile) return formImage;

    const ext = imageFile.name.split(".").pop() || "png";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error } = await supabase.storage
      .from("card-images")
      .upload(safeName, imageFile, { upsert: false });

    if (error) throw new Error(error.message);

    const { data } = supabase.storage
      .from("card-images")
      .getPublicUrl(safeName);

    return data.publicUrl;
  }

  async function handleSaveCard(e) {
    e.preventDefault();

    if (!session || savingCard || savingOrder) return;

    setFormError("");
    setSavingCard(true);

    try {
      if (!formName.trim()) {
        throw new Error("Card name is required.");
      }

      const finalImageUrl = await uploadCardImageIfSelected();

      if (!finalImageUrl.trim()) {
        throw new Error("Please upload an image or enter its URL.");
      }

 if (battleForm.battle_enabled) {
  if (
    !Number.isInteger(battleForm.max_hp) ||
    battleForm.max_hp < 1
  ) {
    throw new Error("Enter valid maximum HP.");
  }

  if (battleForm.battle_moves.length === 0) {
    throw new Error("Add at least one battle move.");
  }

  for (const move of battleForm.battle_moves) {
    if (!move.name?.trim()) {
      throw new Error("Every battle move needs a name.");
    }

    if (
      !Number.isInteger(move.damage) ||
      move.damage < 0 ||
      !Number.isInteger(move.energy) ||
      move.energy < 0 ||
      move.energy > 5 ||
      !Number.isInteger(move.cooldown) ||
      move.cooldown < 0
    ) {
      throw new Error("Invalid battle move stats.");
    }
  }
}

const payload = {
  name: formName.trim(),
  rarity: formRarity.trim() || "Unassigned",
  summary: formSummary.trim(),
  aliases: formAliases.trim(),
  image: finalImageUrl.trim(),
  ...battleForm,
  max_hp: battleForm.max_hp || null,
  weakness: battleForm.weakness || null,
  weakness_multiplier: battleForm.weakness_multiplier || 1.5,
};
      if (editingCard) {
        const { data, error } = await supabase
          .from("cards")
          .update(payload)
          .eq("id", editingCard.id)
          .select()
          .single();

        if (error) throw error;

        setCards((prev) =>
          prev.map((card) =>
            card.id === editingCard.id ? data : card
          )
        );

        setSelectedCard((prev) =>
          prev?.id === editingCard.id ? data : prev
        );
      } else {
        const highestPosition = Math.max(
          0,
          ...cards.map((card) => Number(card.sort_order) || 0)
        );

        const { data, error } = await supabase
          .from("cards")
          .insert({
            ...payload,
            sort_order: highestPosition + 1,
          })
          .select()
          .single();

        if (error) throw error;

        setCards((prev) => [...prev, data]);
      }

      setShowFormModal(false);
    } catch (err) {
      setFormError(err.message || "Could not save card.");
    } finally {
      setSavingCard(false);
    }
  }

  async function handleDeleteCard(card) {
    if (!session || savingOrder || savingCard) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete ${card.name}?`
    );

    if (!confirmed) return;

    setManageError("");
    setSavingOrder(true);

    try {
      const { error } = await supabase
        .from("cards")
        .delete()
        .eq("id", card.id)
        .select("id")
        .single();

      if (error) throw error;

      setCards((prev) =>
        prev.filter((item) => item.id !== card.id)
      );

      setSelectedCard((prev) =>
        prev?.id === card.id ? null : prev
      );
    } catch (err) {
      setManageError(err.message || "Could not delete card.");
    } finally {
      setSavingOrder(false);
    }
  }

  async function saveCardOrder(nextCards) {
    if (!session || savingOrder || savingCard) return;

    setSavingOrder(true);
    setManageError("");

    try {
      const { error } = await supabase.rpc(
        "reorder_pokermon",
        {
          ordered_ids: nextCards.map((card) =>
            String(card.id)
          ),
        }
      );

      if (error) throw error;

      setCards(
        nextCards.map((card, index) => ({
          ...card,
          sort_order: index + 1,
        }))
      );
    } catch (err) {
      await loadCards();
      setManageError(err.message || "Could not save card order.");
    } finally {
      setSavingOrder(false);
    }
  }

  function moveCard(cardId, direction) {
    const index = cards.findIndex(
      (card) => card.id === cardId
    );

    const newIndex = index + direction;

    if (
      index < 0 ||
      newIndex < 0 ||
      newIndex >= cards.length
    ) return;

    const nextCards = [...cards];
    const [movedCard] = nextCards.splice(index, 1);

    nextCards.splice(newIndex, 0, movedCard);

    saveCardOrder(nextCards);
  }

  function moveToPosition(cardId) {
    if (savingOrder || savingCard) return;

    const currentIndex = cards.findIndex(
      (card) => card.id === cardId
    );

    if (currentIndex < 0) return;

    const answer = window.prompt(
      `Move card to position (1-${cards.length}):`,
      String(currentIndex + 1)
    );

    if (answer === null || !answer.trim()) return;

    const position = Number(answer);

    if (
      !Number.isInteger(position) ||
      position < 1 ||
      position > cards.length
    ) {
      setManageError("Please enter a valid card position.");
      return;
    }

    if (position === currentIndex + 1) return;

    const nextCards = [...cards];
    const [movedCard] = nextCards.splice(currentIndex, 1);

    nextCards.splice(position - 1, 0, movedCard);

    saveCardOrder(nextCards);
  }

  function handleDragStart(e, cardId) {
    if (!session || savingOrder || savingCard) {
      e.preventDefault();
      return;
    }

    setDraggedId(cardId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", String(cardId));
  }

  function handleDrop(e, targetId) {
    e.preventDefault();

    const sourceId =
      e.dataTransfer.getData("text/plain") ||
      String(draggedId ?? "");

    setDraggedId(null);

    if (
      !session ||
      savingOrder ||
      savingCard ||
      !sourceId ||
      sourceId === String(targetId)
    ) return;

    const fromIndex = cards.findIndex(
      (card) => String(card.id) === sourceId
    );

    const toIndex = cards.findIndex(
      (card) => card.id === targetId
    );

    if (fromIndex < 0 || toIndex < 0) return;

    const nextCards = [...cards];
    const [movedCard] = nextCards.splice(fromIndex, 1);

    nextCards.splice(toIndex, 0, movedCard);

    saveCardOrder(nextCards);
  }
  return (
    <div className="app">
      <div className="ambient-bolts" aria-hidden="true">
        <BoltIcon className="ambient-bolt bolt-top-left" gradientId="bolt-1" />
        <BoltIcon className="ambient-bolt bolt-mid-right" gradientId="bolt-2" />
        <BoltIcon className="ambient-bolt bolt-bottom-left" gradientId="bolt-3" />
      </div>

      <header className="header">
        <div className="logo">POKERMON</div>

        <div className="subtitle-row">
          <BoltIcon className="inline-bolt" gradientId="sub-l" />
          <span className="subtitle">THE DEGEN COLLECTION</span>
          <BoltIcon className="inline-bolt" gradientId="sub-r" />
        </div>

        {session && (
          <div className="admin-bar">
            <button
              className="btn-cyan"
              onClick={openAddModal}
              disabled={savingOrder || savingCard}
            >
              + Add Card
            </button>

            <button
              className="btn-cyan"
              onClick={() => setManageMode(!manageMode)}
            >
              {manageMode ? "View Collection" : "Manage Cards"}
            </button>

            <button
              className="btn-ghost"
              onClick={handleLogout}
            >
              Log Out
            </button>
          </div>
        )}
      </header>
<nav className="pokermon-tabs">
  <button
    type="button"
    className={activeTab === "gallery" ? "active" : ""}
    onClick={() => setActiveTab("gallery")}
  >
    🎴 Gallery
  </button>

  <button
    type="button"
    className={activeTab === "profile" ? "active" : ""}
    onClick={() => {
      setManageMode(false);
      setActiveTab("profile");
    }}
  >
    ⚡ My Profile
  </button>
</nav>
      {activeTab === "profile" && !manageMode && (
  <TrainerProfile />
)}

<main hidden={activeTab === "profile" && !manageMode}>
        <section className="intro">
          <h1>Collect. Degen.</h1>
          <p>A collection of legendary Pokermon.</p>
        </section>

        {loadingCards && (
          <div className="empty">Loading Pokermon...</div>
        )}

        {manageError && (
          <p className="form-error">{manageError}</p>
        )}

        {session && manageMode ? (
          <section>
            <h2 style={{ color: "#e8a0ff", textAlign: "center" }}>
              Manage Pokermon
            </h2>

            <p style={{ color: "#00eaff", textAlign: "center" }}>
              Drag cards to reorder or use the arrow buttons.
            </p>

            <p style={{ textAlign: "center", color: "#c78aff" }}>
              {cards.length} cards in collection
            </p>

            {savingOrder && (
              <p style={{ textAlign: "center", color: "#00eaff" }}>
                Saving changes...
              </p>
            )}

            {cards.map((card, index) => (
              <div
                key={card.id}
                draggable={!savingOrder && !savingCard}
                onDragStart={(e) => handleDragStart(e, card.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => handleDrop(e, card.id)}
                onDragEnd={() => setDraggedId(null)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "12px",
                  padding: "12px",
                  marginBottom: "12px",
                  border: "1px solid #7136a0",
                  borderRadius: "12px",
                  background: "#21132e",
                  opacity: draggedId === card.id ? 0.5 : 1,
                  cursor: "grab",
                }}
              >
                <span style={{ color: "#c78aff", fontSize: "20px" }}>
                  ☰
                </span>

                <span style={{ color: "#00eaff" }}>
                  #{index + 1}
                </span>

                <img
                  src={card.image}
                  alt={card.name}
                  draggable={false}
                  style={{
                    width: "65px",
                    height: "auto",
                    borderRadius: "6px",
                  }}
                />

                <div style={{ flex: 1, minWidth: "110px" }}>
                  <strong style={{ color: "#e8a0ff" }}>
                    {card.name}
                  </strong>

                  <div
                    style={{
                      color: "#00eaff",
                      fontSize: "12px",
                      marginTop: "5px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {card.aliases || "No custom aliases"}
                  </div>
                </div>

                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "6px",
                  }}
                >
                  <button
                    className="page-btn"
                    disabled={index === 0 || savingOrder || savingCard}
                    onClick={() => moveCard(card.id, -1)}
                  >
                    ↑
                  </button>

                  <button
                    className="page-btn"
                    disabled={
                      index === cards.length - 1 ||
                      savingOrder ||
                      savingCard
                    }
                    onClick={() => moveCard(card.id, 1)}
                  >
                    ↓
                  </button>

                  <button
                    className="page-btn"
                    disabled={savingOrder || savingCard}
                    onClick={() => moveToPosition(card.id)}
                  >
                    Move
                  </button>

                  <button
                    className="btn-cyan"
                    disabled={savingOrder || savingCard}
                    onClick={(e) => openEditModal(e, card)}
                  >
                    Edit
                  </button>

                  <button
                    className="btn-ghost"
                    disabled={savingOrder || savingCard}
                    onClick={() => handleDeleteCard(card)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </section>
        ) : (
          <>
            <div className="search">
              <input
                type="text"
                placeholder="Search Pokermon..."
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
              />
            </div>

            <div className="bolt-divider">
              <span className="bolt-line" />
              <BoltIcon className="divider-bolt" gradientId="divider" />
              <span className="bolt-line" />
            </div>

            {!loadingCards && filteredCards.length > 0 && (
              <div className="collection-meta">
                <span>
                  Showing {startIndex + 1}–
                  {Math.min(
                    startIndex + CARDS_PER_PAGE,
                    filteredCards.length
                  )} of {filteredCards.length}
                </span>

                <span>
                  Page {safePage} of {totalPages}
                </span>
              </div>
            )}

            <section className="gallery">
              {paginatedCards.map((card) => (
                <div
                  className="card"
                  key={card.id}
                  onClick={() => setSelectedCard(card)}
                >
                  <img src={card.image} alt={card.name} />

                  <h3>{card.name}</h3>

                  {card.rarity && card.rarity !== "Unassigned" && (
                    <span className="rarity-pill">
                      {card.rarity}
                    </span>
                  )}

                  {session && (
                    <button
                      className="edit-btn"
                      onClick={(e) => openEditModal(e, card)}
                    >
                      Edit
                    </button>
                  )}
                </div>
              ))}
            </section>

            {!loadingCards && filteredCards.length === 0 && (
              <div className="empty">
                <BoltIcon className="empty-bolt" gradientId="empty" />
                <h2>
                  {search ? "NO MATCHES FOUND" : "THE COLLECTION AWAITS"}
                </h2>
              </div>
            )}

            {filteredCards.length > CARDS_PER_PAGE && (
              <nav className="pagination">
                <button
                  className="page-btn"
                  disabled={safePage === 1}
                  onClick={() => goToPage(safePage - 1)}
                >
                  ← Prev
                </button>

                <div className="page-numbers">
                  {Array.from(
                    { length: totalPages },
                    (_, i) => i + 1
                  ).map((page) => (
                    <button
                      key={page}
                      className={`page-btn ${
                        page === safePage ? "active" : ""
                      }`}
                      onClick={() => goToPage(page)}
                    >
                      {page}
                    </button>
                  ))}
                </div>

                <button
                  className="page-btn"
                  disabled={safePage === totalPages}
                  onClick={() => goToPage(safePage + 1)}
                >
                  Next →
                </button>
              </nav>
            )}
          </>
        )}
      </main>

      {selectedCard && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedCard(null)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="btn-ghost"
              onClick={() => setSelectedCard(null)}
              style={{ alignSelf: "flex-end", marginBottom: "10px" }}
            >
              × Close
            </button>

            <div className="modal-body">
              <img
                src={selectedCard.image}
                alt={selectedCard.name}
                style={{ maxHeight: "78vh" }}
              />

              <div className="modal-info">
                <h2>{selectedCard.name}</h2>

                {selectedCard.rarity &&
                  selectedCard.rarity !== "Unassigned" && (
                    <p className="modal-rarity">
                      {selectedCard.rarity}
                    </p>
                  )}

                {selectedCard.summary && (
                  <p className="card-summary">
                    {selectedCard.summary}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {showLoginModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{ height: "auto" }}
          >
            <button
              className="btn-ghost"
              onClick={() => setShowLoginModal(false)}
            >
              × Close
            </button>

            <h2>Admin Login</h2>

            <form onSubmit={handleLogin}>
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {authError && (
                <p className="form-error">{authError}</p>
              )}

              <button
                type="submit"
                className="btn-cyan"
                disabled={authLoading}
                style={{ marginTop: "12px" }}
              >
                {authLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showFormModal && session && (
        <div
          className="modal-overlay"
          onClick={() => {
            if (!savingCard) setShowFormModal(false);
          }}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
            style={{
              height: "auto",
              justifyContent: "flex-start",
            }}
          >
            <button
              className="btn-ghost"
              disabled={savingCard}
              onClick={() => setShowFormModal(false)}
            >
              × Close
            </button>

            <h2>
              {editingCard
                ? `Edit ${editingCard.name}`
                : "Add New Pokermon"}
            </h2>

            <form
              onSubmit={handleSaveCard}
              style={{ display: "grid", gap: "12px" }}
            >
              <div>
                <label>Card Name</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label>Rarity</label>
                <input
                  type="text"
                  value={formRarity}
                  onChange={(e) => setFormRarity(e.target.value)}
                />
              </div>

              <div>
                <label style={{ color: "#00eaff" }}>
                  Telegram Trigger Names / Aliases
                </label>

                <input
                  type="text"
                  value={formAliases}
                  placeholder="name, nickname, username"
                  onChange={(e) => setFormAliases(e.target.value)}
                />

                <p
                  style={{
                    fontSize: "11px",
                    color: "#00eaff",
                    margin: "5px 0",
                  }}
                >
                  Separate each trigger with a comma.
                  The card name is already a trigger.
                </p>
              </div>

              <div>
                <label>Image Path or URL</label>
                <input
                  type="text"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                />
              </div>

              <div>
                <label>Or Upload Image</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setImageFile(e.target.files?.[0] || null)
                  }
                />
              </div>

              <div>
                <label>Card Summary</label>
                <textarea
                  rows="4"
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                />
              </div>
<BattleEditor
  value={battleForm}
  onChange={setBattleForm}
/>
              {formError && (
                <p className="form-error">{formError}</p>
              )}

              <button
                type="submit"
                className="btn-cyan"
                disabled={savingCard || savingOrder}
              >
                {savingCard
                  ? "Saving..."
                  : editingCard
                    ? "Save Changes"
                    : "Create Card"}
              </button>
            </form>
          </div>
        </div>
      )}

      <footer>
        <span>POKERMON © 2026 · MADE BY PICAITCHU</span>

        {!session && (
          <button
            className="stealth-admin-btn"
            onClick={() => setShowLoginModal(true)}
            title="Admin Access"
          >
            🔒
          </button>
        )}
      </footer>
    </div>
  );
}

export default App;
