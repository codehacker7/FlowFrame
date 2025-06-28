const mongoose = require('mongoose');
const path = require('path');
const User = require('../models/User');
require('dotenv').config({
  path: path.resolve(__dirname, '../.env')  
});

const createDummyProjectManager = async () => {
  try {
    const existingManager = await User.findOne({ email: 'manager@flowframe.com' });
    
    if (!existingManager) {
      const dummyManager = new User({
        email: 'manager@flowframe.com',
        password: 'Manager123',
        name: 'Project Manager',
        roles: ['project_manager'],
        isEmailVerified: true,
      });
      
      await dummyManager.save();
      console.log('✅ Dummy project manager account created:');
      console.log('   Email: manager@flowframe.com');
      console.log('   Password: Manager123');
      console.log('   Role: project_manager');
    } else {
      console.log('✅ Dummy project manager account already exists');
    }
  } catch (error) {
    console.error('Error creating dummy project manager:', error);
  }
};

module.exports = async function connectDB() {
  const uri = (process.env.MONGODB_URI).trim();
  console.log('Attempting to connect with:', uri);
  if (!uri) {
    console.error('MONGODB_URI is missing');
    process.exit(1);
  }

  try {
    await mongoose.connect(uri);
    console.log('MongoDB connected');
    
    await createDummyProjectManager();
    
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};
