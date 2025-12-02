import sqlite3 from 'sqlite3';
import { promisify } from 'util';

let db;

// Initialiser la base de données
export function initDatabase() {
    return new Promise((resolve, reject) => {
        db = new sqlite3.Database('./users.db', (err) => {
            if (err) {
                reject(err);
            } else {
                // Créer la table users si elle n'existe pas
                db.run(`
                    CREATE TABLE IF NOT EXISTS users (
                        id INTEGER PRIMARY KEY AUTOINCREMENT,
                        nom TEXT NOT NULL,
                        email TEXT NOT NULL UNIQUE,
                        age INTEGER,
                        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
                    )
                `, (err) => {
                    if (err) reject(err);
                    else resolve();
                });
            }
        });
    });
}

// Récupérer tous les utilisateurs
export function getAllUsers() {
    return new Promise((resolve, reject) => {
        db.all('SELECT * FROM users ORDER BY id DESC', [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
}

// Créer un utilisateur
export function createUser(nom, email, age) {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare('INSERT INTO users (nom, email, age) VALUES (?, ?, ?)');
        
        stmt.run(nom, email, age, function(err) {
            if (err) {
                reject(err);
            } else {
                // Récupérer l'utilisateur créé
                db.get('SELECT * FROM users WHERE id = ?', [this.lastID], (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            }
        });
        
        stmt.finalize();
    });
}

// Mettre à jour un utilisateur
export function updateUser(id, nom, email, age) {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare('UPDATE users SET nom = ?, email = ?, age = ? WHERE id = ?');
        
        stmt.run(nom, email, age, id, function(err) {
            if (err) {
                reject(err);
            } else if (this.changes === 0) {
                reject(new Error('Utilisateur non trouvé'));
            } else {
                // Récupérer l'utilisateur mis à jour
                db.get('SELECT * FROM users WHERE id = ?', [id], (err, row) => {
                    if (err) reject(err);
                    else resolve(row);
                });
            }
        });
        
        stmt.finalize();
    });
}

// Supprimer un utilisateur
export function deleteUser(id) {
    return new Promise((resolve, reject) => {
        const stmt = db.prepare('DELETE FROM users WHERE id = ?');
        
        stmt.run(id, function(err) {
            if (err) {
                reject(err);
            } else if (this.changes === 0) {
                reject(new Error('Utilisateur non trouvé'));
            } else {
                resolve();
            }
        });
        
        stmt.finalize();
    });
}
