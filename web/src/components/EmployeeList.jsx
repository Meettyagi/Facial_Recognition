import { useState, useEffect } from 'react';
import { getEmployees, deleteEmployee } from '../api';

export default function EmployeeList() {
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            const data = await getEmployees();
            setEmployees(data.employees);
        } catch (err) {
            console.error('Failed to load employees:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (employeeId, name) => {
        if (!confirm(`Are you sure you want to delete employee ${name}?`)) {
            return;
        }

        try {
            await deleteEmployee(employeeId);
            setEmployees(employees.filter(emp => emp.employee_id !== employeeId));
        } catch (err) {
            alert('Failed to delete employee');
        }
    };

    const filteredEmployees = employees.filter(emp =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return <div className="loading">🔄 Loading employees...</div>;
    }

    return (
        <div className="employee-list-container">
            <div className="list-header">
                <h2>👥 Employee Management</h2>
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="🔍 Search by name, ID, or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="stats-row">
                <div className="stat-card">
                    <div className="stat-value">{employees.length}</div>
                    <div className="stat-label">Total Employees</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {employees.filter(e => e.has_face_registered).length}
                    </div>
                    <div className="stat-label">With Face Registered</div>
                </div>
                <div className="stat-card">
                    <div className="stat-value">
                        {employees.filter(e => e.is_active).length}
                    </div>
                    <div className="stat-label">Active</div>
                </div>
            </div>

            {filteredEmployees.length === 0 ? (
                <div className="empty-state">
                    <p>No employees found</p>
                </div>
            ) : (
                <div className="employee-table">
                    <table>
                        <thead>
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Role</th>
                                <th>Face</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEmployees.map((emp) => (
                                <tr key={emp.employee_id}>
                                    <td><strong>{emp.employee_id}</strong></td>
                                    <td>{emp.name}</td>
                                    <td>{emp.email}</td>
                                    <td>{emp.department || '-'}</td>
                                    <td>
                                        <span className={`badge ${emp.role}`}>
                                            {emp.role}
                                        </span>
                                    </td>
                                    <td>
                                        {emp.has_face_registered ? (
                                            <span className="badge success">✓ Registered</span>
                                        ) : (
                                            <span className="badge warning">✗ Missing</span>
                                        )}
                                    </td>
                                    <td>
                                        {emp.is_active ? (
                                            <span className="badge success">Active</span>
                                        ) : (
                                            <span className="badge error">Inactive</span>
                                        )}
                                    </td>
                                    <td>
                                        {emp.role !== 'admin' && (
                                            <button
                                                className="btn-delete"
                                                onClick={() => handleDelete(emp.employee_id, emp.name)}
                                            >
                                                🗑️ Delete
                                            </button>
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
