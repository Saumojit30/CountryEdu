const mongoose = require('mongoose');

const organizationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },
    industry: {
      type: String,
      default: 'Technology'
    },
    plan: {
      type: String,
      enum: ['free', 'pro', 'enterprise'],
      default: 'pro'
    }
  },
  { timestamps: true }
);
module.exports = mongoose.model('Organization', organizationSchema);
