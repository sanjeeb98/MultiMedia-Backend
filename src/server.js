require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// Connect to MongoDB
connectDB().catch((err) => {
  console.error('Database connection failed:', err.message);
});

// Local development ke liye listen karega
if (process.env.NODE_ENV !== 'production') {
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Swagger docs: http://localhost:${PORT}/api/docs`);
  });
}

// Vercel serverless handlers ke liye export karna zaroori hai
module.exports = app;