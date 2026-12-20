// XSS防御 - 内容过滤
const xssFilter = (text) => {
  if (!text || typeof text !== 'string') return text;

  return text
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

const sanitizePostContent = (post) => {
  if (!post) return post;

  return {
    ...post,
    title: xssFilter(post.title),
    content: xssFilter(post.content),
    tags: post.tags?.map(tag => xssFilter(tag)) || []
  };
};

module.exports = { xssFilter, sanitizePostContent };
