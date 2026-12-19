require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SolView Express API listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start SolView server:', err.message);
    process.exit(1);
  }
}

start();
