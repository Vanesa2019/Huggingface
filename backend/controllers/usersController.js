// controllers/usersController.js
const db = require('../db');
const bcrypt = require('bcryptjs');

// Crear usuario
exports.createUser = (req, res) => {
  const { nombre, correo, password } = req.body;
  if (!nombre || !correo || !password) return res.status(400).json({ error: 'Faltan campos' });
  if (password.length < 6) return res.status(400).json({ error: 'Contraseña mínimo 6 caracteres' });
  // Validación simple email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(correo)) return res.status(400).json({ error: 'Correo inválido' });

  const hashed = bcrypt.hashSync(password, 8);
  const stmt = `INSERT INTO users (nombre, correo, password) VALUES (?, ?, ?)`;
  db.run(stmt, [nombre, correo, hashed], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Correo ya registrado' });
      return res.status(500).json({ error: 'Error al crear usuario' });
    }
    res.json({ message: 'Usuario creado', id: this.lastID });
  });
};

// Listar usuarios
exports.getUsers = (req, res) => {
  db.all('SELECT id, nombre, correo FROM users', (err, rows) => {
    if (err) return res.status(500).json({ error: 'Error al obtener usuarios' });
    res.json(rows);
  });
};

// Obtener usuario por id
exports.getUserById = (req, res) => {
  const id = req.params.id;
  db.get('SELECT id, nombre, correo FROM users WHERE id = ?', [id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Error al obtener usuario' });
    if (!row) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(row);
  });
};

// Actualizar usuario
exports.updateUser = (req, res) => {
  const id = req.params.id;
  const { nombre, correo, password } = req.body;
  if (!nombre || !correo) return res.status(400).json({ error: 'Faltan campos' });
  if (password && password.length < 6) return res.status(400).json({ error: 'Contraseña mínimo 6 caracteres' });

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(correo)) return res.status(400).json({ error: 'Correo inválido' });

  const updateWithPassword = () => {
    const hashed = bcrypt.hashSync(password, 8);
    db.run('UPDATE users SET nombre=?, correo=?, password=? WHERE id=?', [nombre, correo, hashed, id], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Correo ya registrado' });
        return res.status(500).json({ error: 'Error al actualizar' });
      }
      if (this.changes === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json({ message: 'Usuario actualizado' });
    });
  };

  const updateNoPassword = () => {
    db.run('UPDATE users SET nombre=?, correo=? WHERE id=?', [nombre, correo, id], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Correo ya registrado' });
        return res.status(500).json({ error: 'Error al actualizar' });
      }
      if (this.changes === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
      res.json({ message: 'Usuario actualizado' });
    });
  };

  if (password) updateWithPassword();
  else updateNoPassword();
};

// Eliminar usuario
exports.deleteUser = (req, res) => {
  const id = req.params.id;
  db.run('DELETE FROM users WHERE id = ?', [id], function(err) {
    if (err) return res.status(500).json({ error: 'Error al eliminar' });
    if (this.changes === 0) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ message: 'Usuario eliminado' });
  });
};
