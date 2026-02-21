"use client";
import { useState, useEffect } from "react";
import "../../login/login.css";

export default function AdminLogin() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    // If someone is already logged in as admin, forward them straight to /admin
    useEffect(() => {
        const role = localStorage.getItem('role');
        const token = localStorage.getItem('token');
        if (role === 'admin' && token) {
            window.location.href = '/admin';
        }
    }, []);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok && data.role === 'admin') {
                // Store JWT token alongside user info
                localStorage.setItem('user', JSON.stringify(data.user || { email }));
                localStorage.setItem('role', data.role);
                localStorage.setItem('token', data.token);
                window.location.href = "/admin";
            } else if (res.ok && data.role !== 'admin') {
                // Valid citizen credentials — deny admin access
                alert("Access Denied: This portal is for city officials only.");
                setLoading(false);
            } else {
                alert(data.message || "Invalid credentials");
                setLoading(false);
            }
        } catch (error) {
            console.error("Admin Login Error:", error);
            alert("Connection failed. Is the server running?");
            setLoading(false);
        }
    };

    return (
        <div className="login-container">
            <div className="login-card" style={{ borderTop: "4px solid var(--primary-color)" }}>
                <h2>Official Portal</h2>
                <p>Restricted access — city officials only</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="admin-email">Official Email</label>
                        <input
                            type="email"
                            id="admin-email"
                            placeholder="admin@city.gov"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="admin-password">Password</label>
                        <input
                            type="password"
                            id="admin-password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? "Verifying Access..." : "Access Dashboard"}
                    </button>
                </form>
            </div>
        </div>
    );
}
