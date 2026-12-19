const AuditLog = require('../models/AuditLog');

async function logAudit(req, action, resourceType, resourceId = '', details = {}, statusCode = 200) {
  try {
    await AuditLog.create({
      actor: req.user ? req.user._id : undefined,
      actorEmail: req.user ? req.user.email : 'anonymous',
      actorRole: req.user ? req.user.role : 'guest',
      action,
      resourceType,
      resourceId: String(resourceId || ''),
      details,
      ipAddress: req.ip || req.connection?.remoteAddress,
      statusCode,
    });
  } catch (err) {
    console.error('Audit log error:', err.message);
  }
}

module.exports = { logAudit };
