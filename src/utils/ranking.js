/**
 * Relevance scoring for search results.
 * Combines text match score, view count, and recency.
 */
const computeRelevanceScore = (file, query) => {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 0;

  const name = (file.originalName || '').toLowerCase();
  const tags = (file.tags || []).map((t) => t.toLowerCase());
  let textScore = 0;

  for (const term of terms) {
    if (name.includes(term)) textScore += 10;
    if (name.startsWith(term)) textScore += 5;
    if (tags.some((tag) => tag.includes(term))) textScore += 8;
  }

  const viewScore = Math.log10((file.viewCount || 0) + 1) * 2;
  const ageMs = Date.now() - new Date(file.createdAt).getTime();
  const recencyScore = Math.max(0, 10 - ageMs / (1000 * 60 * 60 * 24 * 30));

  return textScore + viewScore + recencyScore;
};

const rankFiles = (files, query, sortBy = 'relevance') => {
  const scored = files.map((file) => ({
    file,
    score: computeRelevanceScore(file, query),
  }));

  if (sortBy === 'views') {
    return scored.sort((a, b) => b.file.viewCount - a.file.viewCount);
  }
  if (sortBy === 'date') {
    return scored.sort(
      (a, b) => new Date(b.file.createdAt) - new Date(a.file.createdAt)
    );
  }
  return scored.sort((a, b) => b.score - a.score);
};

module.exports = { computeRelevanceScore, rankFiles };
