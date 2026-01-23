const express = require('express');
const app = express();
const userRoutes = require('./routes/userRoutes');

app.use(express.json());

app.use('/', userRoutes);

app.listen(3002, () => console.log('RBAC Service running on port 3002'));