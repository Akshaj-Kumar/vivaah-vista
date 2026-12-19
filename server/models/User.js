const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, minlength: 6, select: false },
    phone: { type: String, trim: true },
    role: {
      type: String,
      enum: ['customer', 'admin', 'vendor', 'planner'],
      default: 'customer',
      index: true,
    },
    avatar: { type: String },
    city: { type: String, trim: true },
    state: { type: String, trim: true },
    weddingProfile: {
      partnerName: String,
      preferredDate: Date,
      preferredCity: String,
      preferredState: String,
      estimatedGuests: Number,
      estimatedBudget: Number,
      weddingStyle: String,
    },
    isActive: { type: Boolean, default: true },
    isDemoAccount: { type: Boolean, default: false },
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
