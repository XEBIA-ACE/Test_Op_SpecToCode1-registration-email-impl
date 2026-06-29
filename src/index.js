const createApp = require('./app');
const { getDatabase, closeDatabase } = require('./database');

const PORT = process.env.PORT || 3000;

const fs = require('fs');
const path = require('path');
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = getDatabase();
const app = createApp(db);

const server = app.listen(PORT, () => {
  console.log(`Email Service running on port ${PORT}`);
});

process.on('SIGTERM', () => {
  console.log('Shutting down...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('Shutting down...');
  server.close(() => {
    closeDatabase();
    process.exit(0);
  });
});
