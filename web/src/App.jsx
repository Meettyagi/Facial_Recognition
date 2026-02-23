import { useState, useEffect } from 'react';
import Login from './components/Login';
import RegisterEmployee from './components/Register';
import EmployeeList from './components/EmployeeList';
import AttendanceReport from './components/AttendanceReport';
import { getStats } from './api';
import './index.css';

function App() {
    const [user, setUser] = useState(null);
    const [activeTab, setActiveTab] = useState('register');
    const [stats, setStats] = useState(null);

    useEffect(() => {
        // Check for stored user
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    useEffect(() => {
        if (user) {
            loadStats();
            const interval = setInterval(loadStats, 10000); // Refresh every 10s
            return () => clearInterval(interval);
        }
    }, [user]);

    const loadStats = async () => {
        try {
            const data = await getStats();
            setStats(data);
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    };

    const handleLoginSuccess = (userData) => {
        setUser(userData);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
    };

    // Show login if not authenticated
    if (!user) {
        return <Login onLoginSuccess={handleLoginSuccess} />;
    }

    return (
        <div className="app">
            <header className="app-header">
                <div className="header-content">
                    <div className="header-left">
                        <h1>🎯 Attendance Management System</h1>
                        <p className="subtitle">Admin Dashboard</p>
                    </div>
                    <div className="header-right">
                        <div className="user-info">
                            <span className="user-name">👤 {user.name}</span>
                            <span className="user-role badge admin">{user.role}</span>
                        </div>
                        <button className="btn-logout" onClick={handleLogout}>
                            🚪 Logout
                        </button>
                    </div>
                </div>
            </header>

            {/* System Stats */}
            {stats && (
                <div className="dashboard-stats">
                    <div className="stat-card">
                        <div className="stat-icon">👥</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.total_employees}</div>
                            <div className="stat-label">Employees</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📸</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.total_embeddings}</div>
                            <div className="stat-label">Face Registered</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">✅</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.attendance_today?.present_today || 0}</div>
                            <div className="stat-label">Present Today</div>
                        </div>
                    </div>
                    <div className="stat-card">
                        <div className="stat-icon">📊</div>
                        <div className="stat-info">
                            <div className="stat-value">{stats.attendance_today?.attendance_rate || 0}%</div>
                            <div className="stat-label">Attendance Rate</div>
                        </div>
                    </div>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="tabs">
                <button
                    className={`tab ${activeTab === 'register' ? 'active' : ''}`}
                    onClick={() => setActiveTab('register')}
                >
                    ➕ Register Employee
                </button>
                <button
                    className={`tab ${activeTab === 'employees' ? 'active' : ''}`}
                    onClick={() => setActiveTab('employees')}
                >
                    👥 Employee List
                </button>
                <button
                    className={`tab ${activeTab === 'reports' ? 'active' : ''}`}
                    onClick={() => setActiveTab('reports')}
                >
                    📊 Attendance Reports
                </button>
            </div>

            {/* Tab Content */}
            <div className="tab-content">
                {activeTab === 'register' && <RegisterEmployee />}
                {activeTab === 'employees' && <EmployeeList />}
                {activeTab === 'reports' && <AttendanceReport />}
            </div>

            {/* Footer */}
            <footer className="app-footer">
                <div className="footer-content">
                    <div className="privacy-badge">
                        <span className="badge-icon">🔒</span>
                        <div className="badge-text">
                            <strong>Privacy Guaranteed</strong>
                            <p>Images processed in-memory only • Never stored • Only embeddings persisted</p>
                        </div>
                    </div>
                    <div className="tech-info">
                        <p>Powered by ArcFace (buffalo_l) • 512-D Embeddings • MongoDB</p>
                    </div>
                </div>
            </footer>
        </div>
    );
}

export default App;
