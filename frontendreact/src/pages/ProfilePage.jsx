import React, { useEffect, useState, useContext } from 'react';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function ProfilePage() {
    const [me, setMe] = useState(null);
    const [newUsername, setNewUsername] = useState('');
    const [curPass, setCurPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const loadProfile = async () => {
        try {
            const res = await axios.get('/users/me');
            setMe(res.data);
        } catch (err) {
            console.error(err);
            alert('Failed to load profile');
        }
    };

    useEffect(() => {
        loadProfile();
    }, []);

    const saveProfile = async () => {
        try {
            await axios.put('/users/update-profile', {
                newUsername: newUsername || undefined,
                currentPassword: curPass || undefined,
                newPassword: newPass || undefined
            });

            alert('Profile updated. Please login again.');
            logout();
            navigate('/login');
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message);
        }
    };

    if (!me) return <p>Loading...</p>;

    return (
        <div className="container mt-4">
            <h2>Profile</h2>
            <div className="card p-3 mb-3">
                <div>Username: <strong>{me.username}</strong></div>
                <div>Role: {me.role}</div>
            </div>

            <div className="card p-3">
                <h5>Update Profile</h5>
                <div className="mb-2">
                    <label>New username</label>
                    <input
                        className="form-control"
                        value={newUsername}
                        onChange={e => setNewUsername(e.target.value)}
                        placeholder="Enter new username"
                    />
                </div>
                <div className="mb-2">
                    <label>Current password</label>
                    <input
                        type="password"
                        className="form-control"
                        value={curPass}
                        onChange={e => setCurPass(e.target.value)}
                        placeholder="Enter current password"
                    />
                </div>
                <div className="mb-2">
                    <label>New password</label>
                    <input
                        type="password"
                        className="form-control"
                        value={newPass}
                        onChange={e => setNewPass(e.target.value)}
                        placeholder="Enter new password"
                    />
                </div>
                <button className="btn btn-primary" onClick={saveProfile}>
                    Save
                </button>
            </div>
        </div>
    );
}
