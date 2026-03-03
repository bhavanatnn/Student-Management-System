// Student Data Storage
class StudentManager {
    constructor() {
        this.students = this.loadFromLocalStorage() || [];
        this.editingRollNo = null;
    }

    // Load students from localStorage
    loadFromLocalStorage() {
        const data = localStorage.getItem('students');
        return data ? JSON.parse(data) : [];
    }

    // Save students to localStorage
    saveToLocalStorage() {
        localStorage.setItem('students', JSON.stringify(this.students));
    }

    // Add a new student
    addStudent(student) {
        // Check if roll number already exists
        if (this.students.some(s => s.rollNo === student.rollNo)) {
            alert('Roll number already exists!');
            return false;
        }
        this.students.push(student);
        this.saveToLocalStorage();
        return true;
    }

    // Update student
    updateStudent(rollNo, updatedStudent) {
        const index = this.students.findIndex(s => s.rollNo === rollNo);
        if (index !== -1) {
            this.students[index] = { ...this.students[index], ...updatedStudent };
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // Delete student
    deleteStudent(rollNo) {
        this.students = this.students.filter(s => s.rollNo !== rollNo);
        this.saveToLocalStorage();
    }

    // Get all students
    getAllStudents() {
        return this.students;
    }

    // Search student
    searchStudent(query) {
        return this.students.filter(s =>
            s.rollNo.toLowerCase().includes(query.toLowerCase()) ||
            s.name.toLowerCase().includes(query.toLowerCase())
        );
    }

    // Get student by roll number
    getStudent(rollNo) {
        return this.students.find(s => s.rollNo === rollNo);
    }

    // Get statistics
    getStatistics() {
        const stats = {
            totalStudents: this.students.length,
            classes: new Set(this.students.map(s => s.class)).size,
            averageAge: this.calculateAverageAge()
        };
        return stats;
    }

    // Calculate average age
    calculateAverageAge() {
        if (this.students.length === 0) return 0;
        const today = new Date();
        const totalAge = this.students.reduce((sum, student) => {
            const birthDate = new Date(student.dob);
            let age = today.getFullYear() - birthDate.getFullYear();
            const monthDiff = today.getMonth() - birthDate.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
                age--;
            }
            return sum + age;
        }, 0);
        return (totalAge / this.students.length).toFixed(1);
    }

    // Get class statistics
    getClassStatistics() {
        const classMap = {};
        this.students.forEach(student => {
            classMap[student.class] = (classMap[student.class] || 0) + 1;
        });
        return classMap;
    }
}

// Initialize Student Manager
const manager = new StudentManager();

// DOM Elements
const studentForm = document.getElementById('studentForm');
const editForm = document.getElementById('editForm');
const editModal = document.getElementById('editModal');
const deleteModal = document.getElementById('deleteModal');
const studentsTable = document.getElementById('studentsTable');
const searchResults = document.getElementById('searchResults');
const filterInput = document.getElementById('filterInput');
const sortSelect = document.getElementById('sortSelect');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('.section');
const closeBtn = document.querySelector('.close');
const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');

// Current student for deletion
let studentToDelete = null;

// Event Listeners

// Form submission
studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const student = {
        rollNo: document.getElementById('rollNo').value,
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        dob: document.getElementById('dob').value,
        class: document.getElementById('class').value,
        address: document.getElementById('address').value,
        guardianName: document.getElementById('guardianName').value,
        guardianPhone: document.getElementById('guardianPhone').value
    };

    if (manager.addStudent(student)) {
        alert('Student added successfully!');
        studentForm.reset();
        showNotification('Student added successfully!', 'success');
    }
});

// Edit form submission
editForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const updatedStudent = {
        name: document.getElementById('editName').value,
        email: document.getElementById('editEmail').value,
        phone: document.getElementById('editPhone').value,
        dob: document.getElementById('editDob').value,
        class: document.getElementById('editClass').value,
        address: document.getElementById('editAddress').value,
        guardianName: document.getElementById('editGuardianName').value,
        guardianPhone: document.getElementById('editGuardianPhone').value
    };

    if (manager.updateStudent(manager.editingRollNo, updatedStudent)) {
        closeModal();
        displayStudents(manager.getAllStudents());
        showNotification('Student updated successfully!', 'success');
    }
});

// Navigation
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const sectionId = link.getAttribute('data-section');

        // Update active nav link
        navLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        // Update active section
        sections.forEach(section => section.classList.remove('active'));
        document.getElementById(sectionId).classList.add('active');

        // Load data based on section
        if (sectionId === 'view-students') {
            displayStudents(manager.getAllStudents());
        } else if (sectionId === 'statistics') {
            displayStatistics();
        }
    });
});

// Search functionality
searchBtn.addEventListener('click', () => {
    const query = searchInput.value.trim();
    if (query) {
        const results = manager.searchStudent(query);
        displaySearchResults(results);
    }
});

searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// Filter and Sort
filterInput.addEventListener('input', (e) => {
    const query = e.target.value.toLowerCase();
    const filtered = manager.getAllStudents().filter(s =>
        s.name.toLowerCase().includes(query) ||
        s.rollNo.toLowerCase().includes(query)
    );
    displayStudents(filtered);
});

sortSelect.addEventListener('change', (e) => {
    const sortBy = e.target.value;
    const students = [...manager.getAllStudents()];
    
    switch (sortBy) {
        case 'name':
            students.sort((a, b) => a.name.localeCompare(b.name));
            break;
        case 'class':
            students.sort((a, b) => a.class.localeCompare(b.class));
            break;
        case 'rollNo':
        default:
            students.sort((a, b) => a.rollNo.localeCompare(b.rollNo));
    }
    
    displayStudents(students);
});

