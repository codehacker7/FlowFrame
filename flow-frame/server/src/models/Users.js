const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password_hash: String,
  role: { type: String, default: 'member' },
  skill_description: String,
  past_issues_solved: [String],
  current_workload: Number,
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model('User', userSchema);
