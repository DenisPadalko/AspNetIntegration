import React, { useContext } from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './TopNav.css';

export default function TopNav() {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <Navbar expand="lg" className="topnav-navbar">
            <Container>
                <Navbar.Brand as={Link} to="/" className="topnav-brand">Shop</Navbar.Brand>

                <Navbar.Toggle aria-controls="topnav-navbar-collapse" />

                <Navbar.Collapse id="topnav-navbar-collapse">
                    <Nav className="me-auto topnav-left">
                        <Nav.Link as={Link} to="/" className="topnav-link">Products</Nav.Link>
                        {user && <Nav.Link as={Link} to="/orders" className="topnav-link">Orders</Nav.Link>}
                        {(user?.role === 'Admin' || user?.role === 'SuperAdmin') && (
                            <Nav.Link as={Link} to="/admin/users" className="topnav-link">Users</Nav.Link>
                        )}
                        {(user?.role === 'Seller' || user?.role === 'Admin' || user?.role === 'SuperAdmin') && (
                            <Nav.Link as={Link} to="/product/new" className="topnav-link">Add product</Nav.Link>
                        )}
                    </Nav>

                    <Nav className="d-flex align-items-center topnav-right">
                        {!user ? (
                            <>
                                <Nav.Link as={Link} to="/login" className="topnav-link">Login</Nav.Link>
                                <Button as={Link} to="/register" variant="outline-light" size="sm" className="ms-2 topnav-btn">
                                    Sign up
                                </Button>
                            </>
                        ) : (
                            <>
                                <Nav.Link as={Link} to="/profile" className="topnav-link">
                                    {user.username} ({user.role})
                                </Nav.Link>
                                <Button variant="outline-light" size="sm" onClick={handleLogout} className="ms-2 topnav-btn">
                                    Logout
                                </Button>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}