// Modal functions
closeBtn.addEventListener('click', closeModal);

window.addEventListener('click', (e) => {
    if (e.target === editModal) {
        closeModal();
    }
    if (e.target === deleteModal) {
        closeDeleteModal();
    }
});

confirmDeleteBtn.addEventListener('click', () => {
    if (studentToDelete) {
        manager.deleteStudent(studentToDelete);
        closeDeleteModal();
        displayStudents(manager.getAllStudents());
        showNotification('Student deleted successfully!', 'success');
    }
});

// Display Functions

// Display students in table
function displayStudents(students) {
    if (students.length === 0) {
        studentsTable.innerHTML = '<p class="empty-state">No students found.</p>';
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Roll No</th>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Class</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
    `;

    students.forEach(student => {
        html += `
            <tr>
                <td>${student.rollNo}</td>
                <td>${student.name}</td>
                <td>${student.email}</td>
                <td>${student.phone}</td>
                <td>${student.class}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-primary btn-sm" onclick="openEditModal('${student.rollNo}')">Edit</button>
                        <button class="btn btn-danger btn-sm" onclick="openDeleteModal('${student.rollNo}')">Delete</button>
                        <button class="btn btn-success btn-sm" onclick="viewStudentDetails('${student.rollNo}')">View</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += `
            </tbody>
        </table>
    `;

    studentsTable.innerHTML = html;
}

// Display search results
function displaySearchResults(students) {
    searchResults.innerHTML = '';

    if (students.length === 0) {
        searchResults.innerHTML = '<p class="empty-state">No students found matching your search.</p>';
        return;
    }

    students.forEach(student => {
        const card = document.createElement('div');
        card.className = 'student-card';
        card.innerHTML = `
            <h3>${student.name}</h3>
            <div class="student-info">
                <div class="info-item">
                    <span class="info-label">Roll Number</span>
                    <span class="info-value">${student.rollNo}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Email</span>
                    <span class="info-value">${student.email}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Phone</span>
                    <span class="info-value">${student.phone}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Class</span>
                    <span class="info-value">${student.class}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Date of Birth</span>
                    <span class="info-value">${student.dob}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Guardian</span>
                    <span class="info-value">${student.guardianName}</span>
                </div>
            </div>
            <div class="student-info">
                <div class="info-item">
                    <span class="info-label">Address</span>
                    <span class="info-value">${student.address || 'N/A'}</span>
                </div>
                <div class="info-item">
                    <span class="info-label">Guardian Phone</span>
                    <span class="info-value">${student.guardianPhone}</span>
                </div>
            </div>
            <div class="action-buttons">
                <button class="btn btn-primary btn-sm" onclick="openEditModal('${student.rollNo}')">Edit</button>
                <button class="btn btn-danger btn-sm" onclick="openDeleteModal('${student.rollNo}')">Delete</button>
            </div>
        `;
        searchResults.appendChild(card);
    });
}

// Display statistics
function displayStatistics() {
    const stats = manager.getStatistics();
    const classStats = manager.getClassStatistics();

    document.getElementById('totalStudents').textContent = stats.totalStudents;
    document.getElementById('totalClasses').textContent = stats.classes;
    document.getElementById('avgAge').textContent = stats.averageAge;

    const classStatsDiv = document.getElementById('classStats');
    if (Object.keys(classStats).length === 0) {
        classStatsDiv.innerHTML = '<p class="empty-state">No class data available.</p>';
        return;
    }

    let classStatsHtml = '<h3>Students per Class</h3>';
    Object.entries(classStats).forEach(([className, count]) => {
        classStatsHtml += `
            <div class="class-stat-item">
                <span>${className}</span>
                <span><strong>${count}</strong> students</span>
            </div>
        `;
    });

    classStatsDiv.innerHTML = classStatsHtml;
}

// View student details
function viewStudentDetails(rollNo) {
    const student = manager.getStudent(rollNo);
    if (student) {
        // Navigate to search section and display student
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        document.querySelector('[data-section="search-student"]').classList.add('active');
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        document.getElementById('search-student').classList.add('active');
        displaySearchResults([student]);
    }
}

// Open edit modal
function openEditModal(rollNo) {
    const student = manager.getStudent(rollNo);
    if (student) {
        manager.editingRollNo = rollNo;
        document.getElementById('editRollNo').value = student.rollNo;
        document.getElementById('editName').value = student.name;
        document.getElementById('editEmail').value = student.email;
        document.getElementById('editPhone').value = student.phone;
        document.getElementById('editDob').value = student.dob;
        document.getElementById('editClass').value = student.class;
        document.getElementById('editAddress').value = student.address;
        document.getElementById('editGuardianName').value = student.guardianName;
        document.getElementById('editGuardianPhone').value = student.guardianPhone;
        editModal.classList.add('active');
    }
}

// Close edit modal
function closeModal() {
    editModal.classList.remove('active');
    editForm.reset();
}

// Open delete modal
function openDeleteModal(rollNo) {
    studentToDelete = rollNo;
    deleteModal.classList.add('active');
}

// Close delete modal
function closeDeleteModal() {
    deleteModal.classList.remove('active');
    studentToDelete = null;
}

// Show notification
function showNotification(message, type) {
    console.log(`[${type.toUpperCase()}]: ${message}`);
    // You can enhance this with a toast notification library
}

// Initial load
document.addEventListener('DOMContentLoaded', () => {
    console.log('Student Management System Loaded');
    console.log(`Total students in system: ${manager.getAllStudents().length}`);
});