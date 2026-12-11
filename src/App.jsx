import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";
import "./App.css";

const CARDS_PER_PAGE = 12;

function BoltIcon({ className = "", gradientId = "pokermon-bolt-grad" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 28 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradientId} x1="2" y1="3" x2="25" y2="29" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#c026ff" />
          <stop offset="55%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#38bdf8" />
        </linearGradient>
      </defs>
      <path
        d="M11.5 2H23.5L15.2 12.2H24.5L9.2 30L12.6 17.8H4.5L11.5 2Z"
        fill={`url(#${gradientId})`}
        strokeLinejoin="round"
      />
    </svg>
  );
}

function App() {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCard, setSelectedCard] = useState(null);
  const [cards, setCards] = useState([]);
  const [loadingCards, setLoadingCards] = useState(true);

  // Admin auth & management states
  const [session, setSession] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  // Add / Edit form states
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingCard, setEditingCard] = useState(null);
  const [formName, setFormName] = useState("");
  const [formRarity, setFormRarity] = useState("Unassigned");
  const [formSummary, setFormSummary] = useState("");
  const [formImage, setFormImage] = useState("/cards/");
  const [imageFile, setImageFile] = useState(null);
  const [savingCard, setSavingCard] = useState(false);
  const [formError, setFormError] = useState("");

  async function loadCards() {
    setLoadingCards(true);
    const { data, error } = await supabase
      .from("cards")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Error loading cards from Supabase:", error);
    } else {
      setCards(data || []);
    }
    setLoadingCards(false);
  }

  // Initialize Telegram Mini App SDK
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    if (!tg) return;

    tg.ready();
    tg.expand();

    try {
      tg.setHeaderColor("#100b19");
      tg.setBackgroundColor("#100b19");
    } catch (err) {
      console.warn("Telegram theme color update skipped:", err);
    }
  }, []);

  // Sync Telegram native BackButton with open modals
  useEffect(() => {
    const tg = window.Telegram?.WebApp;
    const backButton = tg?.BackButton;
    if (!backButton) return;

    const hasOpenModal = Boolean(selectedCard || showLoginModal || showFormModal);

    function handleBack() {
      if (showFormModal) {
        setShowFormModal(false);
      } else if (showLoginModal) {
        setShowLoginModal(false);
      } else if (selectedCard) {
        setSelectedCard(null);
      }
    }

    if (hasOpenModal) {
      backButton.show();
      backButton.onClick(handleBack);
    } else {
      backButton.hide();
    }

    return () => {
      backButton.offClick(handleBack);
      backButton.hide();
    };
  }, [selectedCard, showLoginModal, showFormModal]);

  useEffect(() => {
    loadCards();

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "a") {
        e.preventDefault();
        if (!session) {
          setShowLoginModal(true);
        }
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [session]);

  const filteredCards = cards.filter((card) =>
    card.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredCards.length / CARDS_PER_PAGE));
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
    const clamped = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(clamped);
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
  }

  function openAddModal() {
    setEditingCard(null);
    setFormName("");
    setFormRarity("Unassigned");
    setFormSummary("");
    setFormImage("/cards/");
    setImageFile(null);
    setFormError("");
    setShowFormModal(true);
  }

  function openEditModal(e, card) {
    e.stopPropagation();
    setEditingCard(card);
    setFormName(card.name || "");
    setFormRarity(card.rarity || "Unassigned");
    setFormSummary(card.summary || "");
    setFormImage(card.image || "");
    setImageFile(null);
    setFormError("");
    setShowFormModal(true);
  }

  async function uploadCardImageIfSelected() {
    if (!imageFile) return formImage;

    const ext = imageFile.name.split(".").pop() || "png";
    const safeName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("card-images")
      .upload(safeName, imageFile, { upsert: false });

    if (uploadError) {
      throw new Error(`Image upload failed: ${uploadError.message}`);
    }

    const { data: publicUrlData } = supabase.storage
      .from("card-images")
      .getPublicUrl(safeName);

    return publicUrlData.publicUrl;
  }

  async function handleSaveCard(e) {
    e.preventDefault();
    setFormError("");

    if (!formName.trim()) {
      setFormError("Card name is required.");
      return;
    }

    setSavingCard(true);
    try {
      const finalImageUrl = await uploadCardImageIfSelected();

      if (!finalImageUrl.trim()) {
        throw new Error("Image path or uploaded file is required.");
      }

      const payload = {
        name: formName.trim(),
        rarity: formRarity.trim() || "Unassigned",
        summary: formSummary.trim(),
        image: finalImageUrl.trim(),
      };

      if (editingCard) {
        const { data, error } = await supabase
          .from("cards")
          .update(payload)
          .eq("id", editingCard.id)
          .select()
          .single();

        if (error) throw new Error(error.message);

        setCards((prev) =>
          prev.map((item) => (item.id === editingCard.id ? data : item))
        );
      } else {
        const { data, error } = await supabase
          .from("cards")
          .insert(payload)
          .select()
          .single();

        if (error) throw new Error(error.message);

        setCards((prev) => [...prev, data]);
      }

      setShowFormModal(false);
    } catch (err) {
      setFormError(err.message || "Could not save card.");
    } finally {
      setSavingCard(false);
    }
  }

  return (
    <div className="app">
      {/* Subtle ambient lightning bolts filling open background space */}
      <div className="ambient-bolts" aria-hidden="true">
        <BoltIcon className="ambient-bolt bolt-top-left" gradientId="bolt-grad-1" />
        <BoltIcon className="ambient-bolt bolt-mid-right" gradientId="bolt-grad-2" />
        <BoltIcon className="ambient-bolt bolt-bottom-left" gradientId="bolt-grad-3" />
      </div>

      <header className="header">
        <div className="logo">POKERMON</div>
        <div className="subtitle-row">
          <BoltIcon className="inline-bolt" gradientId="bolt-grad-sub-l" />
          <span className="subtitle">THE DEGEN COLLECTION</span>
          <BoltIcon className="inline-bolt" gradientId="bolt-grad-sub-r" />
        </div>

        {session && (
          <div className="admin-bar">
            <button type="button" className="btn-cyan" onClick={openAddModal}>
              + Add Card
            </button>
            <button type="button" className="btn-ghost" onClick={handleLogout}>
              Log Out ({session.user.email})
            </button>
          </div>
        )}
      </header>

      <main>
        <section className="intro">
          <h1>Collect. Discover. Degen.</h1>
          <p>A collection of legendary Pokermon.</p>
        </section>

        <div className="search">
          <input
            type="text"
            placeholder="Search Pokermon..."
            value={search}
            onChange={(e) => handleSearchChange(e.target.value)}
          />
        </div>

        <div className="bolt-divider" aria-hidden="true">
          <span className="bolt-line" />
          <BoltIcon className="divider-bolt" gradientId="bolt-grad-div" />
          <span className="bolt-line" />
        </div>

        {!loadingCards && filteredCards.length > 0 && (
          <div className="collection-meta">
            <span>
              Showing {startIndex + 1}–
              {Math.min(startIndex + CARDS_PER_PAGE, filteredCards.length)} of{" "}
              {filteredCards.length}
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
              key={card.id ?? card.name}
              onClick={() => setSelectedCard(card)}
            >
              <img src={card.image} alt={card.name} />
              <h3>{card.name}</h3>
              {card.rarity && card.rarity !== "Unassigned" && (
                <span className="rarity-pill">{card.rarity}</span>
              )}
              {session && (
                <button
                  type="button"
                  className="edit-btn"
                  onClick={(e) => openEditModal(e, card)}
                >
                  Edit
                </button>
              )}
            </div>
          ))}
        </section>

        {!loadingCards && filteredCards.length > CARDS_PER_PAGE && (
          <nav className="pagination" aria-label="Card pages">
            <button
              type="button"
              className="page-btn"
              disabled={safePage === 1}
              onClick={() => goToPage(safePage - 1)}
            >
              ← Prev
            </button>

            <div className="page-numbers">
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                (pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    className={`page-btn ${pageNum === safePage ? "active" : ""}`}
                    onClick={() => goToPage(pageNum)}
                  >
                    {pageNum}
                  </button>
                )
              )}
            </div>

            <button
              type="button"
              className="page-btn"
              disabled={safePage === totalPages}
              onClick={() => goToPage(safePage + 1)}
            >
              Next →
            </button>
          </nav>
        )}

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
                className="modal-close"
                onClick={() => setSelectedCard(null)}
              >
                ×
              </button>

              <div className="modal-body">
                <img src={selectedCard.image} alt={selectedCard.name} />

                <div className="modal-info">
                  <h2>{selectedCard.name}</h2>

                  {selectedCard.rarity && (
                    <p className="modal-rarity">
                      <strong>Rarity:</strong> {selectedCard.rarity}
                    </p>
                  )}

                  {selectedCard.summary && (
                    <p className="card-summary">{selectedCard.summary}</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {!loadingCards && cards.length === 0 && (
          <div className="empty">
            <BoltIcon className="empty-bolt" gradientId="bolt-grad-empty" />
            <h2>THE COLLECTION AWAITS</h2>
            <p>Your Pokermon will appear here.</p>
            <span>🎴 💜 🎰</span>
          </div>
        )}
      </main>

      {/* Admin Login Modal */}
      {showLoginModal && (
        <div
          className="modal-overlay"
          onClick={() => setShowLoginModal(false)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowLoginModal(false)}
            >
              ×
            </button>
            <h2>Admin Login</h2>
            <form onSubmit={handleLogin}>
              <div>
                <label>Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
              {authError && <p className="form-error">{authError}</p>}
              <button type="submit" className="btn-cyan" disabled={authLoading}>
                {authLoading ? "Signing in..." : "Sign In"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Card Modal */}
      {showFormModal && session && (
        <div
          className="modal-overlay"
          onClick={() => setShowFormModal(false)}
        >
          <div
            className="modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setShowFormModal(false)}
            >
              ×
            </button>
            <h2>{editingCard ? `Edit ${editingCard.name}` : "Add New Pokermon"}</h2>
            <form onSubmit={handleSaveCard}>
              <div>
                <label>Name</label>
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
                <label>Image Path or URL</label>
                <input
                  type="text"
                  value={formImage}
                  onChange={(e) => setFormImage(e.target.value)}
                />
              </div>
              <div>
                <label>Or Upload Image (card-images bucket)</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                />
              </div>
              <div>
                <label>Summary</label>
                <textarea
                  rows="4"
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                />
              </div>
              {formError && <p className="form-error">{formError}</p>}
              <button type="submit" className="btn-cyan" disabled={savingCard}>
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
            type="button"
            className="stealth-admin-btn"
            onClick={() => setShowLoginModal(true)}
            title="Admin Access (Ctrl+Shift+A)"
          >
            🔒
          </button>
        )}
      </footer>
    </div>
  );
}

export default App;