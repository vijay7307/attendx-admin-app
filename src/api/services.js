import api from "./client";

// ─── Auth ─────────────────────────────────────────────────────────────────────
export const authAPI = {
  login: (data) => api.post("/auth/admin/login", data),
  me: () => api.get("/auth/me"),
  logout: () => api.post("/auth/logout"),
};

// ─── Dashboard / Reports ──────────────────────────────────────────────────────
export const reportsAPI = {
  departmentAttendance: () => api.get("/admin/reports/department-attendance"),
  studentAttendance: (params) => api.get("/admin/reports/student-attendance", { params }),
};

// ─── Students ─────────────────────────────────────────────────────────────────
export const studentsAPI = {
  getAll: (params) => api.get("/admin/students", { params }),
  getOne: (id) => api.get(`/admin/students/${id}`),
  create: (data) => api.post("/admin/students", data),
  update: (id, data) => api.put(`/admin/students/${id}`, data),
  remove: (id) => api.delete(`/admin/students/${id}`),
};

// ─── Teachers ─────────────────────────────────────────────────────────────────
export const teachersAPI = {
  getAll: (params) => api.get("/admin/teachers", { params }),
  getOne: (id) => api.get(`/admin/teachers/${id}`),
  create: (data) => api.post("/admin/teachers", data),
  update: (id, data) => api.put(`/admin/teachers/${id}`, data),
  remove: (id) => api.delete(`/admin/teachers/${id}`),
};

// ─── Departments ──────────────────────────────────────────────────────────────
export const departmentsAPI = {
  getAll: () => api.get("/admin/departments"),
  getOne: (id) => api.get(`/admin/departments/${id}`),
  create: (data) => api.post("/admin/departments", data),
  update: (id, data) => api.put(`/admin/departments/${id}`, data),
  remove: (id) => api.delete(`/admin/departments/${id}`),
};

// ─── Branches ─────────────────────────────────────────────────────────────────
export const branchesAPI = {
  getAll: (params) => api.get("/admin/branches", { params }),
  getOne: (id) => api.get(`/admin/branches/${id}`),
  create: (data) => api.post("/admin/branches", data),
  update: (id, data) => api.put(`/admin/branches/${id}`, data),
  remove: (id) => api.delete(`/admin/branches/${id}`),
};

// ─── Semesters ────────────────────────────────────────────────────────────────
export const semestersAPI = {
  getAll: (params) => api.get("/admin/semesters", { params }),
  getOne: (id) => api.get(`/admin/semesters/${id}`),
  create: (data) => api.post("/admin/semesters", data),
  update: (id, data) => api.put(`/admin/semesters/${id}`, data),
  remove: (id) => api.delete(`/admin/semesters/${id}`),
};

// ─── Sections ─────────────────────────────────────────────────────────────────
export const sectionsAPI = {
  getAll: (params) => api.get("/admin/sections", { params }),
  getOne: (id) => api.get(`/admin/sections/${id}`),
  create: (data) => api.post("/admin/sections", data),
  update: (id, data) => api.put(`/admin/sections/${id}`, data),
  remove: (id) => api.delete(`/admin/sections/${id}`),
};

// ─── Subjects ─────────────────────────────────────────────────────────────────
export const subjectsAPI = {
  getAll: (params) => api.get("/admin/subjects", { params }),
  getOne: (id) => api.get(`/admin/subjects/${id}`),
  create: (data) => api.post("/admin/subjects", data),
  update: (id, data) => api.put(`/admin/subjects/${id}`, data),
  remove: (id) => api.delete(`/admin/subjects/${id}`),
};

// ─── Course Offerings ─────────────────────────────────────────────────────────
export const courseOfferingsAPI = {
  getAll: (params) => api.get("/admin/course-offerings", { params }),
  getOne: (id) => api.get(`/admin/course-offerings/${id}`),
  create: (data) => api.post("/admin/course-offerings", data),
  update: (id, data) => api.put(`/admin/course-offerings/${id}`, data),
  remove: (id) => api.delete(`/admin/course-offerings/${id}`),
};

// ─── Course Enrollments ───────────────────────────────────────────────────────
export const enrollmentsAPI = {
  getAll: (params) => api.get("/admin/course-enrollments", { params }),
  create: (data) => api.post("/admin/course-enrollments", data),
  bulkCreate: (data) => api.post("/admin/course-enrollments/bulk", data),
  remove: (id) => api.delete(`/admin/course-enrollments/${id}`),
};

// ─── Classrooms ───────────────────────────────────────────────────────────────
export const classroomsAPI = {
  getAll: () => api.get("/admin/classrooms"),
  getOne: (id) => api.get(`/admin/classrooms/${id}`),
  create: (data) => api.post("/admin/classrooms", data),
  update: (id, data) => api.put(`/admin/classrooms/${id}`, data),
  remove: (id) => api.delete(`/admin/classrooms/${id}`),
};

// ─── Beacons ──────────────────────────────────────────────────────────────────
export const beaconsAPI = {
  getAll: () => api.get("/admin/beacons"),
  getOne: (id) => api.get(`/admin/beacons/${id}`),
  create: (data) => api.post("/admin/beacons", data),
  update: (id, data) => api.put(`/admin/beacons/${id}`, data),
  remove: (id) => api.delete(`/admin/beacons/${id}`),
};

// ─── Devices ──────────────────────────────────────────────────────────────────
export const devicesAPI = {
  getAll: () => api.get("/admin/devices"),
  getPending: () => api.get("/admin/devices/pending"),
  approve: (id) => api.post(`/admin/devices/${id}/approve`),
  reject: (id) => api.post(`/admin/devices/${id}/reject`),
};
