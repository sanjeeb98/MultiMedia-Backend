const ALLOWED_MIME_TYPES = {
  image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/webm', 'video/quicktime'],
  audio: ['audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'],
  pdf: ['application/pdf'],
};

const ALL_ALLOWED = Object.values(ALLOWED_MIME_TYPES).flat();
const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB

const getFileCategory = (mimeType) => {
  for (const [category, types] of Object.entries(ALLOWED_MIME_TYPES)) {
    if (types.includes(mimeType)) return category;
  }
  return null;
};

module.exports = { ALLOWED_MIME_TYPES, ALL_ALLOWED, MAX_FILE_SIZE, getFileCategory };
