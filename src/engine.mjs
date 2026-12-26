const STOP = new Set(['the','is','a','an','of','to','in','and','for','on','with','as','by','at','that','this','are','be','or','it','from','was','were','which','what','how','why','when','where','who','can','do','does']);
export function tokenize(text) {
  return String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter((t) => t.length > 1 && !STOP.has(t));
}
export function extractTextFromPdfBuffer(rawText) {
  const str = String(rawText || '');
  if (!str.startsWith('%PDF')) return str;
  const matches = [...str.matchAll(/\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g)].map((m) => m[1]);
  const arrMatches = [...str.matchAll(/\[(.*?)\]\s*TJ/gs)].flatMap((m) => [...m[1].matchAll(/\(([^()]*)\)/g)].map((x) => x[1]));
  const combined = [...matches, ...arrMatches].join(' ').replace(/\\n/g, '\n').trim();
  return combined || str.replace(/[^\x20-\x7E\n]/g, ' ').replace(/\s+/g, ' ').trim();
}
export function chunkDocument(text, size = 48, overlap = 12) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const step = Math.max(1, size - overlap);
  const chunks = [];
  for (let i = 0; i < words.length; i += step) {
    chunks.push({ id: chunks.length + 1, text: words.slice(i, i + size).join(' '), startWord: i });
    if (i + size >= words.length) break;
  }
  return chunks;
}
function tf(tokens) {
  const m = new Map();
  for (const t of tokens) m.set(t, (m.get(t) || 0) + 1);
  for (const [k, v] of m) m.set(k, v / Math.max(1, tokens.length));
  return m;
}
export function answerQuestion(documentText, question, topK = 3) {
  if (!documentText?.trim()) throw new Error('Document text is required');
  if (!question?.trim()) throw new Error('Question is required');
  const cleaned = extractTextFromPdfBuffer(documentText);
  const chunks = chunkDocument(cleaned);
  const qTokens = tokenize(question);
  const docs = chunks.map((c) => ({ ...c, tokens: tokenize(c.text) }));
  const df = new Map();
  for (const d of docs) for (const u of new Set(d.tokens)) df.set(u, (df.get(u) || 0) + 1);
  const idf = (t) => Math.log((docs.length + 1) / ((df.get(t) || 0) + 1)) + 1;
  const qVec = tf(qTokens);
  const scored = docs.map((d) => {
    const dVec = tf(d.tokens);
    let dot = 0, qn = 0, dn = 0;
    for (const [t, w] of qVec) { const ww = w * idf(t); qn += ww * ww; if (dVec.has(t)) dot += ww * (dVec.get(t) * idf(t)); }
    for (const [t, w] of dVec) { const ww = w * idf(t); dn += ww * ww; }
    const score = qn && dn ? dot / (Math.sqrt(qn) * Math.sqrt(dn)) : 0;
    return { id: d.id, text: d.text, score: Number(score.toFixed(4)) };
  }).sort((a, b) => b.score - a.score).slice(0, topK);

  const sentences = cleaned.split(/(?<=[.!?])\s+/).filter(Boolean);
  const bestSentence = sentences.map((s) => {
    const st = new Set(tokenize(s));
    const overlapCount = qTokens.filter((t) => st.has(t)).length;
    return { sentence: s, score: overlapCount / Math.max(1, qTokens.length) };
  }).sort((a, b) => b.score - a.score)[0];

  return {
    question,
    answer: bestSentence?.score > 0 ? bestSentence.sentence : 'No strong exact match found in the provided document.',
    confidence: Number(((bestSentence?.score || 0) * 100).toFixed(1)),
    chunkCount: chunks.length,
    citations: scored,
  };
}
export const SAMPLE_DOC = `BHOWMAVERSE Architecture Handbook. Our spatial web platform uses React Three Fiber, Three.js, and GSAP timelines to orchestrate smooth spline camera transitions across five obsidian dimensions. Derma Safe is an AI-powered cosmetic ingredient intelligence tool launched on Vercel that evaluates skin and hair safety compatibility. Dream2Reality AI converts raw product ideas into structured engineering roadmaps, system architecture blueprints, and iterative sprint plans. For offline reliability, the retrieval engine segments uploaded documents into overlapping 48-word chunks and ranks passages using TF-IDF cosine similarity without requiring external API keys.`;
