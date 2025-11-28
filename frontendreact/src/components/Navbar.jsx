import { Link, useNavigate } from "react-router-dom";
import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { CartContext } from '../context/CartContext';

export default function Navbar() {
    const navigate = useNavigate();
    const { user, logout } = useContext(AuthContext);
    const { totalItems } = useContext(CartContext);

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="navbar">
            <div className="nav-left">
                <Link to="/">Products</Link>
                {user && <Link to="/orders">Orders</Link>}
                {user?.role === "SuperAdmin" && <Link to="/admin/users">Users</Link>}
            </div>
            <div className="nav-right">
                {user ? (
                    <>
                        <Link to="/profile">{user.username} ({user.role})</Link>
                        {totalItems > 0 && <Link to="/cart">Cart ({totalItems})</Link>}
                        <button onClick={handleLogout}>Logout</button>
                    </>
                ) : (
                    <>
                        <Link to="/login">Login</Link>
                        <Link to="/register">Sign Up</Link>
                    </>
                )}
            </div>
        </nav>
    );
}
