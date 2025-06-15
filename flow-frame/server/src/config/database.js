const mongoose = require('mongoose');
require('dotenv').config();

module.exports = async function connectDB() {
  const uri = (process.env.MONGODB_URI || '').trim();
  console.log('🔎  Attempting to connect with:', uri); // <-- add this line
  if (!uri) {
    console.error('❌  MONGODB_URI is missing');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('✅  MongoDB connected');
  } catch (err) {
    console.error('❌  MongoDB connection error:', err.message);
    process.exit(1);
  }
};
