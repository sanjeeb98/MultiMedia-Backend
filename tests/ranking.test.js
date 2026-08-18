const { computeRelevanceScore, rankFiles } = require('../src/utils/ranking');

describe('ranking', () => {
  const baseFile = {
    originalName: 'vacation-video.mp4',
    tags: ['travel', 'summer'],
    viewCount: 10,
    createdAt: new Date(),
  };

  test('scores higher when query matches filename', () => {
    const score = computeRelevanceScore(baseFile, 'vacation');
    expect(score).toBeGreaterThan(0);
  });

  test('scores higher when query matches tags', () => {
    const score = computeRelevanceScore(baseFile, 'travel');
    expect(score).toBeGreaterThan(0);
  });

  test('rankFiles sorts by relevance by default', () => {
    const files = [
      { ...baseFile, originalName: 'other.mp4', viewCount: 0, createdAt: new Date('2020-01-01') },
      { ...baseFile, originalName: 'vacation.mp4', viewCount: 100, createdAt: new Date() },
    ];
    const ranked = rankFiles(files, 'vacation', 'relevance');
    expect(ranked[0].file.originalName).toBe('vacation.mp4');
  });

  test('rankFiles sorts by views when requested', () => {
    const files = [
      { ...baseFile, viewCount: 5 },
      { ...baseFile, viewCount: 50 },
    ];
    const ranked = rankFiles(files, '', 'views');
    expect(ranked[0].file.viewCount).toBe(50);
  });
});
