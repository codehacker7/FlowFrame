// models/User.js
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || '10', 10);
const DEFAULT_ROLE = process.env.DEFAULT_ROLE || 'user';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: { type: String, required: true, minlength: 6 },
    roles: { type: [String], default: [DEFAULT_ROLE] },
    skill_description: String,
    past_issues_solved: [String],
    current_workload: Number,
    created_at: { type: Date, default: Date.now },
  },
  { timestamps: true, toJSON: { getters: true, virtuals: false } }
);

userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

// Compare a plain password with the stored hash
userSchema.methods.matches = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('User', userSchema);
