import React, { useEffect, useState } from 'react';
import axios from '../api/axios';

export default function AdminUsersPage() {
    const [users, setUsers] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [form, setForm] = useState({ username: '', password: '', role: 'User' });

    const load = async () => {
        try {
            const res = await axios.get('/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
            alert('Failed to load users');
        }
    };

    useEffect(() => { load(); }, []);

    const deleteUser = async (userId) => {
        if (!window.confirm('Delete user?')) return;
        try {
            await axios.delete(`/users/${userId}`);
            alert('Deleted');
            load();
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    const makeUser = async (userId) => {
        try {
            await axios.post(`/users/make-user/${userId}`);
            alert('User is now User');
            load();
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    const makeSeller = async (userId) => {
        try {
            await axios.post(`/users/make-seller/${userId}`);
            alert('User is now Seller');
            load();
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    const makeAdmin = async (userId) => {
        try {
            await axios.post(`/users/make-admin/${userId}`);
            alert('User is now Admin');
            load();
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    const createUser = async () => {
        if (!form.username.trim() || !form.password.trim()) {
            alert('Username and password cannot be empty');
            return;
        }
        try {
            await axios.post('/users', form);
            alert('New user created');
            setShowForm(false);
            setForm({ username: '', password: '', role: 'User' });
            load();
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    return (
        <div>
            <h2>Users</h2>
            <button className="btn btn-primary mb-2 me-2" onClick={load}>Reload</button>
            <button className="btn btn-success mb-2" onClick={() => setShowForm(true)}>New User</button>

            {showForm && (
                <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog">
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">Create New User</h5>
                                <button type="button" className="btn-close" onClick={() => setShowForm(false)}></button>
                            </div>
                            <div className="modal-body">
                                <input
                                    type="text"
                                    placeholder="Username"
                                    value={form.username}
                                    onChange={e => setForm({ ...form, username: e.target.value })}
                                    className="form-control mb-2"
                                />
                                <input
                                    type="password"
                                    placeholder="Password"
                                    value={form.password}
                                    onChange={e => setForm({ ...form, password: e.target.value })}
                                    className="form-control mb-2"
                                />
                                <select
                                    value={form.role}
                                    onChange={e => setForm({ ...form, role: e.target.value })}
                                    className="form-select mb-2"
                                >
                                    <option value="User">User</option>
                                    <option value="Seller">Seller</option>
                                    <option value="Admin">Admin</option>
                                </select>
                            </div>
                            <div className="modal-footer">
                                <button className="btn btn-success" onClick={createUser}>Create</button>
                                <button className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <table className="table table-bordered">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.length === 0 ? (
                        <tr><td colSpan="4" className="text-center">No users found</td></tr>
                    ) : (
                        users.map(u => (
                            <tr key={u.id}>
                                <td>{u.id}</td>
                                <td>{u.username}</td>
                                <td>{u.role}</td>
                                <td>
                                    <button className="btn btn-primary btn-sm me-1" onClick={() => makeUser(u.id)}>User</button>
                                    <button className="btn btn-secondary btn-sm me-1" onClick={() => makeSeller(u.id)}>Seller</button>
                                    <button className="btn btn-warning btn-sm me-1" onClick={() => makeAdmin(u.id)}>Admin</button>
                                    <button className="btn btn-danger btn-sm" onClick={() => deleteUser(u.id)}>Delete</button>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
