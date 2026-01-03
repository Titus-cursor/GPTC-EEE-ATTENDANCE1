// localStorage Management Functions
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

function saveUser(user) {
    const users = getUsers();
    const existingIndex = users.findIndex(u => u.email === user.email);
    if (existingIndex >= 0) {
        users[existingIndex] = user;
    } else {
        users.push(user);
    }
    localStorage.setItem('users', JSON.stringify(users));
}

function getUserByEmail(email) {
    const users = getUsers();
    return users.find(u => u.email === email);
}

function getAttendanceRecords() {
    const records = localStorage.getItem('attendanceRecords');
    return records ? JSON.parse(records) : [];
}

function saveAttendanceRecord(record) {
    const records = getAttendanceRecords();
    const existingIndex = records.findIndex(r => r.id === record.id);
    if (existingIndex >= 0) {
        records[existingIndex] = record;
    } else {
        if (!record.id) {
            const lastId = parseInt(localStorage.getItem('lastAttendanceId') || '0');
            record.id = lastId + 1;
            localStorage.setItem('lastAttendanceId', (lastId + 1).toString());
        }
        records.push(record);
    }
    localStorage.setItem('attendanceRecords', JSON.stringify(records));
}

function deleteAttendanceRecord(id) {
    const records = getAttendanceRecords();
    const filtered = records.filter(r => r.id !== id);
    localStorage.setItem('attendanceRecords', JSON.stringify(filtered));
}

function getCurrentSession() {
    const session = localStorage.getItem('currentSession');
    return session ? JSON.parse(session) : null;
}

function setCurrentSession(user) {
    localStorage.setItem('currentSession', JSON.stringify(user));
}

function clearSession() {
    localStorage.removeItem('currentSession');
}

// Validation Functions
function validateGmail(email) {
    return email && email.endsWith('@gmail.com');
}

function validatePassword(password, role) {
    if (role === 'professor') {
        return password === 'EEE LECTURER';
    } else if (role === 'student') {
        return password === 'EEE STUDENT';
    }
    return false;
}

// Utility Functions
function sortStudentsAlphabetically(students) {
    return students.sort((a, b) => {
        const nameA = a.name.toLowerCase();
        const nameB = b.name.toLowerCase();
        return nameA.localeCompare(nameB);
    });
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
}

function checkSession() {
    const session = getCurrentSession();
    if (!session) {
        window.location.href = 'index.html';
        return null;
    }
    return session;
}

function getAllStudents() {
    const users = getUsers();
    return users.filter(u => u.role === 'student');
}

function getAllProfessors() {
    const users = getUsers();
    return users.filter(u => u.role === 'professor');
}

function deleteUser(email) {
    const users = getUsers();
    const filtered = users.filter(u => u.email !== email);
    localStorage.setItem('users', JSON.stringify(filtered));
    
    // Remove from attendance records
    const records = getAttendanceRecords();
    records.forEach(record => {
        record.students = record.students.filter(s => s.email !== email);
    });
    localStorage.setItem('attendanceRecords', JSON.stringify(records));
}

// Login Function
function handleLogin(email, password, role) {
    if (!validateGmail(email)) {
        alert('Please enter a valid Gmail address (@gmail.com)');
        return false;
    }
    
    if (!validatePassword(password, role)) {
        alert(`Invalid password for ${role}. Professors: "EEE LECTURER", Students: "EEE STUDENT"`);
        return false;
    }
    
    const user = getUserByEmail(email);
    if (!user) {
        // New user - redirect to registration
        setCurrentSession({ email, role, isNew: true });
        window.location.href = 'register.html';
        return true;
    }
    
    if (user.role !== role) {
        alert(`This email is registered as a ${user.role}, not a ${role}`);
        return false;
    }
    
    // Existing user - set session and go to dashboard
    setCurrentSession(user);
    window.location.href = 'dashboard.html';
    return true;
}

// Registration Function
function handleRegistration(formData, role) {
    if (!validateGmail(formData.email)) {
        alert('Please enter a valid Gmail address (@gmail.com)');
        return false;
    }
    
    const existingUser = getUserByEmail(formData.email);
    if (existingUser && !existingUser.isNew) {
        alert('This email is already registered');
        return false;
    }
    
    const user = {
        ...formData,
        role: role,
        isNew: false
    };
    
    saveUser(user);
    setCurrentSession(user);
    window.location.href = 'dashboard.html';
    return true;
}

