const moduleMap = {
  '/api/admin/resources': 'resources',
  '/api/admin/collections': 'collections',
  '/api/admin/products': 'commerce',
  '/api/admin/orders': 'commerce',
  '/api/admin/oauth': 'access',
  '/api/admin/sms': 'access',
  '/api/admin/business-metrics': 'analytics',
  '/api/admin/analytics': 'analytics',
  '/api/admin/growth': 'growth',
  '/api/admin/seo': 'growth',
  '/api/admin/seed': 'growth',
  '/api/admin/contributions': 'content',
  '/api/admin/quality': 'content',
  '/api/admin/learning-paths': 'content',
  '/api/admin/ingestions': 'content',
  '/api/admin/files': 'files',
  '/api/admin/file-scans': 'security',
  '/api/admin/storage': 'files',
  '/api/admin/downloads': 'security',
  '/api/admin/uploads': 'files',
  '/api/admin/security': 'security',
  '/api/admin/compliance': 'compliance',
  '/api/admin/operations': 'operations',
  '/api/admin/resilience': 'operations',
  '/api/admin/subscriptions': 'commerce',
  '/api/admin/access': 'access',
  '/api/admin': 'legacy',
};

const moduleForRequest = (req) => {
  const base = req.baseUrl || req.originalUrl || '';
  return Object.entries(moduleMap).find(([prefix]) => base.startsWith(prefix))?.[1] || 'legacy';
};

const hasModulePermission = (req, moduleKey) => {
  if (req.user?.role === 'admin') return true;
  const permissions = req.user?.adminPermissions || [];
  if (!permissions.length) return true;
  return permissions.includes('*') || permissions.includes(moduleKey);
};

const admin = (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'sub_admin') {
    return res.status(403).json({ success: false, message: '仅管理员可访问' });
  }
  const moduleKey = moduleForRequest(req);
  if (!hasModulePermission(req, moduleKey)) {
    return res.status(403).json({ success: false, message: '当前副管理员没有访问该后台模块的权限', module: moduleKey });
  }
  next();
};

const superAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: '仅主管理员可访问' });
  }
  next();
};

const requireAdminPermission = (moduleKey) => (req, res, next) => {
  if (req.user?.role !== 'admin' && req.user?.role !== 'sub_admin') {
    return res.status(403).json({ success: false, message: '需要管理员权限' });
  }
  if (!hasModulePermission(req, moduleKey)) {
    return res.status(403).json({ success: false, message: '当前副管理员没有访问该后台模块的权限', module: moduleKey });
  }
  next();
};

module.exports = { admin, superAdmin, requireAdminPermission, moduleForRequest };
