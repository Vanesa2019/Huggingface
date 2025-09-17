// db.js - inicializa la DB SQLite
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const DB_PATH = path.join(__dirname, 'db.sqlite');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('No se pudo conectar a la base de datos', err);
  } else {
    console.log('Conectado a SQLite en', DB_PATH);
  }
});

// Crear tabla users si no existe
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nombre TEXT NOT NULL,
      correo TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    )
  `, (err) => {
    if (err) console.error('Error creando tabla users', err);
  });
});

module.exports = db;
