"""
Vector Service — FAISS-based tender recommendation engine.
"""
import json
import numpy as np
from typing import List, Dict, Any

# Fallback if sentence-transformers not available
try:
    from sentence_transformers import SentenceTransformer
    _model = SentenceTransformer("all-MiniLM-L6-v2")
    USE_ST = True
except Exception:
    USE_ST = False

try:
    import faiss
    USE_FAISS = True
except Exception:
    USE_FAISS = False


def _embed_text(text: str) -> np.ndarray:
    """Get embedding for text."""
    if USE_ST:
        return _model.encode([text])[0].astype("float32")
    # Fallback: simple TF-IDF-like hash embedding
    words = text.lower().split()
    vec = np.zeros(384, dtype="float32")
    for i, w in enumerate(words[:100]):
        idx = hash(w) % 384
        vec[idx] += 1.0 / (i + 1)
    norm = np.linalg.norm(vec)
    return vec / norm if norm > 0 else vec


def build_embeddings_for_tenders(tenders: List[Dict]) -> Dict[str, List[float]]:
    """Build embedding vectors for a list of tenders."""
    result = {}
    for t in tenders:
        text = f"{t.get('title', '')} {t.get('category', '')} {t.get('description', '')} {t.get('state', '')} {t.get('tags', '')}"
        vec = _embed_text(text)
        result[t["tender_id"]] = vec.tolist()
    return result


def recommend_tenders(company_profile: Dict, tenders: List[Dict], top_k: int = 10) -> List[Dict]:
    """
    Given company profile, return top-k matching tenders with similarity scores.
    """
    # Build company query embedding
    company_text = (
        f"{company_profile.get('sector', '')} "
        f"{company_profile.get('state', '')} "
        f"{company_profile.get('city', '')} "
        f"experience {company_profile.get('years_experience', 0)} years "
        f"turnover {company_profile.get('annual_turnover', 0)} crore "
        f"{' '.join(company_profile.get('certifications', []))}"
    )
    query_vec = _embed_text(company_text)

    # Build matrix of tender embeddings
    scored = []
    for t in tenders:
        if t.get("embedding_vector"):
            try:
                tvec = np.array(json.loads(t["embedding_vector"]), dtype="float32")
            except Exception:
                text = f"{t.get('title', '')} {t.get('category', '')} {t.get('description', '')} {t.get('state', '')}"
                tvec = _embed_text(text)
        else:
            text = f"{t.get('title', '')} {t.get('category', '')} {t.get('description', '')} {t.get('state', '')}"
            tvec = _embed_text(text)

        # Cosine similarity
        dot = float(np.dot(query_vec, tvec))
        norm_q = float(np.linalg.norm(query_vec))
        norm_t = float(np.linalg.norm(tvec))
        similarity = dot / (norm_q * norm_t + 1e-8)

        # Boost for matching category/state
        if company_profile.get("sector", "").lower() in t.get("category", "").lower():
            similarity += 0.08
        if company_profile.get("state", "") == t.get("state", "") or t.get("state") == "Pan India":
            similarity += 0.05

        # Penalize if experience required > company experience
        if t.get("experience_required", 0) > company_profile.get("years_experience", 0) + 2:
            similarity -= 0.10

        similarity = float(np.clip(similarity, 0, 1))
        scored.append({**t, "match_score": round(similarity * 100, 1)})

    scored.sort(key=lambda x: x["match_score"], reverse=True)
    return scored[:top_k]

def chunk_text(text: str, chunk_size: int = 500) -> List[str]:
    """Split text into chunks of specified size."""
    if not text:
        return []
    return [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]

def build_faiss_index(chunks: List[str]):
    """Build a FAISS index from text chunks."""
    if not USE_FAISS or not USE_ST or not chunks:
        return None
    
    embeddings = _model.encode(chunks)
    if len(embeddings.shape) == 1:
        embeddings = embeddings.reshape(1, -1)
    
    import faiss
    faiss.normalize_L2(embeddings)
    index = faiss.IndexFlatIP(embeddings.shape[1])
    index.add(embeddings)
    return index

def retrieve_context(index, chunks: List[str], query: str, k: int = 3) -> str:
    """Retrieve top-k relevant chunks for a query using FAISS index."""
    if not index or not chunks or not USE_FAISS or not USE_ST:
        return ""
    
    import faiss
    q_vec = _model.encode([query])
    faiss.normalize_L2(q_vec)
    
    k_actual = min(k, len(chunks))
    distances, ids = index.search(q_vec, k_actual)
    
    relevant_chunks = []
    for idx in ids[0]:
        if 0 <= idx < len(chunks):
            relevant_chunks.append(chunks[idx])
            
    return "\n---\n".join(relevant_chunks)
