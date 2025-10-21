// common.js - общие функции для всех страниц

// Утилиты для работы с localStorage
function getCurrentUser() {
    return localStorage.getItem('mm_currentUser');
}

function getUsers() {
    return JSON.parse(localStorage.getItem('mm_users') || '{}');
}

function saveUsers(users) {
    localStorage.setItem('mm_users', JSON.stringify(users));
}

function getUser(email) {
    return getUsers()[email] || null;
}

function loginUser(email, password) {
    const user = getUser(email);
    if (!user) return { ok: false, msg: 'Пользователь не найден' };
    if (user.password !== password) return { ok: false, msg: 'Неверный пароль' };
    localStorage.setItem('mm_currentUser', email);
    return { ok: true };
}

function createUser(email, password, name = '') {
    const users = getUsers();
    if (users[email]) return false;
    users[email] = {
        email,
        password,
        name,
        points: 0,
        memories: [],
        achievements: []
    };
    saveUsers(users);
    return true;
}

function updateUserPoints(pointsToAdd) {
    const email = getCurrentUser();
    if (!email) return;
    
    const users = getUsers();
    const user = users[email];
    if (user) {
        user.points = (user.points || 0) + pointsToAdd;
        saveUsers(users);
    }
    return user?.points || 0;
}

function addMemory(memory) {
    const email = getCurrentUser();
    if (!email) return false;
    
    const users = getUsers();
    const user = users[email];
    if (user) {
        user.memories = user.memories || [];
        user.memories.push({
            ...memory,
            createdAt: Date.now(),
            status: 'pending'
        });
        saveUsers(users);
        return true;
    }
    return false;
}

// Защита страниц (для страниц, требующих авторизации)
function requireAuth() {
    if (!getCurrentUser()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Редирект если уже авторизован (для login/register страниц)
function redirectIfAuthenticated() {
    if (getCurrentUser()) {
        window.location.href = 'main.html';
        return true;
    }
    return false;
}

// Обновление отображения баллов на странице
function updatePointsDisplay() {
    const email = getCurrentUser();
    const users = getUsers();
    const user = users[email];
    const points = user?.points || 0;
    
    document.querySelectorAll('[data-user-points]').forEach(element => {
        element.textContent = points;
    });
    return points;
}

// Инициализация пользователя по умолчанию (для демо)
function initializeDemoUser() {
    const users = getUsers();
    if (!users['demo@user']) {
        users['demo@user'] = {
            email: 'demo@user',
            password: 'demo',
            name: 'Демо пользователь',
            points: 15,
            memories: [],
            achievements: ['Прогулка по Пушкинской']
        };
        saveUsers(users);
    }
}