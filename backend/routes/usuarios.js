const express = require('express');
const router = express.Router();
const db = require('../config/db');
const bcrypt = require('bcrypt');

// REGISTRO
router.post('/registro', async (req, res) => {
  try {
    const { nombre, correo, password } = req.body;

    if (!nombre || !correo || !password) {
      return res.status(400).json({
        mensaje: 'Todos los campos son obligatorios'
      });
    }

    const sqlBuscar = 'SELECT * FROM usuarios WHERE correo = ?';

    db.query(sqlBuscar, [correo], async (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          mensaje: 'Error en el servidor'
        });
      }

      if (results.length > 0) {
        return res.status(400).json({
          mensaje: 'El correo ya está registrado'
        });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const sqlInsertar = `
        INSERT INTO usuarios (nombre, correo, password, rol)
        VALUES (?, ?, ?, ?)
      `;

      db.query(
        sqlInsertar,
        [nombre, correo, hashedPassword, 'usuario'],
        (err, result) => {
          if (err) {
            console.error(err);
            return res.status(500).json({
              mensaje: 'Error al registrar usuario'
            });
          }

          return res.status(201).json({
            mensaje: 'Usuario registrado correctamente'
          });
        }
      );
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({
      mensaje: 'Error interno del servidor'
    });
  }
});

// LOGIN
router.post('/login', (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({
      mensaje: 'Correo y contraseña son obligatorios'
    });
  }

  const sql = 'SELECT * FROM usuarios WHERE correo = ?';

  db.query(sql, [correo], async (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({
        mensaje: 'Error en el servidor'
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        mensaje: 'Correo o contraseña incorrectos'
      });
    }

    const usuario = results[0];

    try {
      const passwordValida = await bcrypt.compare(password, usuario.password);

      if (!passwordValida) {
        return res.status(401).json({
          mensaje: 'Correo o contraseña incorrectos'
        });
      }

      return res.status(200).json({
        mensaje: 'Login correcto',
        usuario: {
          id: usuario.id,
          nombre: usuario.nombre,
          correo: usuario.correo,
          rol: usuario.rol
        }
      });
    } catch (error) {
      console.error(error);
      return res.status(500).json({
        mensaje: 'Error al verificar la contraseña'
      });
    }
  });
});

module.exports = router;