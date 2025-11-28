import React, { useEffect, useState, useContext } from 'react';
import axios from '../api/axios';
import { AuthContext } from '../context/AuthContext';

export default function OrdersPage() {
    const [orders, setOrders] = useState([]);
    const { user } = useContext(AuthContext);

    const loadOrders = async () => {
        try {
            const res = await axios.get('/orders/all');
            setOrders(res.data);
        } catch (errAll) {
            try {
                const resSeller = await axios.get('/orders/seller');
                setOrders(resSeller.data);
            } catch (errSeller) {
                try {
                    const resMy = await axios.get('/orders/my');
                    setOrders(resMy.data);
                } catch (err) {
                    console.error(err);
                    alert('Failed to load orders');
                }
            }
        }
    };

    useEffect(() => {
        if (!user) return;

        if (user.role === 'Admin')
            axios.get('/orders/all').then(res => setOrders(res.data));
        else if (user.role === 'Seller')
            axios.get('/orders/seller').then(res => setOrders(res.data));
        else
            axios.get('/orders/my').then(res => setOrders(res.data));
    }, [user]);


    const changeStatus = async (orderId, status) => {
        try {
            await axios.post(
                `/orders/update/${orderId}`,
                JSON.stringify(status),
                { headers: { 'Content-Type': 'application/json' } }
            );
            alert('Updated');
            loadOrders();
        } catch (err) {
            console.error(err);
            const msg = err.response?.data?.message || err.message || 'Failed to update';
            alert(msg);
        }
    };

    return (
        <div className="container mt-4">
            <h2>Orders</h2>
            {orders.length === 0 && <p>No orders</p>}
            {orders.map(o => (
                <div key={o.id} className="card mb-3 p-3">
                    <div>
                        <strong>Order #{o.id}</strong> - User: {o.userName || 'N/A'} - Status: {o.status} - Total: {o.totalPrice?.toFixed(2)} UAH
                    </div>
                    <div className="mt-2">
                        {o.items.map(oi => (
                            <div key={oi.productId} className="mb-1">
                                Product: {oi.productName} - Qty: {oi.quantity} - Price: {oi.unitPrice.toFixed(2)} UAH
                            </div>
                        ))}
                    </div>
                    {(user?.role === 'Seller') && (
                        <div className="mt-2">
                            <button
                                className="btn btn-sm btn-success me-2"
                                onClick={() => changeStatus(o.id, 'Confirmed')}
                            >
                                Confirm
                            </button>
                            <button
                                className="btn btn-sm btn-danger"
                                onClick={() => changeStatus(o.id, 'Rejected')}
                            >
                                Reject
                            </button>
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
