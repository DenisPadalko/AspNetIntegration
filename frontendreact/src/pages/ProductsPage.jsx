import React, { useState, useEffect, useContext } from 'react';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function ProductsPage() {
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const { user } = useContext(AuthContext);

    const [cart, setCart] = useState(() => {
        const saved = localStorage.getItem('cart');
        return saved ? JSON.parse(saved) : [];
    });

    const loadProducts = async () => {
        try {
            const res = await axios.get('/products');
            setProducts(res.data);
        } catch (err) {
            console.error(err);
            alert('Failed to load products');
        }
    };

    useEffect(() => { loadProducts(); }, []);

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
    );

    const addToCart = (product) => {
        const exists = cart.find(p => p.productId === product.id);
        if (exists) {
            setCart(cart.map(p => p.productId === product.id ? { ...p, quantity: p.quantity + 1 } : p));
        } else {
            setCart([...cart, { productId: product.id, name: product.name, price: product.price, quantity: 1 }]);
        }
    };

    const removeFromCart = (productId) => {
        setCart(cart.filter(p => p.productId !== productId));
    };

    const placeOrder = async () => {
        if (!user) return alert("Login first");
        if (cart.length === 0) return alert("Cart is empty");

        try {
            await axios.post('/orders', {
                userId: user.id,
                orderItems: cart.map(p => ({ productId: p.productId, quantity: p.quantity }))
            });
            alert("Order created");
            setCart([]);
        } catch (err) {
            console.error(err);
            alert("Failed to place order");
        }
    };

    const editProduct = (product) => {
        sessionStorage.setItem('editProduct', JSON.stringify(product));
        window.location.href = '/product/new';
    };

    const delProduct = async (product) => {
        if (!window.confirm('Delete product?')) return;
        try {
            await axios.delete(`/products/${product.id}`);
            alert('Deleted');
            loadProducts();
        }
        catch (err) {
            const msg = err.response?.data?.message || err.message || 'Delete failed';
            console.error(msg);
            alert(msg);
        }
    };

    const cartTotal = cart.reduce((sum, p) => sum + p.price * p.quantity, 0);

    return (
        <div className="container mt-4">
            <div className="mb-3">
                <input
                    type="text"
                    className="form-control"
                    placeholder="Search..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {cart.length > 0 && (
                <div className="mb-4 p-3 border rounded bg-light">
                    <h5>Cart</h5>
                    {cart.map(p => (
                        <div key={p.productId} className="d-flex justify-content-between mb-1">
                            <span>{p.name} x {p.quantity}</span>
                            <span>{(p.price * p.quantity).toFixed(2)} $</span>
                            <button className="btn btn-sm btn-outline-danger" onClick={() => removeFromCart(p.productId)}>Remove</button>
                        </div>
                    ))}
                    <div className="mt-2 d-flex justify-content-between">
                        <strong>Total: {cartTotal.toFixed(2)} $</strong>
                        <button className="btn btn-primary btn-sm" onClick={placeOrder}>Place Order</button>
                    </div>
                </div>
            )}

            <div className="row">
                {filtered.map(p => (
                    <div key={p.id} className="col-md-4 mb-4">
                        <div className="card h-100">
                            <div className="card-body d-flex flex-column">
                                <h5 className="card-title">{p.name}</h5>
                                <h6 className="card-subtitle mb-2 text-muted">{p.price?.toFixed(2)} UAH</h6>
                                <p className="card-text flex-grow-1">{p.description}</p>
                                <div className="d-flex gap-2 mt-2">
                                    {user && <button className="btn btn-primary btn-sm" onClick={() => addToCart(p)}>Add to Cart</button>}

                                    {user && ['Seller', 'Admin', 'SuperAdmin'].includes(user.role) && (
                                        <>
                                            <button className="btn btn-danger btn-sm" onClick={() => delProduct(p)}>Delete</button>
                                            <button className="btn btn-secondary btn-sm" onClick={() => editProduct(p)}>Edit</button>
                                        </>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
