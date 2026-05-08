const API_BASE = 'http://localhost:8000/api';

const state = {
    user: null,
    token: localStorage.getItem('token'),
    currentPage: 'dashboard',
    data: {
        patients: [],
        entries: [],
        users: [],
        stats: {}
    },
    pagination: {
        page: 1,
        pageSize: 10,
        total: 0
    }
};

const api = {
    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const headers = {
            'Content-Type': 'application/json',
            ...(state.token && { Authorization: `Bearer ${state.token}` }),
            ...options.headers
        };

        try {
            const response = await fetch(url, { ...options, headers });
            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.detail || 'Request failed');
            }
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },

    get: (endpoint) => api.request(endpoint),
    post: (endpoint, data) => api.request(endpoint, { method: 'POST', body: JSON.stringify(data) }),
    put: (endpoint, data) => api.request(endpoint, { method: 'PUT', body: JSON.stringify(data) }),
    delete: (endpoint) => api.request(endpoint, { method: 'DELETE' })
};

const ui = {
    showToast: (message, type = 'success') => {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'times-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
        `;
        container.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
    },

    showLoading: () => '<div class="loading"><div class="spinner"></div></div>',

    renderPage: (pageName) => {
        const contentArea = document.getElementById('content-area');
        const pageTitles = {
            dashboard: 'Dashboard',
            logbook: 'Logbook Entries',
            patients: 'Patient Management',
            users: 'User Management',
            analytics: 'AI Analytics',
            reports: 'Reports',
            profile: 'Profile'
        };
        
        document.getElementById('display-name').textContent = state.user?.username || 'User';
        document.getElementById('display-role').textContent = state.user?.role || 'Role';
        document.querySelector('.page-title').textContent = pageTitles[pageName] || 'Dashboard';

        const routes = {
            dashboard: pages.dashboard,
            logbook: pages.logbook,
            patients: pages.patients,
            users: pages.users,
            analytics: pages.analytics,
            reports: pages.reports,
            profile: pages.profile
        };

        if (pageName === 'logout') {
            auth.logout();
            return;
        }

        contentArea.innerHTML = ui.showLoading();
        
        setTimeout(() => {
            contentArea.innerHTML = routes[pageName] ? routes[pageName]() : pages.dashboard();
            if (pageName === 'dashboard') pages.initDashboard();
            if (pageName === 'analytics') pages.initAnalytics();
            if (pageName === 'logbook') pages.initLogbook();
            if (pageName === 'patients') pages.initPatients();
            if (pageName === 'users') pages.initUsers();
        }, 300);
    }
};

const auth = {
    login: async (username, password) => {
        try {
            const data = await api.post('/auth/login/', { username, password });
            state.token = data.access;
            state.user = data.user;
            localStorage.setItem('token', data.access);
            localStorage.setItem('user', JSON.stringify(data.user));
            document.getElementById('login-modal').classList.remove('active');
            ui.showToast('Welcome back, ' + data.user.username + '!', 'success');
            ui.renderPage('dashboard');
        } catch (error) {
            ui.showToast('Invalid credentials', 'error');
        }
    },

    logout: () => {
        state.token = null;
        state.user = null;
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        document.getElementById('login-modal').classList.add('active');
    },

    checkAuth: () => {
        const userData = localStorage.getItem('user');
        if (userData && state.token) {
            state.user = JSON.parse(userData);
            document.getElementById('login-modal').classList.remove('active');
            ui.renderPage('dashboard');
        }
    }
};

const pages = {
    dashboard: () => {
        return `
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon primary">
                        <i class="fas fa-users"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Total Patients</h3>
                        <div class="stat-value" id="total-patients">-</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon success">
                        <i class="fas fa-user-check"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Active Patients</h3>
                        <div class="stat-value" id="active-patients">-</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon warning">
                        <i class="fas fa-book-medical"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Total Entries</h3>
                        <div class="stat-value" id="total-entries">-</div>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon danger">
                        <i class="fas fa-calendar-day"></i>
                    </div>
                    <div class="stat-info">
                        <h3>Today's Entries</h3>
                        <div class="stat-value" id="today-entries">-</div>
                    </div>
                </div>
            </div>

            <div class="charts-grid">
                <div class="chart-container">
                    <div class="chart-header">
                        <h3 class="chart-title">Entries by Type</h3>
                    </div>
                    <div class="chart-wrapper">
                        <canvas id="entriesByTypeChart"></canvas>
                    </div>
                </div>
                <div class="chart-container">
                    <div class="chart-header">
                        <h3 class="chart-title">Entries by Priority</h3>
                    </div>
                    <div class="chart-wrapper">
                        <canvas id="entriesByPriorityChart"></canvas>
                    </div>
                </div>
            </div>

            <div class="card">
                <div class="card-header">
                    <h3 class="card-title">Recent Logbook Entries</h3>
                    <button class="btn btn-outline btn-sm" onclick="ui.renderPage('logbook')">
                        View All
                    </button>
                </div>
                <div id="recent-entries-table">
                    ${ui.showLoading()}
                </div>
            </div>
        `;
    },

    initDashboard: async () => {
        try {
            const stats = await api.get('/dashboard/stats/');
            
            document.getElementById('total-patients').textContent = stats.total_patients;
            document.getElementById('active-patients').textContent = stats.active_patients;
            document.getElementById('total-entries').textContent = stats.total_entries;
            document.getElementById('today-entries').textContent = stats.today_entries;

            const typeData = stats.entries_by_type.reduce((acc, item) => {
                acc[item.entry_type] = item.count;
                return acc;
            }, {});
            
            new Chart(document.getElementById('entriesByTypeChart'), {
                type: 'doughnut',
                data: {
                    labels: Object.keys(typeData).map(k => k.replace('_', ' ').toUpperCase()),
                    datasets: [{
                        data: Object.values(typeData),
                        backgroundColor: ['#0D9488', '#F59E0B', '#3B82F6', '#10B981']
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });

            const priorityData = stats.entries_by_priority.reduce((acc, item) => {
                acc[item.priority] = item.count;
                return acc;
            }, {});
            
            new Chart(document.getElementById('entriesByPriorityChart'), {
                type: 'bar',
                data: {
                    labels: Object.keys(priorityData).map(k => k.toUpperCase()),
                    datasets: [{
                        label: 'Count',
                        data: Object.values(priorityData),
                        backgroundColor: ['#EF4444', '#F59E0B', '#3B82F6', '#10B981']
                    }]
                },
                options: { 
                    responsive: true, 
                    maintainAspectRatio: false,
                    scales: { y: { beginAtZero: true } }
                }
            });

            const entriesTable = document.getElementById('recent-entries-table');
            if (stats.recent_entries.length > 0) {
                entriesTable.innerHTML = `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Entry ID</th>
                                <th>Title</th>
                                <th>Type</th>
                                <th>User</th>
                                <th>Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${stats.recent_entries.map(entry => `
                                <tr>
                                    <td>${entry.entry_id}</td>
                                    <td>${entry.title}</td>
                                    <td><span class="tag tag-primary">${entry.entry_type.replace('_', ' ')}</span></td>
                                    <td>${entry.user_name}</td>
                                    <td>${new Date(entry.created_at).toLocaleDateString()}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                entriesTable.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><h3>No entries yet</h3><p>Create your first logbook entry</p></div>';
            }
        } catch (error) {
            console.error('Failed to load dashboard:', error);
        }
    },

    logbook: () => {
        return `
            <div class="page-header">
                <h2>Logbook Entries</h2>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="pages.showEntryModal()">
                        <i class="fas fa-plus"></i> New Entry
                    </button>
                </div>
            </div>
            
            <div class="filters-bar">
                <select class="filter-select" id="entry-type-filter">
                    <option value="">All Types</option>
                    <option value="patient_care">Patient Care</option>
                    <option value="procedure">Procedure</option>
                    <option value="observation">Observation</option>
                    <option value="medication">Medication</option>
                </select>
                <select class="filter-select" id="priority-filter">
                    <option value="">All Priorities</option>
                    <option value="critical">Critical</option>
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                </select>
                <input type="text" class="filter-select" placeholder="Search entries..." id="entry-search">
                <button class="btn btn-outline" onclick="pages.loadEntries()">
                    <i class="fas fa-filter"></i> Filter
                </button>
            </div>

            <div class="card">
                <div id="entries-table">
                    ${ui.showLoading()}
                </div>
                <div class="pagination" id="entries-pagination"></div>
            </div>

            <div id="entry-modal" class="modal">
                <div class="modal-content" style="width: 600px; padding: 30px;">
                    <div class="card-header">
                        <h3 class="card-title" id="entry-modal-title">New Logbook Entry</h3>
                        <button class="btn btn-outline btn-sm" onclick="pages.closeEntryModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="entry-form">
                        <input type="hidden" id="entry-id">
                        <div class="form-group">
                            <label><i class="fas fa-heading"></i> Title</label>
                            <input type="text" class="form-control" id="entry-title" required>
                        </div>
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-tag"></i> Entry Type</label>
                                <select class="form-control" id="entry-type" required>
                                    <option value="">Select Type</option>
                                    <option value="patient_care">Patient Care</option>
                                    <option value="procedure">Procedure</option>
                                    <option value="observation">Observation</option>
                                    <option value="medication">Medication</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-exclamation-circle"></i> Priority</label>
                                <select class="form-control" id="entry-priority">
                                    <option value="low">Low</option>
                                    <option value="medium" selected>Medium</option>
                                    <option value="high">High</option>
                                    <option value="critical">Critical</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-user"></i> Patient (Optional)</label>
                            <select class="form-control" id="entry-patient">
                                <option value="">No patient</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-align-left"></i> Description</label>
                            <textarea class="form-control" id="entry-description" rows="4" required></textarea>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-sticky-note"></i> Notes</label>
                            <textarea class="form-control" id="entry-notes" rows="2"></textarea>
                        </div>
                        <div class="page-actions">
                            <button type="button" class="btn btn-outline" onclick="pages.closeEntryModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Save Entry
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    initLogbook: async () => {
        await pages.loadEntries();
        try {
            const patients = await api.get('/patients/');
            const select = document.getElementById('entry-patient');
            patients.results.forEach(p => {
                const option = document.createElement('option');
                option.value = p.id;
                option.textContent = `${p.patient_id} - ${p.name}`;
                select.appendChild(option);
            });
        } catch (e) {}
    },

    loadEntries: async () => {
        const type = document.getElementById('entry-type-filter')?.value || '';
        const priority = document.getElementById('priority-filter')?.value || '';
        const search = document.getElementById('entry-search')?.value || '';
        
        let url = '/logbook/?';
        if (type) url += `entry_type=${type}&`;
        if (priority) url += `priority=${priority}&`;
        if (search) url += `search=${search}&`;
        
        try {
            const data = await api.get(url);
            const table = document.getElementById('entries-table');
            
            if (data.results.length > 0) {
                table.innerHTML = `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Entry ID</th>
                                <th>Title</th>
                                <th>Type</th>
                                <th>Priority</th>
                                <th>Patient</th>
                                <th>User</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.results.map(entry => `
                                <tr>
                                    <td>${entry.entry_id}</td>
                                    <td>${entry.title}</td>
                                    <td><span class="tag tag-primary">${entry.entry_type.replace('_', ' ')}</span></td>
                                    <td><span class="tag tag-${entry.priority === 'critical' ? 'danger' : entry.priority === 'high' ? 'warning' : 'success'}">${entry.priority}</span></td>
                                    <td>${entry.patient_name || '-'}</td>
                                    <td>${entry.user_name}</td>
                                    <td>${new Date(entry.created_at).toLocaleDateString()}</td>
                                    <td>
                                        <button class="btn btn-outline btn-sm" onclick="pages.editEntry(${entry.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-danger btn-sm" onclick="pages.deleteEntry(${entry.id})">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                table.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><h3>No entries found</h3><p>Create your first logbook entry</p></div>';
            }
        } catch (error) {
            console.error('Failed to load entries:', error);
        }
    },

    showEntryModal: () => {
        document.getElementById('entry-modal-title').textContent = 'New Logbook Entry';
        document.getElementById('entry-form').reset();
        document.getElementById('entry-id').value = '';
        document.getElementById('entry-modal').classList.add('active');
    },

    closeEntryModal: () => {
        document.getElementById('entry-modal').classList.remove('active');
    },

    editEntry: async (id) => {
        try {
            const entry = await api.get(`/logbook/${id}/`);
            document.getElementById('entry-modal-title').textContent = 'Edit Logbook Entry';
            document.getElementById('entry-id').value = entry.id;
            document.getElementById('entry-title').value = entry.title;
            document.getElementById('entry-type').value = entry.entry_type;
            document.getElementById('entry-priority').value = entry.priority;
            document.getElementById('entry-patient').value = entry.patient || '';
            document.getElementById('entry-description').value = entry.description;
            document.getElementById('entry-notes').value = entry.notes || '';
            document.getElementById('entry-modal').classList.add('active');
        } catch (error) {
            ui.showToast('Failed to load entry', 'error');
        }
    },

    deleteEntry: async (id) => {
        if (!confirm('Are you sure you want to delete this entry?')) return;
        try {
            await api.delete(`/logbook/${id}/`);
            ui.showToast('Entry deleted successfully', 'success');
            pages.loadEntries();
        } catch (error) {
            ui.showToast('Failed to delete entry', 'error');
        }
    },

    patients: () => {
        return `
            <div class="page-header">
                <h2>Patient Management</h2>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="pages.showPatientModal()">
                        <i class="fas fa-plus"></i> Add Patient
                    </button>
                </div>
            </div>

            <div class="filters-bar">
                <input type="text" class="filter-select" placeholder="Search patients..." id="patient-search">
                <select class="filter-select" id="patient-status-filter">
                    <option value="">All Status</option>
                    <option value="admitted">Admitted</option>
                    <option value="discharged">Discharged</option>
                    <option value="deceased">Deceased</option>
                </select>
                <button class="btn btn-outline" onclick="pages.loadPatients()">
                    <i class="fas fa-filter"></i> Filter
                </button>
            </div>

            <div class="card">
                <div id="patients-table">
                    ${ui.showLoading()}
                </div>
            </div>

            <div id="patient-modal" class="modal">
                <div class="modal-content" style="width: 600px; padding: 30px;">
                    <div class="card-header">
                        <h3 class="card-title" id="patient-modal-title">Add Patient</h3>
                        <button class="btn btn-outline btn-sm" onclick="pages.closePatientModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="patient-form">
                        <input type="hidden" id="patient-id">
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-id-card"></i> Patient ID</label>
                                <input type="text" class="form-control" id="patient-id-input" required>
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-user"></i> Name</label>
                                <input type="text" class="form-control" id="patient-name" required>
                            </div>
                        </div>
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-birthday-cake"></i> Age</label>
                                <input type="number" class="form-control" id="patient-age" required>
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-venus-mars"></i> Gender</label>
                                <select class="form-control" id="patient-gender" required>
                                    <option value="">Select</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-diagnoses"></i> Diagnosis</label>
                            <textarea class="form-control" id="patient-diagnosis" rows="2"></textarea>
                        </div>
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-phone"></i> Phone</label>
                                <input type="text" class="form-control" id="patient-phone">
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-tint"></i> Blood Type</label>
                                <select class="form-control" id="patient-blood">
                                    <option value="">Unknown</option>
                                    <option value="A+">A+</option>
                                    <option value="A-">A-</option>
                                    <option value="B+">B+</option>
                                    <option value="B-">B-</option>
                                    <option value="O+">O+</option>
                                    <option value="O-">O-</option>
                                    <option value="AB+">AB+</option>
                                    <option value="AB-">AB-</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group">
                            <label><i class="fas fa-address-card"></i> Address</label>
                            <textarea class="form-control" id="patient-address" rows="2"></textarea>
                        </div>
                        <div class="page-actions">
                            <button type="button" class="btn btn-outline" onclick="pages.closePatientModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Save Patient
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    initPatients: () => pages.loadPatients(),

    loadPatients: async () => {
        const search = document.getElementById('patient-search')?.value || '';
        const status = document.getElementById('patient-status-filter')?.value || '';
        
        let url = '/patients/?';
        if (search) url += `search=${search}&`;
        if (status) url += `status=${status}&`;
        
        try {
            const data = await api.get(url);
            const table = document.getElementById('patients-table');
            
            if (data.results.length > 0) {
                table.innerHTML = `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Patient ID</th>
                                <th>Name</th>
                                <th>Age</th>
                                <th>Gender</th>
                                <th>Diagnosis</th>
                                <th>Status</th>
                                <th>Admitted</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.results.map(p => `
                                <tr>
                                    <td>${p.patient_id}</td>
                                    <td>${p.name}</td>
                                    <td>${p.age}</td>
                                    <td>${p.gender}</td>
                                    <td>${p.diagnosis?.substring(0, 30) || '-'}...</td>
                                    <td><span class="tag tag-${p.status === 'admitted' ? 'success' : p.status === 'discharged' ? 'warning' : 'danger'}">${p.status}</span></td>
                                    <td>${new Date(p.admitted_date).toLocaleDateString()}</td>
                                    <td>
                                        <button class="btn btn-outline btn-sm" onclick="pages.editPatient(${p.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                        <button class="btn btn-danger btn-sm" onclick="pages.deletePatient(${p.id})">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                table.innerHTML = '<div class="empty-state"><i class="fas fa-users"></i><h3>No patients found</h3></div>';
            }
        } catch (error) {
            console.error('Failed to load patients:', error);
        }
    },

    showPatientModal: () => {
        document.getElementById('patient-modal-title').textContent = 'Add Patient';
        document.getElementById('patient-form').reset();
        document.getElementById('patient-id').value = '';
        document.getElementById('patient-modal').classList.add('active');
    },

    closePatientModal: () => {
        document.getElementById('patient-modal').classList.remove('active');
    },

    editPatient: async (id) => {
        try {
            const patient = await api.get(`/patients/${id}/`);
            document.getElementById('patient-modal-title').textContent = 'Edit Patient';
            document.getElementById('patient-id').value = patient.id;
            document.getElementById('patient-id-input').value = patient.patient_id;
            document.getElementById('patient-name').value = patient.name;
            document.getElementById('patient-age').value = patient.age;
            document.getElementById('patient-gender').value = patient.gender;
            document.getElementById('patient-diagnosis').value = patient.diagnosis || '';
            document.getElementById('patient-phone').value = patient.phone || '';
            document.getElementById('patient-blood').value = patient.blood_type || '';
            document.getElementById('patient-address').value = patient.address || '';
            document.getElementById('patient-modal').classList.add('active');
        } catch (error) {
            ui.showToast('Failed to load patient', 'error');
        }
    },

    deletePatient: async (id) => {
        if (!confirm('Are you sure you want to delete this patient?')) return;
        try {
            await api.delete(`/patients/${id}/`);
            ui.showToast('Patient deleted successfully', 'success');
            pages.loadPatients();
        } catch (error) {
            ui.showToast('Failed to delete patient', 'error');
        }
    },

    users: () => {
        return `
            <div class="page-header">
                <h2>User Management</h2>
                <div class="page-actions">
                    <button class="btn btn-primary" onclick="pages.showUserModal()">
                        <i class="fas fa-plus"></i> Add User
                    </button>
                </div>
            </div>

            <div class="card">
                <div id="users-table">
                    ${ui.showLoading()}
                </div>
            </div>

            <div id="user-modal" class="modal">
                <div class="modal-content" style="width: 500px; padding: 30px;">
                    <div class="card-header">
                        <h3 class="card-title" id="user-modal-title">Add User</h3>
                        <button class="btn btn-outline btn-sm" onclick="pages.closeUserModal()">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <form id="user-form">
                        <input type="hidden" id="user-id">
                        <div class="form-group">
                            <label><i class="fas fa-user"></i> Username</label>
                            <input type="text" class="form-control" id="user-username" required>
                        </div>
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-envelope"></i> Email</label>
                                <input type="email" class="form-control" id="user-email" required>
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-phone"></i> Phone</label>
                                <input type="text" class="form-control" id="user-phone">
                            </div>
                        </div>
                        <div class="grid-2">
                            <div class="form-group">
                                <label><i class="fas fa-user-md"></i> Role</label>
                                <select class="form-control" id="user-role" required>
                                    <option value="">Select Role</option>
                                    <option value="admin">Administrator</option>
                                    <option value="doctor">Doctor</option>
                                    <option value="nurse">Nurse</option>
                                    <option value="intern">Intern</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label><i class="fas fa-building"></i> Department</label>
                                <select class="form-control" id="user-department">
                                    <option value="">Select Department</option>
                                    <option value="emergency">Emergency</option>
                                    <option value="cardiology">Cardiology</option>
                                    <option value="neurology">Neurology</option>
                                    <option value="pediatrics">Pediatrics</option>
                                    <option value="orthopedics">Orthopedics</option>
                                    <option value="surgery">Surgery</option>
                                    <option value="general">General Medicine</option>
                                    <option value="icu">ICU</option>
                                </select>
                            </div>
                        </div>
                        <div class="form-group" id="password-group">
                            <label><i class="fas fa-lock"></i> Password</label>
                            <input type="password" class="form-control" id="user-password">
                        </div>
                        <div class="page-actions">
                            <button type="button" class="btn btn-outline" onclick="pages.closeUserModal()">Cancel</button>
                            <button type="submit" class="btn btn-primary">
                                <i class="fas fa-save"></i> Save User
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        `;
    },

    initUsers: () => pages.loadUsers(),

    loadUsers: async () => {
        try {
            const data = await api.get('/users/');
            const table = document.getElementById('users-table');
            
            if (data.length > 0) {
                table.innerHTML = `
                    <table class="data-table">
                        <thead>
                            <tr>
                                <th>Username</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Department</th>
                                <th>Status</th>
                                <th>Joined</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.map(user => `
                                <tr>
                                    <td>${user.username}</td>
                                    <td>${user.email}</td>
                                    <td><span class="tag tag-${user.role === 'admin' ? 'danger' : user.role === 'doctor' ? 'primary' : 'success'}">${user.role}</span></td>
                                    <td>${user.department || '-'}</td>
                                    <td><span class="tag tag-${user.is_active ? 'success' : 'danger'}">${user.is_active ? 'Active' : 'Inactive'}</span></td>
                                    <td>${new Date(user.date_joined).toLocaleDateString()}</td>
                                    <td>
                                        <button class="btn btn-outline btn-sm" onclick="pages.editUser(${user.id})">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                    </td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                `;
            } else {
                table.innerHTML = '<div class="empty-state"><i class="fas fa-user-md"></i><h3>No users found</h3></div>';
            }
        } catch (error) {
            console.error('Failed to load users:', error);
        }
    },

    showUserModal: () => {
        document.getElementById('user-modal-title').textContent = 'Add User';
        document.getElementById('user-form').reset();
        document.getElementById('user-id').value = '';
        document.getElementById('password-group').style.display = 'block';
        document.getElementById('user-modal').classList.add('active');
    },

    closeUserModal: () => {
        document.getElementById('user-modal').classList.remove('active');
    },

    editUser: async (id) => {
        try {
            const user = await api.get(`/users/${id}/`);
            document.getElementById('user-modal-title').textContent = 'Edit User';
            document.getElementById('user-id').value = user.id;
            document.getElementById('user-username').value = user.username;
            document.getElementById('user-email').value = user.email;
            document.getElementById('user-phone').value = user.phone || '';
            document.getElementById('user-role').value = user.role;
            document.getElementById('user-department').value = user.department || '';
            document.getElementById('password-group').style.display = 'none';
            document.getElementById('user-modal').classList.add('active');
        } catch (error) {
            ui.showToast('Failed to load user', 'error');
        }
    },

    analytics: () => {
        return `
            <div class="page-header">
                <h2>AI-Powered Analytics</h2>
            </div>

            <div class="analytics-grid">
                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-chart-line"></i>
                        <h3>Disease Trends</h3>
                    </div>
                    <div class="ai-card-body">
                        <div id="disease-trends">
                            ${ui.showLoading()}
                        </div>
                    </div>
                </div>

                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-brain"></i>
                        <h3>Treatment Effectiveness</h3>
                    </div>
                    <div class="ai-card-body">
                        <div id="treatment-effectiveness">
                            ${ui.showLoading()}
                        </div>
                    </div>
                </div>

                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-exclamation-triangle"></i>
                        <h3>Anomaly Detection</h3>
                    </div>
                    <div class="ai-card-body">
                        <div id="anomaly-detection">
                            ${ui.showLoading()}
                        </div>
                    </div>
                </div>

                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-calendar-check"></i>
                        <h3>Workload Forecast</h3>
                    </div>
                    <div class="ai-card-body">
                        <div class="chart-wrapper">
                            <canvas id="workloadChart"></canvas>
                        </div>
                    </div>
                </div>

                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-search"></i>
                        <h3>NLP Text Analysis</h3>
                    </div>
                    <div class="ai-card-body">
                        <div class="form-group">
                            <textarea class="form-control" id="nlp-input" rows="3" placeholder="Enter medical notes to analyze..."></textarea>
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="pages.runNLP()">
                            <i class="fas fa-magic"></i> Analyze
                        </button>
                        <div id="nlp-results" class="mt-3"></div>
                    </div>
                </div>

                <div class="ai-card">
                    <div class="ai-card-header">
                        <i class="fas fa-lightbulb"></i>
                        <h3>AI Recommendations</h3>
                    </div>
                    <div class="ai-card-body">
                        <div class="form-group">
                            <label>Enter diagnosis for recommendations:</label>
                            <input type="text" class="form-control" id="diagnosis-input" placeholder="e.g., Hypertension">
                        </div>
                        <button class="btn btn-primary btn-sm" onclick="pages.getRecommendations()">
                            <i class="fas fa-magic"></i> Get Recommendations
                        </button>
                        <div id="recommendations-results" class="mt-3"></div>
                    </div>
                </div>
            </div>
        `;
    },

    initAnalytics: async () => {
        try {
            const data = await api.get('/analytics/dashboard/');
            
            const trendsContainer = document.getElementById('disease-trends');
            trendsContainer.innerHTML = data.disease_trends.map(d => `
                <div class="prediction-item">
                    <div class="prediction-label">
                        <span>${d.disease}</span>
                        <span>${d.count} cases</span>
                    </div>
                    <div class="prediction-bar">
                        <div class="prediction-fill ${d.trend === 'increasing' ? 'high' : d.trend === 'decreasing' ? 'low' : 'medium'}" style="width: ${Math.min(d.count * 0.8, 100)}%"></div>
                    </div>
                </div>
            `).join('');

            const treatmentContainer = document.getElementById('treatment-effectiveness');
            treatmentContainer.innerHTML = data.treatment_effectiveness.map(t => `
                <div class="prediction-item">
                    <div class="prediction-label">
                        <span>${t.treatment}</span>
                        <span>${(t.success_rate * 100).toFixed(0)}%</span>
                    </div>
                    <div class="prediction-bar">
                        <div class="prediction-fill ${t.success_rate > 0.8 ? 'low' : 'medium'}" style="width: ${t.success_rate * 100}%"></div>
                    </div>
                </div>
            `).join('');

            const anomalyContainer = document.getElementById('anomaly-detection');
            const alerts = data.alerts || [];
            if (alerts.length > 0) {
                anomalyContainer.innerHTML = `
                    <ul class="alert-list">
                        ${alerts.map(a => `
                            <li class="alert-item ${a.severity}">
                                <i class="fas fa-exclamation-circle"></i>
                                <div class="alert-content">
                                    <div class="alert-title">${a.message}</div>
                                    <div class="alert-time">${a.type}</div>
                                </div>
                            </li>
                        `).join('')}
                    </ul>
                `;
            } else {
                anomalyContainer.innerHTML = '<div class="empty-state"><i class="fas fa-check-circle"></i><p>No anomalies detected</p></div>';
            }

            const forecast = data.workload_forecast || [];
            new Chart(document.getElementById('workloadChart'), {
                type: 'line',
                data: {
                    labels: forecast.map(f => f.date),
                    datasets: [{
                        label: 'Expected Patients',
                        data: forecast.map(f => f.expected_patients),
                        borderColor: '#0D9488',
                        fill: false
                    }]
                },
                options: { responsive: true, maintainAspectRatio: false }
            });
        } catch (error) {
            console.error('Failed to load analytics:', error);
        }
    },

    runNLP: async () => {
        const text = document.getElementById('nlp-input').value;
        if (!text) {
            ui.showToast('Please enter text to analyze', 'warning');
            return;
        }
        
        try {
            const result = await api.post('/analytics/nlp/', { text });
            const resultsDiv = document.getElementById('nlp-results');
            resultsDiv.innerHTML = `
                <div class="prediction-item">
                    <div class="prediction-label"><span>Sentiment</span><span class="tag tag-${result.sentiment === 'positive' ? 'success' : result.sentiment === 'negative' ? 'danger' : 'primary'}">${result.sentiment}</span></div>
                </div>
                <div class="prediction-item">
                    <div class="prediction-label"><span>Keywords</span></div>
                    <p>${result.keywords.join(', ')}</p>
                </div>
                <div class="prediction-item">
                    <div class="prediction-label"><span>Summary</span></div>
                    <p>${result.summary}</p>
                </div>
            `;
            ui.showToast('Analysis complete', 'success');
        } catch (error) {
            ui.showToast('Analysis failed', 'error');
        }
    },

    getRecommendations: async () => {
        const diagnosis = document.getElementById('diagnosis-input').value;
        if (!diagnosis) {
            ui.showToast('Please enter a diagnosis', 'warning');
            return;
        }
        
        try {
            const result = await api.get(`/analytics/recommendations/?diagnosis=${encodeURIComponent(diagnosis)}`);
            const resultsDiv = document.getElementById('recommendations-results');
            resultsDiv.innerHTML = `
                <div class="prediction-item">
                    <div class="prediction-label"><strong>Recommendations for ${diagnosis}:</strong></div>
                    <ul style="margin-top: 10px; padding-left: 20px;">
                        ${result.recommendations.map(r => `<li>${r}</li>`).join('')}
                    </ul>
                </div>
            `;
            ui.showToast('Recommendations generated', 'success');
        } catch (error) {
            ui.showToast('Failed to get recommendations', 'error');
        }
    },

    reports: () => {
        return `
            <div class="page-header">
                <h2>Reports</h2>
            </div>

            <div class="grid-2">
                <div class="card">
                    <h3 class="card-title">Generate Report</h3>
                    <div class="form-group">
                        <label>Report Type</label>
                        <select class="form-control" id="report-type">
                            <option value="daily">Daily Summary</option>
                            <option value="weekly">Weekly Summary</option>
                            <option value="monthly">Monthly Summary</option>
                        </select>
                    </div>
                    <button class="btn btn-primary" onclick="pages.generateReport()">
                        <i class="fas fa-file-alt"></i> Generate
                    </button>
                </div>

                <div class="card">
                    <h3 class="card-title">Quick Stats</h3>
                    <div id="quick-stats">
                        ${ui.showLoading()}
                    </div>
                </div>
            </div>

            <div class="card mt-4">
                <h3 class="card-title">Report Preview</h3>
                <div id="report-preview">
                    <div class="empty-state">
                        <i class="fas fa-file-alt"></i>
                        <h3>No report generated</h3>
                        <p>Select a report type and click Generate</p>
                    </div>
                </div>
            </div>
        `;
    },

    generateReport: async () => {
        const period = document.getElementById('report-type').value;
        try {
            const data = await api.get(`/reports/summary/?period=${period}`);
            const preview = document.getElementById('report-preview');
            
            let html = `
                <h4 style="margin-bottom: 20px;">${period.charAt(0).toUpperCase() + period.slice(1)} Report Summary</h4>
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon primary"><i class="fas fa-book-medical"></i></div>
                        <div class="stat-info">
                            <h3>Total Entries</h3>
                            <div class="stat-value">${data.total_entries}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon success"><i class="fas fa-users"></i></div>
                        <div class="stat-info">
                            <h3>New Patients</h3>
                            <div class="stat-value">${data.total_patients}</div>
                        </div>
                    </div>
                </div>
                <h5 style="margin-top: 20px;">Entries by Type:</h5>
                <table class="data-table mt-2">
                    <thead><tr><th>Type</th><th>Count</th></tr></thead>
                    <tbody>
                        ${data.entries_by_type.map(e => `<tr><td>${e.entry_type}</td><td>${e.count}</td></tr>`).join('')}
                    </tbody>
                </table>
            `;
            preview.innerHTML = html;
            ui.showToast('Report generated', 'success');
        } catch (error) {
            ui.showToast('Failed to generate report', 'error');
        }
    },

    profile: () => {
        const user = state.user || {};
        return `
            <div class="page-header">
                <h2>My Profile</h2>
            </div>

            <div class="grid-2">
                <div class="card">
                    <h3 class="card-title">Profile Information</h3>
                    <form id="profile-form">
                        <div class="form-group">
                            <label>Username</label>
                            <input type="text" class="form-control" value="${user.username || ''}" disabled>
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" class="form-control" value="${user.email || ''}">
                        </div>
                        <div class="form-group">
                            <label>Role</label>
                            <input type="text" class="form-control" value="${user.role || ''}" disabled>
                        </div>
                        <div class="form-group">
                            <label>Department</label>
                            <input type="text" class="form-control" value="${user.department || ''}">
                        </div>
                        <div class="form-group">
                            <label>Specialization</label>
                            <input type="text" class="form-control" value="${user.specialization || ''}">
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-save"></i> Save Changes
                        </button>
                    </form>
                </div>

                <div class="card">
                    <h3 class="card-title">Account Security</h3>
                    <form id="password-form">
                        <div class="form-group">
                            <label>Current Password</label>
                            <input type="password" class="form-control" id="current-password">
                        </div>
                        <div class="form-group">
                            <label>New Password</label>
                            <input type="password" class="form-control" id="new-password">
                        </div>
                        <div class="form-group">
                            <label>Confirm Password</label>
                            <input type="password" class="form-control" id="confirm-password">
                        </div>
                        <button type="submit" class="btn btn-primary">
                            <i class="fas fa-lock"></i> Change Password
                        </button>
                    </form>
                </div>
            </div>
        `;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    auth.checkAuth();

    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        auth.login(username, password);
    });

    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const page = item.dataset.page;
            document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            ui.renderPage(page);
        });
    });

    document.getElementById('menu-toggle').addEventListener('click', () => {
        document.querySelector('.sidebar').classList.toggle('open');
    });

    document.getElementById('entry-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('entry-id').value;
        const data = {
            title: document.getElementById('entry-title').value,
            entry_type: document.getElementById('entry-type').value,
            priority: document.getElementById('entry-priority').value,
            patient: document.getElementById('entry-patient').value || null,
            description: document.getElementById('entry-description').value,
            notes: document.getElementById('entry-notes').value
        };
        
        try {
            if (id) {
                await api.put(`/logbook/${id}/`, data);
                ui.showToast('Entry updated successfully', 'success');
            } else {
                await api.post('/logbook/', data);
                ui.showToast('Entry created successfully', 'success');
            }
            pages.closeEntryModal();
            pages.loadEntries();
        } catch (error) {
            ui.showToast('Failed to save entry', 'error');
        }
    });

    document.getElementById('patient-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('patient-id').value;
        const data = {
            patient_id: document.getElementById('patient-id-input').value,
            name: document.getElementById('patient-name').value,
            age: document.getElementById('patient-age').value,
            gender: document.getElementById('patient-gender').value,
            diagnosis: document.getElementById('patient-diagnosis').value,
            phone: document.getElementById('patient-phone').value,
            blood_type: document.getElementById('patient-blood').value,
            address: document.getElementById('patient-address').value
        };
        
        try {
            if (id) {
                await api.put(`/patients/${id}/`, data);
                ui.showToast('Patient updated successfully', 'success');
            } else {
                await api.post('/patients/', data);
                ui.showToast('Patient created successfully', 'success');
            }
            pages.closePatientModal();
            pages.loadPatients();
        } catch (error) {
            ui.showToast('Failed to save patient', 'error');
        }
    });

    document.getElementById('user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = document.getElementById('user-id').value;
        const data = {
            username: document.getElementById('user-username').value,
            email: document.getElementById('user-email').value,
            phone: document.getElementById('user-phone').value,
            role: document.getElementById('user-role').value,
            department: document.getElementById('user-department').value
        };
        
        if (!id) {
            const password = document.getElementById('user-password').value;
            if (!password) {
                ui.showToast('Password is required', 'error');
                return;
            }
            data.password = password;
            data.password_confirm = password;
        }
        
        try {
            if (id) {
                await api.put(`/users/${id}/`, data);
                ui.showToast('User updated successfully', 'success');
            } else {
                await api.post('/users/', data);
                ui.showToast('User created successfully', 'success');
            }
            pages.closeUserModal();
            pages.loadUsers();
        } catch (error) {
            ui.showToast('Failed to save user', 'error');
        }
    });
});