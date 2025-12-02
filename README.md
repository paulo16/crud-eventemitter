# 🎯 Application CRUD avec EventEmitter et SQLite

## 📖 Description

Cette application démontre **l'importance des EventEmitter** dans Node.js à travers une application CRUD (Create, Read, Update, Delete) complète. Elle illustre comment les événements permettent de découpler le code et de réagir aux actions de manière élégante et modulaire.

## ✨ Fonctionnalités

- ✅ **Créer** des utilisateurs
- 📋 **Lire** la liste des utilisateurs
- ✏️ **Modifier** des utilisateurs existants
- 🗑️ **Supprimer** des utilisateurs
- 🔔 **Émission d'événements** pour chaque opération CRUD
- 📊 **Statistiques** en temps réel des opérations
- 💾 **Persistance** avec SQLite

## 🎭 L'importance des EventEmitter

### Pourquoi les EventEmitter sont importants?

Les **EventEmitter** permettent de:

1. **Découpler le code**: Les composants n'ont pas besoin de se connaître directement
2. **Faciliter la maintenance**: Ajout de nouvelles fonctionnalités sans modifier le code existant
3. **Améliorer la lisibilité**: Le flux d'événements est clair et explicite
4. **Permettre l'extensibilité**: Multiples écouteurs peuvent réagir au même événement

### Événements dans cette application

| Événement | Quand | Actions déclenchées |
|-----------|-------|-------------------|
| `user:created` | Utilisateur créé | Envoi email, mise à jour stats |
| `user:updated` | Utilisateur modifié | Notification, log audit |
| `user:deleted` | Utilisateur supprimé | Nettoyage, archivage |
| `users:listed` | Liste consultée | Stats de consultation |
| `error` | Erreur survenue | Log erreur, notification admin |

### Exemple dans `app.js`

```javascript
// Définition de l'écouteur
crudEvents.on('user:created', (user) => {
    console.log('✅ Utilisateur créé:', user);
    // Actions: email, stats, logs, etc.
});

// Émission de l'événement (lors de la création)
const user = await createUser(data.nom, data.email, data.age);
crudEvents.emit('user:created', user);
```

## 🚀 Installation

### Prérequis

- Node.js (version 14 ou supérieure)
- npm ou yarn

### Étapes

1. **Installer les dépendances**:
```bash
npm install sqlite3
```

2. **Structure du projet**:
```
crud-eventemitter/
├── app.js              # Serveur principal avec EventEmitter
├── database.js         # Gestion SQLite
├── users.db           # Base de données (créée automatiquement)
└── public/
    ├── index.html     # Interface utilisateur
    └── app.js         # Code JavaScript client
```

## 🎮 Utilisation

1. **Démarrer le serveur**:
```bash
node app.js
```

2. **Ouvrir l'application**:
   - Navigateur: `http://localhost:3000`

3. **Observer les événements**:
   - Les événements s'affichent dans la console du serveur
   - Chaque opération CRUD génère un événement

## 📸 Exemples de logs

```
✅ [ÉVÉNEMENT] Utilisateur créé: {
  id: 1,
  nom: 'Jean Dupont',
  email: 'jean@example.com',
  timestamp: '2025-12-02T10:30:00.000Z'
}
   → Action: Envoi d'un email de bienvenue (simulé)
   → Action: Ajout aux statistiques

🔄 [ÉVÉNEMENT] Utilisateur mis à jour: {
  id: 1,
  nom: 'Jean Dupont',
  email: 'jean.dupont@example.com',
  timestamp: '2025-12-02T10:35:00.000Z'
}
   → Action: Notification de modification envoyée

🗑️  [ÉVÉNEMENT] Utilisateur supprimé: {
  id: 1,
  timestamp: '2025-12-02T10:40:00.000Z'
}
   → Action: Nettoyage des données associées
   → Action: Archivage pour audit

📊 Total d'opérations effectuées: 3
```

## 🏗️ Architecture

### Backend (app.js)

- **Serveur HTTP**: Écoute sur le port 3000
- **EventEmitter personnalisé**: `CRUDEventEmitter`
- **Écouteurs multiples**: Réagissent aux événements CRUD
- **API REST**: Endpoints pour toutes les opérations

### Base de données (database.js)

- **SQLite**: Base de données légère et sans serveur
- **Promesses**: API moderne avec async/await
- **Table users**: id, nom, email, age, created_at

### Frontend (public/)

- **HTML/CSS**: Interface moderne et responsive
- **Fetch API**: Communication avec le backend
- **UX fluide**: Messages de confirmation, formulaire adaptatif

## 🔍 Points d'apprentissage

### 1. Création d'un EventEmitter personnalisé
```javascript
class CRUDEventEmitter extends EventEmitter {}
const crudEvents = new CRUDEventEmitter();
```

### 2. Définition d'écouteurs
```javascript
crudEvents.on('user:created', (user) => {
    // Logique métier découplée
});
```

### 3. Émission d'événements
```javascript
crudEvents.emit('user:created', user);
```

### 4. Multiples écouteurs pour un même événement
```javascript
// Écouteur 1: Log
crudEvents.on('user:created', (user) => {
    console.log('User created:', user);
});

// Écouteur 2: Stats
crudEvents.on('user:created', () => {
    totalOperations++;
});
```

## 🎓 Exercices suggérés

1. **Ajouter un événement**: `user:emailSent` après la création
2. **Historique**: Logger tous les événements dans un fichier
3. **WebSockets**: Notifier le client en temps réel
4. **Validation**: Émettre un événement `user:validated` avant création
5. **Cache**: Invalider le cache lors des modifications

## 📚 Ressources

- [Node.js EventEmitter Documentation](https://nodejs.org/api/events.html)
- [SQLite](https://www.sqlite.org/)
- [MDN Fetch API](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API)

## 🐛 Dépannage

### Le serveur ne démarre pas
- Vérifiez que le port 3000 est disponible
- Installez les dépendances: `npm install sqlite3`

### La base de données ne se crée pas
- Vérifiez les permissions d'écriture dans le dossier
- Supprimez `users.db` et redémarrez

### Les événements ne s'affichent pas
- Regardez la console du serveur Node.js (pas le navigateur)
- Les événements sont côté serveur uniquement

## 📝 Licence

MIT - Libre d'utilisation pour l'apprentissage

## 👨‍💻 Auteur

Application de démonstration pour l'apprentissage de Node.js et EventEmitter

---

**Note**: Cette application est à but pédagogique. Pour une utilisation en production, ajoutez la validation, la sécurité, et la gestion des erreurs appropriées.
