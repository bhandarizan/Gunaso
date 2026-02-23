"use client";
import Link from "next/link";
import { useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import "./login.css";

export function LoginForm() {
    const searchParams = useSearchParams();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);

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

            if (res.ok) {
                // Store user details, role, and JWT token
                localStorage.setItem('user', JSON.stringify(data.user || { email }));
                localStorage.setItem('role', data.role);
                localStorage.setItem('token', data.token);

                alert("Login successful!");
                const redirectParam = searchParams.get('redirect');
                let targetUrl = redirectParam || '/dashboard';
                if (data.role === 'admin') targetUrl = '/admin';
                else if (data.role === 'official') targetUrl = '/official';
                window.location.href = targetUrl;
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
        <div className="login-container">
            <div className="login-card">
                <h2>Welcome Back</h2>
                <p>Sign in to track your complaints</p>

                <form onSubmit={handleLogin}>
                    <div className="form-group">
                        <label htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            placeholder="name@example.com"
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

                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? "Signing in..." : "Login"}
                    </button>
                </form>

                <div className="login-footer">
                    <p>Don't have an account? <Link href="/signup">Sign Up</Link></p>
                </div>
            </div>
        </div>
    );
}

export default function Login() {
    return (
        <Suspense fallback={<div className="container">Loading...</div>}>
            <LoginForm />
        </Suspense>
    );
}
