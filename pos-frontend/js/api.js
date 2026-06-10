const API_URL = 'http://localhost:3000/api';

let authToken = localStorage.getItem('token');
let currentUser = JSON.parse(localStorage.getItem('user') || '{}');

function getHeaders() {
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`
    };
}

async function apiFetch(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: getHeaders()
    });
    
    if (response.status === 401) {
        logout();
        throw new Error('Sesi habis, silakan login kembali');
    }
    
    return response.json();
}