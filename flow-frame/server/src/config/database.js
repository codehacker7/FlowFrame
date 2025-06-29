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
  const uri = process.env.MONGODB_URI;
  
  if (!uri) {
    console.error('MONGODB_URI environment variable is missing');
    console.error('Please set MONGODB_URI in your .env file');
    process.exit(1);
  }
  
  const trimmedUri = uri.trim();
  console.log('Attempting to connect with:', trimmedUri);

  try {
    await mongoose.connect(trimmedUri);
    console.log('MongoDB connected');
    
    await createDummyProjectManager();
    
  } catch (err) {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  }
};
