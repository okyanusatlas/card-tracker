import { useState, useEffect, useRef } from 'react'

const SUITS = [
  { name: 'Spades', symbol: '♠', color: 'black' },
  { name: 'Hearts', symbol: '♥', color: 'red' },
  { name: 'Diamonds', symbol: '♦', color: 'red' },
  { name: 'Clubs', symbol: '♣', color: 'black' },
]

const RANKS = ['A', 'K', 'Q', 'J', '10', '9', '8', '7', '6', '5', '4', '3', '2']

const cardKey = (suitName, rank) => `${suitName}-${rank}`

function ConfirmModal({ open, title, message, confirmLabel, cancelLabel, onConfirm, onCancel }) {
  const cancelRef = useRef(null)

  useEffect(() => {
    if (!open) return
    const handler = (e) => {
      if (e.key === 'Escape') onCancel()
    }
    window.addEventListener('keydown', handler)
    cancelRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', handler)
      document.body.style.overflow = prevOverflow
    }
  }, [open, onCancel])

  if (!open) return null

  return (
    <div className="modal-backdrop" onClick={onCancel} role="presentation">
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        <h3 id="modal-title" className="modal-title">{title}</h3>
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          <button ref={cancelRef} className="modal-btn modal-cancel" onClick={onCancel}>
            {cancelLabel}
          </button>
          <button className="modal-btn modal-confirm" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

const PLAYED_EXPANDED_KEY = 'cardTracker.playedExpanded'

export default function App() {
  const [playedCards, setPlayedCards] = useState([])
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [playedExpanded, setPlayedExpanded] = useState(() => {
    if (typeof window === 'undefined') return true
    const stored = window.localStorage.getItem(PLAYED_EXPANDED_KEY)
    return stored === null ? true : stored === 'true'
  })

  const togglePlayed = () => {
    setPlayedExpanded(prev => {
      const next = !prev
      try { window.localStorage.setItem(PLAYED_EXPANDED_KEY, String(next)) } catch {}
      return next
    })
  }

  const playedKeys = new Set(playedCards.map(c => cardKey(c.suitName, c.rank)))

  const playCard = (suit, rank) => {
    const key = cardKey(suit.name, rank)
    if (playedKeys.has(key)) return
    setPlayedCards(prev => [
      ...prev,
      {
        suitName: suit.name,
        symbol: suit.symbol,
        color: suit.color,
        rank,
        order: prev.length + 1,
      },
    ])
  }

  const unplayCard = (suitName, rank) => {
    setPlayedCards(prev =>
      prev
        .filter(c => !(c.suitName === suitName && c.rank === rank))
        .map((c, i) => ({ ...c, order: i + 1 })),
    )
  }

  const requestReset = () => {
    if (playedCards.length === 0) return
    setConfirmOpen(true)
  }

  const confirmReset = () => {
    setPlayedCards([])
    setConfirmOpen(false)
  }

  const playedBySuit = (suitName) =>
    playedCards.filter(c => c.suitName === suitName).length

  return (
    <div className="app">
      <header className="header">
        <div className="header-inner">
          <h1>♠ ♥ Card Tracker ♦ ♣</h1>
          <div className="stats">
            <span className="counter">
              Played: <strong>{playedCards.length}</strong> / 52
            </span>
            <button
              onClick={requestReset}
              className="reset-btn"
              disabled={playedCards.length === 0}
            >
              Reset
            </button>
          </div>
        </div>
      </header>

      <section className="top-section">
        <div className="section-inner">
          <div className="section-header">
            <h2>All Cards</h2>
            <span className="hint">Tap a card to mark it as played</span>
          </div>
          <div className="card-grid">
            {SUITS.map(suit => {
              const count = playedBySuit(suit.name)
              const complete = count === RANKS.length
              return (
                <div key={suit.name} className="suit-row">
                  <div className={`suit-label ${suit.color} ${complete ? 'complete' : ''}`}>
                    <span className="suit-symbol">{suit.symbol}</span>
                    <span className="suit-name">{suit.name}</span>
                    <span className="suit-count">{count}/13</span>
                  </div>
                  <div className="cards-in-row">
                    {RANKS.map(rank => {
                      const isPlayed = playedKeys.has(cardKey(suit.name, rank))
                      return (
                        <button
                          key={rank}
                          onClick={() => playCard(suit, rank)}
                          disabled={isPlayed}
                          className={`card ${suit.color} ${isPlayed ? 'played' : ''}`}
                          aria-label={`${rank} of ${suit.name}${isPlayed ? ' (already played)' : ''}`}
                        >
                          <span className="card-rank">{rank}</span>
                          <span className="card-suit">{suit.symbol}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      <section className={`bottom-section ${playedExpanded ? '' : 'collapsed'}`}>
        <div className="section-inner">
          <button
            className="section-toggle"
            onClick={togglePlayed}
            aria-expanded={playedExpanded}
            aria-controls="played-grid"
          >
            <span className="section-title">
              <svg
                className="chevron"
                width="11"
                height="11"
                viewBox="0 0 11 11"
                aria-hidden="true"
              >
                <path
                  d="M2.5 4 L5.5 7 L8.5 4"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h2>Played Cards ({playedCards.length})</h2>
            </span>
            <span className="hint">
              {playedExpanded ? 'Tap a card to undo' : 'Tap to expand'}
            </span>
          </button>
          <div id="played-grid" className="played-grid">
            {playedCards.length === 0 ? (
              <p className="empty">No cards played yet.</p>
            ) : (
              playedCards.map(card => (
                <button
                  key={cardKey(card.suitName, card.rank)}
                  onClick={() => unplayCard(card.suitName, card.rank)}
                  className={`card played-card ${card.color}`}
                  aria-label={`Undo ${card.rank} of ${card.suitName}`}
                >
                  <span className="card-order">#{card.order}</span>
                  <span className="card-rank">{card.rank}</span>
                  <span className="card-suit">{card.symbol}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </section>

      <ConfirmModal
        open={confirmOpen}
        title="Reset all cards?"
        message="This will clear every played card. This action cannot be undone."
        confirmLabel="Reset"
        cancelLabel="Cancel"
        onConfirm={confirmReset}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}
