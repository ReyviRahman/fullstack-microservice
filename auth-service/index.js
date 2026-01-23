const express = require('express');
const app = express();
const authRoutes = require('./routes/authRoutes');
const cookieParser = require('cookie-parser');

app.use(cookieParser()); 
app.use(express.json());
app.use('/', authRoutes);

app.listen(3000, () => console.log('Auth Service running on port 3000'));