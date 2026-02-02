const express = require('express');
const cors = require('cors');
const sequelize = require('./config/database');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3005;

app.use(cors());
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

const { syncDatabase } = require('./models');

// Check DB Connection & Sync
sequelize.authenticate()
  .then(() => {
     console.log('Database connected...');
     return syncDatabase();
  })
  .catch(err => console.log('Error: ' + err));

app.get('/', (req, res) => {
  res.send('API Sigein-OFSEM Running');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/hierarchy', require('./routes/hierarchy'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/roles', require('./routes/roles'));

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
