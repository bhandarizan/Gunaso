"use client";
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import './Navbar.css';

export default function Navbar() {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userRole, setUserRole] = useState(null);
    const router = useRouter();

    useEffect(() => {
        // Check initial login state
        const checkLogin = () => {
            const token = localStorage.getItem('token');
            const role = localStorage.getItem('role');
            setIsLoggedIn(!!token);
            setUserRole(role);
        };

        checkLogin();

        // Listen for storage events (in case login happens in another tab)
        window.addEventListener('storage', checkLogin);
        // Custom event for same-tab login/logout updates
        window.addEventListener('auth-change', checkLogin);

        return () => {
            window.removeEventListener('storage', checkLogin);
            window.removeEventListener('auth-change', checkLogin);
        };
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('role');
        setIsLoggedIn(false);
        window.dispatchEvent(new Event('auth-change'));
        router.push('/login');
    };

    return (
        <nav className="navbar">
            <div className="container nav-container">
                <Link href="/" className="nav-logo">
                    🏛️ Gunaso
                </Link>
                <div className="nav-links">
                    {userRole === 'admin' ? (
                        <Link href="/admin" className="nav-link">Admin Dashboard</Link>
                    ) : userRole === 'official' ? (
                        <Link href="/official" className="nav-link">Official Dashboard</Link>
                    ) : (
                        <Link href="/dashboard" className="nav-link">Dashboard</Link>
                    )}
                    {(userRole === 'citizen' || !userRole) && (
                        <Link href="/submit" className="nav-link">Report Issue</Link>
                    )}
                    {isLoggedIn ? (
                        <button onClick={handleLogout} className="btn btn-outline" style={{ cursor: 'pointer' }}>Logout</button>
                    ) : (
                        <Link href="/login" className="btn btn-primary">Login</Link>
                    )}
                </div>
            </div>
        </nav>
    );
}
