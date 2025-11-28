import api from './api';
import jwt_decode from 'jwt-decode';

export async function login(username, password) {
  const res = await api.post('/auth/login', { username, password });
  const token = res.data.token;
  localStorage.setItem('token', token);
  return decodeToken(token);
}

export async function register(username, password) {
  return api.post('/auth/register', { username, password });
}

export function logout() {
  localStorage.removeItem('token');
}

export function getCurrentUser() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const d = jwt_decode(token);
    const username = d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || d.unique_name || d.name || d.sub;
    const role = d['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || d.role || (d.roles && d.roles[0]);
    const id = d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] || d.nameid || d.sub || null;
    return { username, role, id };
  } catch {
    return null;
  }
}

function decodeToken(token) {
  try {
    const d = jwt_decode(token);
    return {
      username: d['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name'] || d.unique_name || d.name || d.sub,
      role: d['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || d.role
    };
  } catch {
    return null;
  }
}
