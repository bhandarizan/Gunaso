"use client";
import { useState, useEffect } from "react";
import "./admin.css";

export default function AdminDashboard() {
    const [complaints, setComplaints] = useState([]);
    const [filter, setFilter] = useState("All");

    // Resolution Modal State
    const [resolvingId, setResolvingId] = useState(null);
    const [resolutionNote, setResolutionNote] = useState("");
    const [afterImage, setAfterImage] = useState("");

    const [afterImageFile, setAfterImageFile] = useState(null);

    // Official Creation State
    const [newOfficialName, setNewOfficialName] = useState("");
    const [newOfficialEmail, setNewOfficialEmail] = useState("");
    const [newOfficialPassword, setNewOfficialPassword] = useState("");

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setAfterImageFile(file);
            setAfterImage(URL.createObjectURL(file));
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');

        // Guard: only admins may view this page
        if (!token || role !== 'admin') {
            window.location.href = '/login';
            return;
        }

        fetch('http://localhost:5000/api/complaints', {
            headers: { 'Authorization': `Bearer ${token}` }
        })
            .then(res => res.json())
            .then(data => setComplaints(data))
            .catch(err => console.error("Failed to fetch complaints", err));
    }, []);

    const handleStatusChange = async (id, newStatus) => {
        const token = localStorage.getItem('token');
        const payload = new FormData();
        payload.append('status', newStatus);

        if (newStatus === 'Resolved') {
            if (afterImageFile) {
                payload.append('afterImage', afterImageFile);
            }
            if (resolutionNote) {
                payload.append('resolutionNote', resolutionNote);
            }
        }

        try {
            const res = await fetch(`http://localhost:5000/api/complaints/${id}/status`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: payload
            });

            if (res.ok) {
                const updatedComplaint = await res.json();
                setComplaints(complaints.map(c => c.id === id ? updatedComplaint : c));
                if (newStatus === 'Resolved') {
                    setResolvingId(null);
                    setAfterImage("");
                    setResolutionNote("");
                }
            } else {
                alert("Failed to update status");
            }
        } catch (error) {
            console.error("Update Error:", error);
            alert("Error connecting to server");
        }
    };

    const handleCreateOfficial = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');
        try {
            const res = await fetch('http://localhost:5000/api/admin/officials', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ name: newOfficialName, email: newOfficialEmail, password: newOfficialPassword })
            });
            const data = await res.json();
            if (res.ok) {
                alert("Official created successfully!");
                setNewOfficialName("");
                setNewOfficialEmail("");
                setNewOfficialPassword("");
            } else {
                alert(data.message || "Failed to create official");
            }
        } catch (error) {
            console.error("Create Official Error:", error);
            alert("Error connecting to server");
        }
    };

    const handleDelete = async (id) => {
        if (!confirm("Are you sure you want to delete this complaint?")) return;
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(`http://localhost:5000/api/complaints/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (res.ok) {
                setComplaints(complaints.filter(c => c.id !== id));
            } else {
                alert("Failed to delete complaint");
            }
        } catch (error) {
            console.error("Delete Error:", error);
            alert("Error connecting to server");
        }
    };

    const openResolveModal = (id) => {
        setResolvingId(id);
        setAfterImageFile(null);
        setAfterImage("");
        setResolutionNote("");
    };

    const filteredComplaints = filter === "All" ? complaints : complaints.filter(c => c.status === filter);

    return (
        <div className="admin-container container">
            <div className="admin-header">
                <div>
                    <h1>Admin Command Center</h1>
                    <p>Overview of city-wide grievances</p>
                </div>
                <div className="admin-actions">
                    <button className="btn btn-outline" onClick={() => alert('Download Report')}>Export Report</button>
                </div>
            </div>

            <div className="dashboard-metrics">
                <div className="metric-card">
                    <h3>Total Reports</h3>
                    <p>{complaints.length}</p>
                </div>
                <div className="metric-card warning">
                    <h3>Pending</h3>
                    <p>{complaints.filter(c => c.status === "Pending").length}</p>
                </div>
                <div className="metric-card success">
                    <h3>Resolved</h3>
                    <p>{complaints.filter(c => c.status === "Resolved").length}</p>
                </div>
            </div>

            <div className="complaints-section" style={{ marginBottom: '2rem' }}>
                <div className="section-header">
                    <h2>Manage Officials</h2>
                </div>
                <form onSubmit={handleCreateOfficial} style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', padding: '1rem', background: '#f8fafc', borderRadius: '8px' }}>
                    <input type="text" placeholder="Name" required value={newOfficialName} onChange={(e) => setNewOfficialName(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input type="email" placeholder="Email" required value={newOfficialEmail} onChange={(e) => setNewOfficialEmail(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <input type="password" placeholder="Password" required minLength="6" value={newOfficialPassword} onChange={(e) => setNewOfficialPassword(e.target.value)} style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }} />
                    <button type="submit" className="btn btn-primary">Create Official</button>
                </form>
            </div>

            <div className="complaints-section">
                <div className="section-header">
                    <h2>Recent Complaints</h2>
                    <div className="filter-tabs">
                        {["All", "Pending", "In Review", "Resolved"].map(f => (
                            <button
                                key={f}
                                className={`filter-tab ${filter === f ? 'active' : ''}`}
                                onClick={() => setFilter(f)}
                            >
                                {f}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="complaints-table">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Issue</th>
                                <th>Category</th>
                                <th>Location</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredComplaints.map(complaint => (
                                <tr key={complaint.id}>
                                    <td>#{complaint.id}</td>
                                    <td>
                                        <div className="issue-cell">
                                            <strong>{complaint.title}</strong>
                                            <span>{complaint.description}</span>
                                            <span>{complaint.date} • by {complaint.userEmail}</span>

                                            {complaint.status === "Resolved" && (complaint.beforeImage || complaint.afterImage) && (
                                                <div className="resolution-comparison">
                                                    {complaint.beforeImage && (
                                                        <div className="resolution-image">
                                                            <span>Before</span>
                                                            <img src={complaint.beforeImage} alt="Before" />
                                                        </div>
                                                    )}
                                                    {complaint.afterImage && (
                                                        <div className="resolution-image">
                                                            <span>After</span>
                                                            <img src={complaint.afterImage} alt="After" />
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                            {complaint.status === "Resolved" && complaint.resolutionNote && (
                                                <div className="resolution-note">
                                                    <strong>Resolution Note:</strong> {complaint.resolutionNote}
                                                </div>
                                            )}
                                        </div>
                                    </td>
                                    <td>{complaint.category}</td>
                                    <td>{complaint.location}</td>
                                    <td>
                                        <span className={`status-badge status-${complaint.status.toLowerCase()}`}>
                                            {complaint.status}
                                        </span>
                                    </td>
                                    <td>
                                        {complaint.status === "Pending" && (
                                            <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                                                <button
                                                    className="btn-action resolve"
                                                    style={{ background: '#0284c7' }}
                                                    onClick={() => handleStatusChange(complaint.id, "In Review")}
                                                >
                                                    Mark In Review
                                                </button>
                                                <button
                                                    className="btn-action resolve"
                                                    onClick={() => openResolveModal(complaint.id)}
                                                >
                                                    Mark Resolved
                                                </button>
                                            </div>
                                        )}
                                        {complaint.status === "In Review" && (
                                            <div style={{ display: 'flex', gap: '0.5rem', flexDirection: 'column' }}>
                                                <button
                                                    className="btn-action resolve"
                                                    onClick={() => openResolveModal(complaint.id)}
                                                >
                                                    Mark Resolved
                                                </button>
                                                <button
                                                    className="btn-action reopen"
                                                    onClick={() => handleStatusChange(complaint.id, "Pending")}
                                                >
                                                    Reopen
                                                </button>
                                            </div>
                                        )}
                                        {complaint.status === "Resolved" && (
                                            <button
                                                className="btn-action reopen"
                                                onClick={() => handleStatusChange(complaint.id, "In Review")}
                                            >
                                                Reopen
                                            </button>
                                        )}
                                        <div style={{ marginTop: '0.5rem', borderTop: '1px solid #eee', paddingTop: '0.5rem' }}>
                                            <button
                                                className="btn-action reopen"
                                                style={{ background: '#ef4444', width: '100%' }}
                                                onClick={() => handleDelete(complaint.id)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Resolution Modal */}
            {resolvingId && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h2>Resolve Complaint #{resolvingId}</h2>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>Resolution Note (Optional)</label>
                            <textarea
                                style={{ width: '100%', padding: '0.5rem', border: '1px solid #ccc', borderRadius: '4px' }}
                                rows="4"
                                value={resolutionNote}
                                onChange={(e) => setResolutionNote(e.target.value)}
                                placeholder="Describe how the issue was resolved..."
                            />
                        </div>

                        <div style={{ marginBottom: '1.5rem' }}>
                            <label style={{ display: 'block', marginBottom: '0.5rem' }}>After Image (Optional)</label>
                            <input type="file" accept="image/*" onChange={handleImageUpload} />
                            {afterImage && (
                                <div style={{ marginTop: '0.5rem' }}>
                                    <img src={afterImage} alt="After Preview" style={{ maxWidth: '100%', maxHeight: '150px', borderRadius: '4px' }} />
                                </div>
                            )}
                        </div>

                        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
                            <button className="btn btn-outline" onClick={() => setResolvingId(null)}>Cancel</button>
                            <button className="btn btn-primary" onClick={() => handleStatusChange(resolvingId, "Resolved")}>Submit Resolution</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
