import React, { useContext, useState, useEffect } from 'react';
import { Card, Form, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function LoginPage() {
    const { login } = useContext(AuthContext);
    const [form, setForm] = useState({ username: '', password: '' });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        document.body.style.margin = 0;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    const submit = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const res = await axios.post('/auth/login', form);
            const { token, role, userId } = res.data;
            login({ token, role, id: userId });
            navigate('/');
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                minHeight: '75vh',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'white',
            }}
        >
            <Card style={{ width: '100%', maxWidth: 420, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                <Card.Body>
                    <Card.Title className="mb-3 text-center">Login</Card.Title>
                    <Form onSubmit={submit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Username</Form.Label>
                            <Form.Control
                                value={form.username}
                                onChange={e => setForm({ ...form, username: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label>Password</Form.Label>
                            <Form.Control
                                type="password"
                                value={form.password}
                                onChange={e => setForm({ ...form, password: e.target.value })}
                                required
                            />
                        </Form.Group>
                        <div className="d-grid mb-2">
                            <Button type="submit" disabled={loading} variant="primary">
                                {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Login'}
                            </Button>
                        </div>
                        <div className="text-center">
                            <small>
                                Don't have an account?{' '}
                                <Button variant="link" className="p-0 align-baseline" onClick={() => navigate('/register')}>
                                    Register here
                                </Button>
                            </small>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </div>
    );
}
