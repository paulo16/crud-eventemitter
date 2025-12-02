import http from 'http';
import { EventEmitter } from 'events';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDatabase, getAllUsers, createUser, updateUser, deleteUser } from './database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Création d'un EventEmitter personnalisé pour les opérations CRUD
class CRUDEventEmitter extends EventEmitter {}
const crudEvents = new CRUDEventEmitter();

// ===========================================
// ÉCOUTEURS D'ÉVÉNEMENTS - Réactions aux événements CRUD
// ===========================================

// Événement: Utilisateur créé
crudEvents.on('user:created', (user) => {
    console.log('✅ [ÉVÉNEMENT] Utilisateur créé:', {
        id: user.id,
        nom: user.nom,
        email: user.email,
        timestamp: new Date().toISOString()
    });
    console.log('   → Action: Envoi d\'un email de bienvenue (simulé)');
    console.log('   → Action: Ajout aux statistiques');
});

// Événement: Utilisateur mis à jour
crudEvents.on('user:updated', (user) => {
    console.log('🔄 [ÉVÉNEMENT] Utilisateur mis à jour:', {
        id: user.id,
        nom: user.nom,
        email: user.email,
        timestamp: new Date().toISOString()
    });
    console.log('   → Action: Notification de modification envoyée');
});

// Événement: Utilisateur supprimé
crudEvents.on('user:deleted', (userId) => {
    console.log('🗑️  [ÉVÉNEMENT] Utilisateur supprimé:', {
        id: userId,
        timestamp: new Date().toISOString()
    });
    console.log('   → Action: Nettoyage des données associées');
    console.log('   → Action: Archivage pour audit');
});

// Événement: Liste des utilisateurs consultée
crudEvents.on('users:listed', (count) => {
    console.log('📋 [ÉVÉNEMENT] Liste des utilisateurs consultée:', {
        nombre: count,
        timestamp: new Date().toISOString()
    });
    console.log('   → Action: Statistiques de consultation mises à jour');
});

// Événement: Erreur lors d'une opération CRUD
crudEvents.on('error', (error) => {
    console.error('❌ [ÉVÉNEMENT] Erreur:', {
        message: error.message,
        timestamp: new Date().toISOString()
    });
    console.error('   → Action: Log de l\'erreur pour analyse');
});

// Écouteur pour surveiller le nombre total d'opérations
let totalOperations = 0;
crudEvents.on('user:created', () => totalOperations++);
crudEvents.on('user:updated', () => totalOperations++);
crudEvents.on('user:deleted', () => totalOperations++);
crudEvents.on('users:listed', () => totalOperations++);

// Affichage périodique des statistiques
setInterval(() => {
    if (totalOperations > 0) {
        console.log(`\n📊 Total d'opérations effectuées: ${totalOperations}\n`);
    }
}, 30000); // Toutes les 30 secondes

// ===========================================
// SERVEUR HTTP
// ===========================================

const server = http.createServer(async (req, res) => {
    // Configuration CORS
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    try {
        // Servir les fichiers statiques
        if (req.url === '/' || req.url === '/index.html') {
            const html = await fs.readFile(path.join(__dirname, 'public', 'index.html'), 'utf-8');
            res.writeHead(200, { 'Content-Type': 'text/html' });
            res.end(html);
            return;
        }

        if (req.url === '/app.js') {
            const js = await fs.readFile(path.join(__dirname, 'public', 'app.js'), 'utf-8');
            res.writeHead(200, { 'Content-Type': 'application/javascript' });
            res.end(js);
            return;
        }

        // API REST - GET tous les utilisateurs
        if (req.url === '/api/users' && req.method === 'GET') {
            const users = await getAllUsers();
            
            // Émettre l'événement de consultation
            crudEvents.emit('users:listed', users.length);
            
            res.writeHead(200, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify(users));
            return;
        }

        // API REST - POST créer un utilisateur
        if (req.url === '/api/users' && req.method === 'POST') {
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const data = JSON.parse(body);
                    const user = await createUser(data.nom, data.email, data.age);
                    
                    // Émettre l'événement de création
                    crudEvents.emit('user:created', user);
                    
                    res.writeHead(201, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(user));
                } catch (error) {
                    crudEvents.emit('error', error);
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: error.message }));
                }
            });
            return;
        }

        // API REST - PUT mettre à jour un utilisateur
        if (req.url.startsWith('/api/users/') && req.method === 'PUT') {
            const id = parseInt(req.url.split('/')[3]);
            let body = '';
            req.on('data', chunk => body += chunk);
            req.on('end', async () => {
                try {
                    const data = JSON.parse(body);
                    const user = await updateUser(id, data.nom, data.email, data.age);
                    
                    // Émettre l'événement de mise à jour
                    crudEvents.emit('user:updated', user);
                    
                    res.writeHead(200, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify(user));
                } catch (error) {
                    crudEvents.emit('error', error);
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: error.message }));
                }
            });
            return;
        }

        // API REST - DELETE supprimer un utilisateur
        if (req.url.startsWith('/api/users/') && req.method === 'DELETE') {
            const id = parseInt(req.url.split('/')[3]);
            try {
                await deleteUser(id);
                
                // Émettre l'événement de suppression
                crudEvents.emit('user:deleted', id);
                
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ message: 'Utilisateur supprimé' }));
            } catch (error) {
                crudEvents.emit('error', error);
                res.writeHead(400, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ error: error.message }));
            }
            return;
        }

        // 404 Not Found
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');

    } catch (error) {
        crudEvents.emit('error', error);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Erreur serveur' }));
    }
});

// Initialisation
const PORT = 3000;

async function startServer() {
    try {
        await initDatabase();
        console.log('✅ Base de données initialisée\n');
        console.log('='.repeat(60));
        console.log('📡 SERVEUR CRUD AVEC EVENTEMITTER DÉMARRÉ');
        console.log('='.repeat(60));
        console.log(`🌐 Application: http://localhost:${PORT}`);
        console.log(`📝 Les événements CRUD seront affichés ci-dessous...\n`);
        
        server.listen(PORT);
    } catch (error) {
        console.error('❌ Erreur lors du démarrage:', error);
        process.exit(1);
    }
}

startServer();
