import { useState } from 'react';
import { registerEmployee } from '../api';

export default function RegisterEmployee() {
    const [formData, setFormData] = useState({
        employee_id: '',
        name: '',
        email: '',
        password: '',
        department: '',
        phone: ''
    });
    const [file, setFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => setPreview(reader.result);
            reader.readAsDataURL(selectedFile);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file) {
            setError('Please select a photo');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        try {
            const data = new FormData();
            data.append('file', file);
            data.append('employee_id', formData.employee_id);
            data.append('name', formData.name);
            data.append('email', formData.email);
            data.append('password', formData.password);
            if (formData.department) data.append('department', formData.department);
            if (formData.phone) data.append('phone', formData.phone);

            const response = await registerEmployee(data);

            setResult({
                type: 'success',
                message: `✅ Employee ${formData.name} registered successfully!`,
                details: response
            });

            // Reset form
            setFormData({
                employee_id: '',
                name: '',
                email: '',
                password: '',
                department: '',
                phone: ''
            });
            setFile(null);
            setPreview(null);
        } catch (err) {
            setError(err.response?.data?.detail || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-container">
            <h2>👤 Register New Employee</h2>
            <p className="subtitle">Upload employee photo and enter details</p>

            <form onSubmit={handleSubmit} className="register-form">
                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="employee_id">Employee ID *</label>
                        <input
                            id="employee_id"
                            name="employee_id"
                            type="text"
                            value={formData.employee_id}
                            onChange={handleInputChange}
                            placeholder="EMP001"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="name">Full Name *</label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleInputChange}
                            placeholder="John Doe"
                            required
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="email">Email *</label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            placeholder="john@company.com"
                            required
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="password">Password *</label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            value={formData.password}
                            onChange={handleInputChange}
                            placeholder="Minimum 6 characters"
                            required
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-row">
                    <div className="form-group">
                        <label htmlFor="department">Department</label>
                        <input
                            id="department"
                            name="department"
                            type="text"
                            value={formData.department}
                            onChange={handleInputChange}
                            placeholder="Operations"
                            disabled={loading}
                        />
                    </div>

                    <div className="form-group">
                        <label htmlFor="phone">Phone</label>
                        <input
                            id="phone"
                            name="phone"
                            type="tel"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="+1234567890"
                            disabled={loading}
                        />
                    </div>
                </div>

                <div className="form-group">
                    <label htmlFor="photo">Face Photo *</label>
                    <input
                        id="photo"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={loading}
                    />
                    {preview && (
                        <div className="image-preview">
                            <img src={preview} alt="Preview" />
                        </div>
                    )}
                </div>

                <button type="submit" className="btn-primary" disabled={loading || !file}>
                    {loading ? '🔄 Registering...' : '✅ Register Employee'}
                </button>
            </form>

            {error && (
                <div className="result-card error">
                    <h3>❌ Error</h3>
                    <p>{error}</p>
                </div>
            )}

            {result && (
                <div className={`result-card ${result.type}`}>
                    <h3>{result.message}</h3>
                    <div className="result-details">
                        <p><strong>Employee ID:</strong> {result.details.employee_id}</p>
                        <p><strong>Embedding ID:</strong> {result.details.id}</p>
                        <p><strong>Embedding Shape:</strong> {result.details.embedding_shape.join(' × ')}</p>
                    </div>
                </div>
            )}
        </div>
    );
}
