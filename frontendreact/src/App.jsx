import React, { useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import TopNav from './components/TopNav';
import { AuthContext } from './context/AuthContext';

import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ProductsPage from './pages/ProductsPage';
import ProductFormPage from './pages/ProductFormPage';
import OrdersPage from './pages/OrdersPage';
import AdminUsersPage from './pages/AdminUsersPage';
import ProfilePage from './pages/ProfilePage';
import NotFoundPage from './pages/NotFoundPage';

function RequireAuth({ children, roles }) {
    const { user } = useContext(AuthContext);
    if (!user) return <Navigate to="/login" replace />;
    if (roles && roles.length > 0 && !roles.includes(user.role)) return <Navigate to="/" replace />;
    return children;
}

export default function App() {
    return (
        <BrowserRouter>
            <TopNav />
            <Container className="container-page">
                <Routes>
                    <Route path="/" element={<ProductsPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />

                    <Route path="/profile" element={
                        <RequireAuth>
                            <ProfilePage />
                        </RequireAuth>
                    } />

                    <Route path="/orders" element={
                        <RequireAuth>
                            <OrdersPage />
                        </RequireAuth>
                    } />

                    <Route path="/admin/users" element={
                        <RequireAuth roles={['Admin', 'SuperAdmin']}>
                            <AdminUsersPage />
                        </RequireAuth>
                    } />

                    <Route path="/product/new" element={
                        <RequireAuth roles={['Seller', 'Admin', 'SuperAdmin']}>
                            <ProductFormPage />
                        </RequireAuth>
                    } />

                    <Route path="*" element={<NotFoundPage />} />
                </Routes>
            </Container>
        </BrowserRouter>
    );
}
