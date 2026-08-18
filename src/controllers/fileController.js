const streamifier = require('streamifier');
const cloudinary = require('../config/cloudinary');
const File = require('../models/File');
const { getFileCategory } = require('../utils/fileValidation');
const { rankFiles } = require('../utils/ranking');
const AppError = require('../utils/AppError');

const uploadToCloudinary = (buffer, resourceType) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      { resource_type: resourceType, folder: 'multimedia-search' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(uploadStream);
  });

const getCloudinaryResourceType = (category) => {
  if (category === 'image') return 'image';
  if (category === 'pdf') return 'raw';
  return 'video';
};

const uploadFile = async (req, res, next) => {
  try {
    if (!req.file) throw new AppError('No file provided', 400);

    const category = getFileCategory(req.file.mimetype);
    if (!category) throw new AppError('Unsupported file type', 400);

    const resourceType = getCloudinaryResourceType(category);
    const result = await uploadToCloudinary(req.file.buffer, resourceType);

    const tags = req.body.tags
      ? req.body.tags.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean)
      : [];

    const file = await File.create({
      user: req.user._id,
      originalName: req.file.originalname,
      fileName: result.public_id.split('/').pop(),
      fileType: category,
      mimeType: req.file.mimetype,
      size: req.file.size,
      url: result.secure_url,
      cloudinaryPublicId: result.public_id,
      tags,
    });

    res.status(201).json({ success: true, data: { file } });
  } catch (err) {
    next(err);
  }
};

const searchFiles = async (req, res, next) => {
  try {
    const { query = '', sortBy = 'relevance', fileType, page = 1, limit = 20 } = req.query;
    const filter = { user: req.user._id };

    if (fileType) filter.fileType = fileType;

    let files;
    if (query.trim()) {
      filter.$text = { $search: query };
      files = await File.find(filter).limit(200);
      if (files.length === 0) {
        const regex = new RegExp(query.split(/\s+/).join('|'), 'i');
        files = await File.find({
          user: req.user._id,
          ...(fileType ? { fileType } : {}),
          $or: [{ originalName: regex }, { tags: regex }],
        }).limit(200);
      }
    } else {
      files = await File.find(filter).sort({ createdAt: -1 }).limit(200);
    }

    const ranked = rankFiles(files, query, sortBy);
    const start = (Number(page) - 1) * Number(limit);
    const paginated = ranked.slice(start, start + Number(limit)).map((r) => ({
      ...r.file.toObject(),
      relevanceScore: Math.round(r.score * 100) / 100,
    }));

    res.json({
      success: true,
      data: {
        files: paginated,
        total: ranked.length,
        page: Number(page),
        limit: Number(limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

const getFileById = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) throw new AppError('File not found', 404);

    file.viewCount += 1;
    await file.save();

    res.json({ success: true, data: { file } });
  } catch (err) {
    next(err);
  }
};

const deleteFile = async (req, res, next) => {
  try {
    const file = await File.findOne({ _id: req.params.id, user: req.user._id });
    if (!file) throw new AppError('File not found', 404);

    const resourceType = file.fileType === 'image' ? 'image' : file.fileType === 'pdf' ? 'raw' : 'video';
    await cloudinary.uploader.destroy(file.cloudinaryPublicId, { resource_type: resourceType });
    await file.deleteOne();

    res.json({ success: true, message: 'File deleted' });
  } catch (err) {
    next(err);
  }
};

const getMyFiles = async (req, res, next) => {
  try {
    const files = await File.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: { files } });
  } catch (err) {
    next(err);
  }
};

module.exports = { uploadFile, searchFiles, getFileById, deleteFile, getMyFiles };
