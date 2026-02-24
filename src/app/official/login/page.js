"use client";
import Link from "next/link";
import { useState, Suspense } from "react";
import "./official-login.css";

export function OfficialLoginForm() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/official-login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await res.json();

            if (res.ok) {
                // Store user details, role, and JWT token
                localStorage.setItem('user', JSON.stringify(data.user || { email }));
                localStorage.setItem('role', data.role);
                localStorage.setItem('token', data.token);

                alert("Official Login successful!");
                window.location.href = '/official';
            } else {
                alert(data.message || "Invalid credentials");
                setLoading(false);
            }
        } catch (error) {
            console.error("Login Error:", error);
            alert("Server connection failed. Is Node.js running?");
            setLoading(false);
        }
    };

    return (
        <div className="official-login-container">
            <div className="official-login-card">
                <div className="shield-icon">🛡️</div>
                <h2>Official Portal</h2>
                <p>Authorized personnel only</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="email">Official Email</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="official@city.gov"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type="submit" className="btn btn-official btn-block" disabled={loading}>
                        {loading ? "Authenticating..." : "Access Portal"}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Not an official? <Link href="/login">Return to Citizen Portal</Link></p>
                </div>
            </div>
        </div>
    );
}

export default function OfficialLogin() {
    return (
        <Suspense fallback={<div className="container">Loading...</div>}>
            <OfficialLoginForm />
        </Suspense>
    );
}
