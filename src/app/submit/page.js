"use client";
import { useState, useEffect } from "react";
import "./submit.css";

export default function SubmitComplaint() {
    const [formData, setFormData] = useState({
        title: "",
        category: "Garbage Collection",
        description: "",
        location: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [loading, setLoading] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        const role = localStorage.getItem('role');
        if (!token) {
            window.location.href = '/login?redirect=/submit';
        } else if (role === 'admin') {
            window.location.href = '/admin';
        } else if (role === 'official') {
            window.location.href = '/official';
        } else {
            setCheckingAuth(false);
        }
    }, []);

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImageFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const token = localStorage.getItem('token');
        if (!token) {
            alert("Please login first");
            window.location.href = '/login';
            return;
        }

        const submitData = new FormData();
        submitData.append('title', formData.title);
        submitData.append('category', formData.category);
        submitData.append('location', formData.location);
        submitData.append('description', formData.description);

        if (imageFile) {
            submitData.append('beforeImage', imageFile);
        }

        try {
            const res = await fetch('http://localhost:5000/api/complaints', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: submitData
            });

            if (res.ok) {
                alert("Complaint lodged successfully!");
                window.location.href = "/dashboard";
            } else {
                const data = await res.json();
                alert(data.message || "Failed to submit complaint");
                setLoading(false);
            }
        } catch (error) {
            console.error("Submission Error:", error);
            alert("Error connecting to server");
            setLoading(false);
        }
    };

    return (
        <div className="submit-container container">
            <div className="submit-header">
                <h1>Report a Grievance</h1>
                <p>Your voice matters. Let us know what needs fixing by Gunaso.</p>
            </div>

            {checkingAuth ? (
                <div>Checking authentication...</div>
            ) : (
                <form className="submit-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="title">Issue Title</label>
                        <input
                            type="text"
                            id="title"
                            placeholder="e.g. Broken Street Light"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            required
                        />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="category">Category</label>
                            <select
                                id="category"
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                            >
                                <option>Garbage Collection</option>
                                <option>Roads & Potholes</option>
                                <option>Water Supply</option>
                                <option>Electricity/Street Lights</option>
                                <option>Parks & Gardens</option>
                                <option>River Pollution</option>
                                <option>Landslide</option>
                                <option>Flood</option>
                                <option>Other Natural Calamities</option>
                                <option>Other</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="location">Location</label>
                            <input
                                type="text"
                                id="location"
                                placeholder="e.g. Main Market, Sector 4"
                                value={formData.location}
                                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                required
                            />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="description">Detailed Description</label>
                        <textarea
                            id="description"
                            rows="5"
                            placeholder="Describe the issue in detail..."
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            required
                        ></textarea>
                    </div>

                    <div className="form-group">
                        <label>Upload Photo (Optional)</label>
                        <div className="file-upload-area" style={{ position: 'relative' }}>
                            <input type="file" accept="image/*" onChange={handleImageUpload} style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer' }} />
                            <p>Click to upload or drag and drop</p>
                        </div>
                        {previewUrl && (
                            <div style={{ marginTop: '10px' }}>
                                <img src={previewUrl} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }} />
                            </div>
                        )}
                    </div>

                    <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={loading}>
                        {loading ? "Submitting..." : "Submit Complaint"}
                    </button>
                </form>
            )}
        </div>
    );
}
