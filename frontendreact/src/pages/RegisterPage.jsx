import React, { useState, useEffect } from 'react';
import { Card, Form, Button, Spinner } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios';

export default function RegisterPage() {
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
            await axios.post('/auth/register', form, {
                headers: { 'Content-Type': 'application/json' }
            });

            alert('Registered. Please login.');
            navigate('/login');
        } catch (err) {
            console.error(err);
            alert(err.response?.data || err.message || 'Registration failed');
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
                    <Card.Title className="mb-3 text-center">Register</Card.Title>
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
                                {loading ? <Spinner as="span" animation="border" size="sm" /> : 'Register'}
                            </Button>
                        </div>
                        <div className="text-center">
                            <small>
                                Already have an account?{' '}
                                <Button variant="link" className="p-0 align-baseline" onClick={() => navigate('/login')}>
                                    Login here
                                </Button>
                            </small>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </div>
    );
}
