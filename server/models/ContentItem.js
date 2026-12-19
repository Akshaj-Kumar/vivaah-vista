const mongoose = require('mongoose');

const contentItemSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['banner', 'testimonial', 'faq', 'offer', 'blog', 'inspiration'],
      required: true,
      index: true,
    },
    title: { type: String, required: true, trim: true },
    subtitle: { type: String },
    slug: { type: String, lowercase: true, trim: true },
    content: { type: String, required: true },
    image: { type: String },
    authorName: { type: String },
    locationTag: { type: String },
    metadata: { type: mongoose.Schema.Types.Mixed },
    isDemoContent: { type: Boolean, default: false },
    isActive: { type: Boolean, default: true },
    sortOrder: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContentItem', contentItemSchema);
