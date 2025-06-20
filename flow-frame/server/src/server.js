const express = require('express');
const connectDB = require('./config/database');
const cors = require('cors');
require('dotenv').config();


const app = express();
app.use(cors());
connectDB();

app.use(express.json());
app.use(cors());
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Hello from the backend!' });
});
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/features', require('./routes/features'));
app.use('/api/epics', require('./routes/epics'));
app.use('/api/project', require('./routes/project'));

const PORT = process.env.PORT;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
