const mongoose = require('mongoose');

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri.includes('localhost') && process.env.NODE_ENV === 'production') {
    console.error('❌ MONGODB_URI is not set or is still pointing to localhost.');
    console.error('   → Set MONGODB_URI in your Render environment variables.');
    console.error('   → Get a free URI from https://cloud.mongodb.com');
    if (process.env.NODE_ENV === 'production') process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri || 'mongodb://localhost:27017/lunaflow', {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(`✨ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('   If on Render: check that MONGODB_URI env var is set to your Atlas URL');
    console.error('   If on Atlas: check Network Access allows 0.0.0.0/0');
    process.exit(1);
  }
};

module.exports = connectDB;
