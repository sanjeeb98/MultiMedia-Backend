const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    originalName: { type: String, required: true },
    fileName: { type: String, required: true },
    fileType: {
      type: String,
      required: true,
      enum: ['image', 'video', 'audio', 'pdf', 'other'],
    },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    url: { type: String, required: true },
    cloudinaryPublicId: { type: String, required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    viewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

fileSchema.index({ originalName: 'text', tags: 'text', fileName: 'text' });
fileSchema.index({ user: 1, createdAt: -1 });
fileSchema.index({ viewCount: -1 });

module.exports = mongoose.model('File', fileSchema);
