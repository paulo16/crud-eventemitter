// Configuration de l'API
const API_URL = 'http://localhost:3000/api/users';

// Éléments du DOM
const userForm = document.getElementById('userForm');
const usersList = document.getElementById('usersList');
const messageDiv = document.getElementById('message');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const userIdInput = document.getElementById('userId');
const nomInput = document.getElementById('nom');
const emailInput = document.getElementById('email');
const ageInput = document.getElementById('age');

// État de l'application
let editMode = false;

// Initialisation
document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    
    userForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', resetForm);
});

// Afficher un message
function showMessage(message, type = 'success') {
    messageDiv.textContent = message;
    messageDiv.className = type;
    messageDiv.style.display = 'block';
    
    setTimeout(() => {
        messageDiv.style.display = 'none';
    }, 3000);
}

// Charger tous les utilisateurs
async function loadUsers() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error('Erreur lors du chargement');
        
        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        usersList.innerHTML = `
            <div class="empty-state">
                <p style="color: #dc3545;">❌ Erreur: ${error.message}</p>
            </div>
        `;
    }
}

// Afficher la liste des utilisateurs
function displayUsers(users) {
    if (users.length === 0) {
        usersList.innerHTML = `
            <div class="empty-state">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" 
                          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <p>Aucun utilisateur pour le moment</p>
                <p style="font-size: 0.9em;">Ajoutez votre premier utilisateur!</p>
            </div>
        `;
        return;
    }

    usersList.innerHTML = users.map(user => `
        <div class="user-item" data-id="${user.id}">
            <div class="user-info">
                <strong>👤 Nom:</strong> ${user.nom}<br>
                <strong>📧 Email:</strong> ${user.email}<br>
                <strong>🎂 Âge:</strong> ${user.age} ans<br>
                <strong>📅 Créé le:</strong> ${new Date(user.created_at).toLocaleDateString('fr-FR')}
            </div>
            <div class="user-actions">
                <button class="btn-edit" onclick="editUser(${user.id}, '${user.nom.replace(/'/g, "\\'")}', '${user.email}', ${user.age})">
                    ✏️ Modifier
                </button>
                <button class="btn-delete" onclick="deleteUser(${user.id})">
                    🗑️ Supprimer
                </button>
            </div>
        </div>
    `).join('');
}

// Gérer la soumission du formulaire
async function handleSubmit(e) {
    e.preventDefault();
    
    const userData = {
        nom: nomInput.value.trim(),
        email: emailInput.value.trim(),
        age: parseInt(ageInput.value)
    };

    try {
        if (editMode) {
            await updateUser(userIdInput.value, userData);
        } else {
            await createUser(userData);
        }
    } catch (error) {
        showMessage(`Erreur: ${error.message}`, 'error');
    }
}

// Créer un utilisateur
async function createUser(userData) {
    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur lors de la création');
        }

        const newUser = await response.json();
        showMessage(`✅ Utilisateur "${newUser.nom}" créé avec succès!`, 'success');
        resetForm();
        loadUsers();
    } catch (error) {
        throw error;
    }
}

// Mettre à jour un utilisateur
async function updateUser(id, userData) {
    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(userData)
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur lors de la modification');
        }

        const updatedUser = await response.json();
        showMessage(`✅ Utilisateur "${updatedUser.nom}" modifié avec succès!`, 'success');
        resetForm();
        loadUsers();
    } catch (error) {
        throw error;
    }
}

// Préparer le formulaire pour l'édition
window.editUser = function(id, nom, email, age) {
    editMode = true;
    userIdInput.value = id;
    nomInput.value = nom;
    emailInput.value = email;
    ageInput.value = age;
    
    submitBtn.textContent = '💾 Enregistrer les modifications';
    cancelBtn.style.display = 'block';
    
    // Scroll vers le formulaire
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

// Supprimer un utilisateur
window.deleteUser = async function(id) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cet utilisateur?')) {
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Erreur lors de la suppression');
        }

        showMessage('✅ Utilisateur supprimé avec succès!', 'success');
        loadUsers();
    } catch (error) {
        showMessage(`Erreur: ${error.message}`, 'error');
    }
};

// Réinitialiser le formulaire
function resetForm() {
    editMode = false;
    userForm.reset();
    userIdInput.value = '';
    submitBtn.textContent = 'Créer';
    cancelBtn.style.display = 'none';
}
