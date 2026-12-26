# PDF Question Answering System

![PDF Question Answering System Preview](./assets/preview.svg)

> **Document AI (MINOR PROJECT 01)** · Part of the [BHOWMAVERSE](https://github.com/bhowmay-tech/bhowmaverse) Project Ecosystem by **Gagan Sai Sarva Bhowma**.

## Problem Statement

Finding exact answers inside long research papers, manuals, and lecture PDFs wastes hours of manual Ctrl+F scanning.

## Solution

Extracts raw text streams from uploaded PDF text or pasted documents, segments them into overlapping semantic chunks, ranks passages via TF-IDF cosine similarity, and extracts scored answer sentences with exact source citations.

## Key Features

- Raw PDF text-stream parser & plain-text ingestion
- Overlapping chunker with configurable window size
- TF-IDF cosine-similarity retriever with ranked citations
- Extractive sentence QA scoring & keyword highlighting
- Optional external LLM API hook via AI_API_KEY env var

## Architecture

```mermaid
flowchart LR
  UI["Interactive Web UI (HTML/CSS/JS)"] --> API["Node.js REST API (server.mjs)"]
  API --> ENGINE["Core Engine (src/engine.mjs)"]
  ENGINE --> DEMO["Deterministic Local Demo / Algorithmic Mode"]
  ENGINE -. Optional env key .-> EXT["External AI API (Optional)"]
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) for module responsibilities and extension points.

## Tech Stack

- **Node.js**
- **TF-IDF Retrieval**
- **PDF Stream Parsing**
- **REST API**
- **HTML/CSS/JS**

## Getting Started

### Prerequisites
- Node.js **18+** (zero external npm install required — runs natively using Node built-ins)

### Installation & Run

```bash
git clone https://github.com/bhowmay-tech/pdf-question-answering-system.git
cd pdf-question-answering-system
cp .env.example .env   # optional — demo/algorithmic mode works out of the box
npm start
```

Open **http://localhost:4101** in your browser.

### Run Automated Tests

```bash
npm test
```

## Environment Variables (Optional)

| Variable | Description | Default |
|---|---|---|
| `PORT` | HTTP server port | `4101` |
| `AI_API_KEY` | Optional external AI API key for enhanced synthesis | _(not set — local engine active)_ |

> Never commit `.env` files or API keys.

## License

MIT License — see [LICENSE](./LICENSE).
