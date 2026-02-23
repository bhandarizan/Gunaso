"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import "./dashboard.css";

export default function Dashboard() {
    const [complaints, setComplaints] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const userStr = localStorage.getItem('user');
        const role = localStorage.getItem('role');
        if (!userStr || !role) {
            window.location.href = '/login';
            return;
        }

        if (role === 'admin') {
            window.location.href = '/admin';
            return;
        } else if (role === 'official') {
            window.location.href = '/official';
            return;
        }

        const user = JSON.parse(userStr);
        const token = localStorage.getItem('token');

        fetch(`http://localhost:5000/api/complaints`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
            .then(res => res.json())
            .then(data => {
                setComplaints(data);
                setLoading(false);
            })
            .catch(err => console.error("Failed to fetch complaints", err));
    }, []);

    if (loading) return <div className="container">Loading dashboard...</div>;

    return (
        <div className="dashboard-container container">
            <div className="dashboard-header">
                <h1>My Dashboard</h1>
                <Link href="/submit" className="btn btn-primary">
                    + New Complaint
                </Link>
            </div>

            <div className="stats-row">
                <div className="stat-card">
                    <h3>Total</h3>
                    <p className="stat-number">{complaints.length}</p>
                </div>
                <div className="stat-card">
                    <h3>Pending</h3>
                    <p className="stat-number" style={{ color: "var(--warning)" }}>
                        {complaints.filter(c => c.status === 'Pending').length}
                    </p>
                </div>
                <div className="stat-card">
                    <h3>Resolved</h3>
                    <p className="stat-number" style={{ color: "var(--success)" }}>
                        {complaints.filter(c => c.status === 'Resolved').length}
                    </p>
                </div>
            </div>

            <h2 className="section-title">History</h2>
            <div className="complaints-list">
                {complaints.length === 0 ? <p>No complaints found.</p> : complaints.map((complaint) => (
                    <div key={complaint.id} className="complaint-card">
                        <div className="complaint-info">
                            <span className="complaint-category">{complaint.category}</span>
                            <h3 className="complaint-title">{complaint.title}</h3>
                            <p className="complaint-date">Reported on {complaint.date}</p>

                            {complaint.status === "Resolved" && (complaint.beforeImage || complaint.afterImage || complaint.resolutionNote) && (
                                <div className="dashboard-resolution">
                                    <h4 style={{ margin: '0 0 0.5rem 0', color: 'var(--text-color)' }}>Resolution Details</h4>

                                    {(complaint.beforeImage || complaint.afterImage) && (
                                        <div className="resolution-comparison">
                                            {complaint.beforeImage && (
                                                <div className="resolution-image">
                                                    <h4>Before</h4>
                                                    <img src={complaint.beforeImage} alt="Before" />
                                                </div>
                                            )}
                                            {complaint.afterImage && (
                                                <div className="resolution-image">
                                                    <h4>After</h4>
                                                    <img src={complaint.afterImage} alt="After" />
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {complaint.resolutionNote && (
                                        <div className="resolution-note">
                                            <strong>Resolution Note:</strong> {complaint.resolutionNote}
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                        <div className="complaint-status">
                            <span className={`status-badge status-${complaint.status.toLowerCase()}`}>
                                {complaint.status}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
