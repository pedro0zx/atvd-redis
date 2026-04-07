const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, '../data.db');
const db = new sqlite3.Database(dbPath);

// Inicializar banco de dados com tabela de imagens
const initDatabase = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      db.run(
        `CREATE TABLE IF NOT EXISTS images (
          id INTEGER PRIMARY KEY,
          filename TEXT NOT NULL,
          description TEXT,
          imageData BLOB NOT NULL,
          createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )`,
        (err) => {
          if (err) reject(err);
          else resolve();
        }
      );
    });
  });
};

// Salvar imagem no banco (BLOB)
const saveImage = (filename, description, imageData) => {
  return new Promise((resolve, reject) => {
    db.run(
      'INSERT INTO images (filename, description, imageData) VALUES (?, ?, ?)',
      [filename, description, imageData],
      function(err) {
        if (err) reject(err);
        else resolve(this.lastID);
      }
    );
  });
};

// Buscar imagem pelo ID (SEM cache - simula consulta lenta ao banco)
const getImageFromDB = (id) => {
  return new Promise((resolve, reject) => {
    // Simular latência do banco de dados (500ms)
    setTimeout(() => {
      db.get(
        'SELECT * FROM images WHERE id = ?',
        [id],
        (err, row) => {
          if (err) reject(err);
          else resolve(row);
        }
      );
    }, 500);
  });
};

// Buscar todas as imagens
const getAllImages = () => {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      db.all(
        'SELECT id, filename, description, createdAt FROM images',
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows || []);
        }
      );
    }, 300);
  });
};

// Limpar banco de dados
const clearDatabase = () => {
  return new Promise((resolve, reject) => {
    db.run('DELETE FROM images', (err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

// Fechar banco de dados
const closeDatabase = () => {
  return new Promise((resolve, reject) => {
    db.close((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
};

module.exports = {
  db,
  initDatabase,
  saveImage,
  getImageFromDB,
  getAllImages,
  clearDatabase,
  closeDatabase
};
