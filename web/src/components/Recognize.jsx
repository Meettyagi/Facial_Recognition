import { useState } from 'react';
import { recognizeFace } from '../api';

export default function Recognize() {
    const [selectedFile, setSelectedFile] = useState(null);
    const [preview, setPreview] = useState(null);
    const [threshold, setThreshold] = useState(0.5);
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState(null);
    const [error, setError] = useState(null);

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreview(URL.createObjectURL(file));
            setResult(null);
            setError(null);
        }
    };

    const handleRecognize = async () => {
        if (!selectedFile) {
            setError('Please select an image first');
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const response = await recognizeFace(selectedFile, threshold);
            setResult(response);
        } catch (err) {
            setError(err.response?.data?.detail || 'Recognition failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setSelectedFile(null);
        setPreview(null);
        setResult(null);
        setError(null);
    };

    return (
        <div className="card">
            <h2>Recognize Face</h2>
            <p>Upload a photo to check if this face is registered in the system.</p>

            <div className="upload-area" onClick={() => document.getElementById('recognize-file').click()}>
                <input
                    id="recognize-file"
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                />
                <div className="upload-icon">🔍</div>
                <div className="upload-text">
                    <strong>Click to upload</strong> or drag and drop
                    <br />
                    <small>PNG, JPG, JPEG (max 10MB)</small>
                </div>
            </div>

            {preview && (
                <div className="preview-container">
                    <img src={preview} alt="Preview" className="preview-image" />

                    <div style={{ marginBottom: '1rem' }}>
                        <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)' }}>
                            Similarity Threshold: {threshold.toFixed(2)}
                        </label>
                        <input
                            type="range"
                            min="0.3"
                            max="0.9"
                            step="0.05"
                            value={threshold}
                            onChange={(e) => setThreshold(parseFloat(e.target.value))}
                            style={{ width: '100%' }}
                        />
                        <small style={{ color: 'var(--text-muted)' }}>
                            Lower = more lenient, Higher = more strict
                        </small>
                    </div>

                    <div style={{ display: 'flex', gap: '1rem' }}>
                        <button
                            className="btn btn-primary"
                            onClick={handleRecognize}
                            disabled={loading}
                            style={{ flex: 1, position: 'relative' }}
                        >
                            {loading && <span className="spinner"></span>}
                            {loading ? 'Recognizing...' : 'Recognize Face'}
                        </button>
                        <button
                            className="btn btn-secondary"
                            onClick={handleReset}
                            disabled={loading}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {result && (
                <div className={`alert ${result.match ? 'alert-success' : 'alert-info'}`}>
                    <strong>{result.match ? '✅ Match Found!' : '❌ No Match'}</strong>
                    <br />
                    {result.message}
                    <br />
                    {result.match && (
                        <small>User ID: {result.user_id}</small>
                    )}
                    <br />
                    <small>Similarity: {(result.similarity * 100).toFixed(2)}%</small>
                </div>
            )}

            {error && (
                <div className="alert alert-error">
                    <strong>❌ Error</strong>
                    <br />
                    {error}
                </div>
            )}
        </div>
    );
}
