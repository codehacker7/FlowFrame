const express = require('express');
const connectDB = require('./config/database');
const tasksRoutes = require('./routes/tasks');
require('dotenv').config();

const app = express();
connectDB();

app.use(express.json());

app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the backend!' });
});
// app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', tasksRoutes);
app.use('/api/features', require('./routes/features'));
// app.use('/api/epics', require('./routes/epics'));
app.use('/api/project', require('./routes/project'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
