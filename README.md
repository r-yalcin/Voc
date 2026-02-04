# LUXICON

> **"Write it. Hear it. Own it."**

Premium vocabulary learning platform with cinematic design, multiple learning modes, and spaced repetition.

A **RAY Group** project (ray-group.eu) — Verantwortlich: Rezan Yalçin

---

## Features

- 🎬 **Cinematic Intro** — Liquid glass particle effects with WebGL canvas
- 📚 **Multiple Learning Modes**:
  - **Focus Cards** — One card at a time with full details
  - **Cinematic List** — Scrollable list with spotlight effect
  - **Copy Training** — Practice by typing (with ghost text and scoring)
  - **Listening Mode** — Listen and type what you hear
- 🔊 **Text-to-Speech** — Voice selection, speed, pitch, volume controls
- 🔤 **Letter-by-Letter Spelling** — Visual sync with audio
- 📈 **Spaced Repetition (SM-2)** — Intelligent review scheduling
- 📂 **Import/Export** — CSV, TSV, and JSON support with templates
- 💾 **Local-First Storage** — IndexedDB via Dexie (works offline)
- ♿ **Accessible** — Keyboard navigation, screen reader support, reduced motion

---

## Quick Start

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Run production build
pnpm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Tech Stack

| Category | Technology |
|----------|------------|
| Framework | Next.js 15 (App Router) |
| Language | TypeScript (strict mode) |
| Styling | TailwindCSS 4 + CSS Variables |
| Motion | Framer Motion 11 |
| State | Zustand |
| Validation | Zod |
| CSV Parsing | PapaParse |
| Database | Dexie (IndexedDB) |
| Icons | Lucide React |

---

## Project Structure

```
luxicon/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Landing (intro)
│   ├── globals.css         # Design tokens
│   └── (app)/              # App routes
│       ├── decks/          # Deck management
│       ├── import/         # Import flow
│       └── settings/       # User settings
├── components/
│   ├── ui/                 # Base UI (Button, Card, Modal...)
│   ├── intro/              # Cinematic intro
│   ├── learning/           # Learning modes
│   ├── import/             # Import components
│   ├── tts/                # Text-to-speech
│   └── layout/             # Header, Footer
├── lib/
│   ├── db/                 # Dexie database
│   ├── import/             # CSV/JSON parsing
│   ├── srs/                # SM-2 algorithm
│   └── utils.ts            # Utilities
├── stores/                 # Zustand stores
└── types/                  # TypeScript definitions
```

---

## Import Formats

### CSV Format

```csv
term,translation,pronunciation,example,notes,tags
ephemeral,vorübergehend,/ɪˈfɛm(ə)rəl/,"The ephemeral beauty of cherry blossoms",From Greek,adjective;advanced
```

### JSON Format

```json
{
  "version": "1.0",
  "deck": {
    "name": "My Vocabulary Deck",
    "languageFrom": "en",
    "languageTo": "de"
  },
  "cards": [
    {
      "term": "ephemeral",
      "translation": "vorübergehend",
      "pronunciation": "/ɪˈfɛm(ə)rəl/",
      "example": "The ephemeral beauty of cherry blossoms",
      "tags": ["adjective", "advanced"]
    }
  ]
}
```

---

## Keyboard Shortcuts

### Focus Card Mode

| Key | Action |
|-----|--------|
| ← / → | Navigate cards |
| Space | Speak term |
| S | Spell term |
| R | Repeat (speak translation) |
| D | Mark as difficult |

---

## Accessibility

- Full keyboard navigation
- Screen reader ARIA labels
- `prefers-reduced-motion` support
- Low GPU mode for performance
- Minimum 4.5:1 color contrast

---

## License

Proprietary — RAY Group

---

Built with ❤️ by RAY Group
