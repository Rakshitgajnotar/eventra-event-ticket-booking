const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');

const startServer = async () => {
  try {
    await connectDB();
    app.listen(env.port, () => {
      console.log(`EVENTRA server running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (error) {
    console.error('Failed to start EVENTRA server:', error.message);
    process.exit(1);
  }
};

startServer();
