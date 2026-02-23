import { useState, useEffect } from 'react';
import { getAttendanceReport, getTodayStats } from '../api';

export default function AttendanceReport() {
    const [stats, setStats] = useState(null);
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [dateRange, setDateRange] = useState({
        start: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    useEffect(() => {
        loadTodayStats();
        loadReport();
    }, []);

    const loadTodayStats = async () => {
        try {
            const data = await getTodayStats();
            setStats(data);
        } catch (err) {
            console.error('Failed to load stats:', err);
        }
    };

    const loadReport = async () => {
        setLoading(true);
        try {
            const data = await getAttendanceReport(dateRange.start, dateRange.end);
            setRecords(data.records);
        } catch (err) {
            console.error('Failed to load report:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDateChange = (field, value) => {
        setDateRange({ ...dateRange, [field]: value });
    };

    const handleSearch = () => {
        loadReport();
    };

    const exportToCSV = () => {
        const headers = ['Date', 'Time', 'Employee ID', 'Name', 'Confidence', 'Status'];
        const rows = records.map(r => [
            r.date,
            new Date(r.timestamp).toLocaleTimeString(),
            r.employee_id,
            r.employee_name,
            (r.confidence * 100).toFixed(2) + '%',
            r.status
        ]);

        const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `attendance_${dateRange.start}_to_${dateRange.end}.csv`;
        a.click();
    };

    return (
        <div className="attendance-report-container">
            <h2>📊 Attendance Reports</h2>

            {/* Today's Stats */}
            {stats && (
                <div className="stats-row">
                    <div className="stat-card">
                        <div className="stat-value">{stats.total_employees}</div>
                        <div className="stat-label">Total Employees</div>
                    </div>
                    <div className="stat-card success">
                        <div className="stat-value">{stats.present_today}</div>
                        <div className="stat-label">Present Today</div>
                    </div>
                    <div className="stat-card warning">
                        <div className="stat-value">{stats.absent_today}</div>
                        <div className="stat-label">Absent Today</div>
                    </div>
                    <div className="stat-card info">
                        <div className="stat-value">{stats.attendance_rate}%</div>
                        <div className="stat-label">Attendance Rate</div>
                    </div>
                </div>
            )}

            {/* Date Range Filter */}
            <div className="filter-section glass-card">
                <div className="filter-row">
                    <div className="form-group">
                        <label>Start Date</label>
                        <input
                            type="date"
                            value={dateRange.start}
                            onChange={(e) => handleDateChange('start', e.target.value)}
                        />
                    </div>
                    <div className="form-group">
                        <label>End Date</label>
                        <input
                            type="date"
                            value={dateRange.end}
                            onChange={(e) => handleDateChange('end', e.target.value)}
                        />
                    </div>
                    <button className="btn-primary" onClick={handleSearch}>
                        🔍 Search
                    </button>
                    {records.length > 0 && (
                        <button className="btn-secondary" onClick={exportToCSV}>
                            📥 Export CSV
                        </button>
                    )}
                </div>
            </div>

            {/* Attendance Records */}
            {loading ? (
                <div className="loading">🔄 Loading records...</div>
            ) : records.length === 0 ? (
                <div className="empty-state">
                    <p>No attendance records found for this period</p>
                </div>
            ) : (
                <div className="attendance-table">
                    <div className="table-header">
                        <h3>Attendance Records ({records.length})</h3>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Confidence</th>
                                <th>Status</th>
                                <th>Location</th>
                            </tr>
                        </thead>
                        <tbody>
                            {records.map((record, index) => (
                                <tr key={index}>
                                    <td>{record.date}</td>
                                    <td>{new Date(record.timestamp).toLocaleTimeString()}</td>
                                    <td><strong>{record.employee_id}</strong></td>
                                    <td>{record.employee_name}</td>
                                    <td>
                                        <span className="confidence-badge">
                                            {(record.confidence * 100).toFixed(1)}%
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`badge ${record.status}`}>
                                            {record.status}
                                        </span>
                                    </td>
                                    <td>
                                        {record.location ? (
                                            <span className="location-badge">
                                                📍 {record.location.latitude.toFixed(4)}, {record.location.longitude.toFixed(4)}
                                            </span>
                                        ) : (
                                            '-'
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
