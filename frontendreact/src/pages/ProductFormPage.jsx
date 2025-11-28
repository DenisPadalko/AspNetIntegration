import React, { useState, useEffect, useContext } from 'react';
import axios from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

export default function ProductFormPage() {
    const navigate = useNavigate();
    const { user } = useContext(AuthContext);

    const [form, setForm] = useState({
        id: null,
        name: '',
        description: '',
        price: 0,
        imageUrl: '',
        categoryId: null
    });
    const [categories, setCategories] = useState([]);

    useEffect(() => {
        // Завантажуємо продукт для редагування, якщо він є
        const edit = sessionStorage.getItem('editProduct');
        if (edit) {
            setForm(JSON.parse(edit));
            sessionStorage.removeItem('editProduct');
        }

        const loadCategories = async () => {
            try {
                const res = await axios.get('/categories');
                setCategories(res.data);
            } catch (err) {
                console.error(err);
                alert('Failed to load categories');
            }
        };
        loadCategories();
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const payload = {
            name: form.name,
            description: form.description,
            price: form.price,
            imageUrl: form.imageUrl || null,
            categoryId: form.categoryId || null
        };

        try {
            if (form.id) {
                // PUT лише якщо це свій продукт
                await axios.put(`/products/${form.id}`, payload);
                alert('Updated');
            } else {
                await axios.post('/products', payload);
                alert('Created');
            }
            navigate('/products');
        } catch (err) {
            console.error(err);
            // Якщо бекенд повернув об'єкт з повідомленням
            if (err.response?.data?.message) {
                alert(err.response.data.message);
            } else {
                alert('Save failed');
            }
        }
    };

    return (
        <div className="container mt-4" style={{ maxWidth: 600 }}>
            <h2>{form.id ? 'Edit product' : 'New product'}</h2>
            <form onSubmit={handleSubmit} className="mt-3">
                <div className="mb-3">
                    <label className="form-label">Name</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.name}
                        required
                        onChange={e => setForm({ ...form, name: e.target.value })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Description</label>
                    <textarea
                        className="form-control"
                        rows="3"
                        value={form.description}
                        onChange={e => setForm({ ...form, description: e.target.value })}
                    ></textarea>
                </div>
                <div className="mb-3">
                    <label className="form-label">Price</label>
                    <input
                        type="number"
                        step="0.01"
                        className="form-control"
                        value={form.price}
                        required
                        onChange={e => setForm({ ...form, price: Number(e.target.value) })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Image URL</label>
                    <input
                        type="text"
                        className="form-control"
                        value={form.imageUrl}
                        onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                    />
                </div>
                <div className="mb-3">
                    <label className="form-label">Category</label>
                    <select
                        className="form-select"
                        value={form.categoryId || ''}
                        onChange={e => setForm({ ...form, categoryId: e.target.value ? Number(e.target.value) : null })}
                    >
                        <option value="">-- None --</option>
                        {categories.map(c => (
                            <option key={c.id} value={c.id}>
                                {c.name}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="d-flex justify-content-between">
                    <button type="submit" className="btn btn-primary">
                        {form.id ? 'Save' : 'Create'}
                    </button>
                    <button type="button" className="btn btn-secondary" onClick={() => navigate('/')}>
                        Back
                    </button>
                </div>
            </form>
        </div>
    );
}
