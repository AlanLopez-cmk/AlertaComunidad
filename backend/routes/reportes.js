const express = require('express');
const router = express.Router();
const db = require('../config/db');

// CREAR REPORTE
router.post('/crear', (req, res) => {
  const { titulo, descripcion, latitud, longitud, usuario_id } = req.body;

  const sql = `
    INSERT INTO reportes (titulo, descripcion, latitud, longitud, usuario_id)
    VALUES (?, ?, ?, ?, ?)
  `;

  db.query(sql, [titulo, descripcion, latitud, longitud, usuario_id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al guardar reporte' });
    }

    res.json({ mensaje: 'Reporte guardado correctamente' });
  });
});

// OBTENER REPORTES
router.get('/todos', (req, res) => {
  const sql = `
    SELECT r.*, u.nombre 
    FROM reportes r
    JOIN usuarios u ON r.usuario_id = u.id
  `;

  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error' });
    }

    res.json(results);
  });
});

// ELIMINAR REPORTE
router.delete('/eliminar/:id', (req, res) => {
  const { id } = req.params;

  const sql = 'DELETE FROM reportes WHERE id = ?';

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: 'Error al eliminar reporte' });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: 'Reporte no encontrado' });
    }

    res.json({ mensaje: 'Reporte eliminado correctamente' });
  });
});

router.get('/mis-reportes/:usuario_id', (req, res) => {
  const { usuario_id } = req.params;

  const sql = 'SELECT * FROM reportes WHERE usuario_id = ?';

  db.query(sql, [usuario_id], (err, results) => {
    if (err) {
      return res.status(500).json({ mensaje: 'Error' });
    }

    res.json(results);
  });
});

module.exports = router;