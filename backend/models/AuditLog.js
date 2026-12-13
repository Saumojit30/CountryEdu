const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema(
  {
    organizationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Organization',
      required: true,
      index: true
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    userEmail: {
      type: String,
      default: 'Unknown'
    },
    action: {
      type: String,
      required: true
    },
    resource: {
      type: String,
      required: true
    },
    details: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['SUCCESS', 'DENIED'],
      default: 'SUCCESS'
    },
    ipAddress: {
      type: String,
      default: ''
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model('AuditLog', auditLogSchema);
