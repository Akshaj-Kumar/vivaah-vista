const mongoose = require('mongoose');

const weddingChecklistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', index: true },
    title: { type: String, required: true, trim: true },
    category: { type: String, default: 'General' },
    dueDate: { type: String },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    completed: { type: Boolean, default: false },
    assignedTo: { type: String, default: 'Couple' },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingChecklist', weddingChecklistSchema);
