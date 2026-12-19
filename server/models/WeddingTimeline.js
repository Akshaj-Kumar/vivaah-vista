const mongoose = require('mongoose');

const weddingTimelineSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    booking: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', index: true },
    eventTitle: { type: String, required: true, trim: true },
    date: { type: String, required: true },
    time: { type: String, required: true },
    location: { type: String },
    responsiblePerson: { type: String, default: 'Assigned Planner' },
    status: { type: String, enum: ['Upcoming', 'In Progress', 'Completed'], default: 'Upcoming' },
    notes: { type: String },
  },
  { timestamps: true }
);

module.exports = mongoose.model('WeddingTimeline', weddingTimelineSchema);
