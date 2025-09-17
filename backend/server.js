// server.js - punto de entrada
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const usersRoutes = require('./routes/users');
require('./db'); // inicializa DB

const app = express();
app.use(cors());
app.use(bodyParser.json());

app.use('/api/users', usersRoutes);

// endpoint de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API funcionando' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
