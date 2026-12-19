const mongoose = require('mongoose');

async function connectDB(uriOverride) {
  const uri = uriOverride || process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/solview';
  mongoose.set('strictQuery', true);
  const conn = await mongoose.connect(uri);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}

module.exports = connectDB;
