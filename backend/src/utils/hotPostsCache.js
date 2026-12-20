// 热门帖子内存缓存
let hotPostsCache = null;
let cacheTimestamp = null;
const CACHE_DURATION = 5 * 60 * 1000; // 5分钟缓存

const getHotPostsCache = () => {
  const now = Date.now();
  if (hotPostsCache && cacheTimestamp && (now - cacheTimestamp < CACHE_DURATION)) {
    return hotPostsCache;
  }
  return null;
};

const setHotPostsCache = (posts) => {
  hotPostsCache = posts;
  cacheTimestamp = Date.now();
};

const clearHotPostsCache = () => {
  hotPostsCache = null;
  cacheTimestamp = null;
};

module.exports = { getHotPostsCache, setHotPostsCache, clearHotPostsCache };
