const path = require('path');
const crypto = require('crypto');

// 允许的图片MIME类型
const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/gif',
  'image/webp'
];

// 允许的文件扩展名
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

// 最大文件大小 (10MB)
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// 验证文件类型
const validateFileType = (file) => {
  if (!file) return { valid: false, error: '文件不存在' };

  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return { valid: false, error: '不支持的文件格式，仅支持 JPG、PNG、GIF、WEBP' };
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return { valid: false, error: '文件类型验证失败' };
  }

  return { valid: true };
};

// 验证文件大小
const validateFileSize = (file) => {
  if (!file) return { valid: false, error: '文件不存在' };

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, error: `文件大小不能超过 ${MAX_FILE_SIZE / 1024 / 1024}MB` };
  }

  return { valid: true };
};

// 生成安全的文件名
const generateSafeFilename = (originalname) => {
  const ext = path.extname(originalname).toLowerCase();
  const timestamp = Date.now();
  const randomStr = crypto.randomBytes(8).toString('hex');
  return `${timestamp}-${randomStr}${ext}`;
};

// 综合验证
const validateUpload = (file) => {
  const typeCheck = validateFileType(file);
  if (!typeCheck.valid) return typeCheck;

  const sizeCheck = validateFileSize(file);
  if (!sizeCheck.valid) return sizeCheck;

  return { valid: true };
};

module.exports = {
  validateFileType,
  validateFileSize,
  generateSafeFilename,
  validateUpload,
  ALLOWED_IMAGE_TYPES,
  ALLOWED_EXTENSIONS,
  MAX_FILE_SIZE
};
