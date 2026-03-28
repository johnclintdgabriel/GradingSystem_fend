import { createRouter, createWebHistory } from 'vue-router'

// Admin Views
import AdminDashboard from '../views/Admin/AdminDashboard.vue'
import AdminStudents from '../views/Admin/AdminStudents.vue'
import AdminSubjects from '../views/Admin/AdminSubjects.vue'
import AdminGrades from '../views/Admin/AdminGrades.vue'
import AdminSections from '../views/Admin/AdminSections.vue'
import AdminUsers from '../views/Admin/Users.vue'
import AdminRegister from '../views/Admin/AdminRegister.vue'

// Teacher Views
import TeacherDashboard from '../views/teacher/TeacherDashboard.vue'
import Sections from '../views/teacher/Sections.vue'
import Grades from '../views/teacher/Grades.vue'
import Attendance from '../views/teacher/Attendance.vue'

// Public
import Login from '../views/Login.vue'

// Layouts
import AppLayout from '../layouts/AppLayout.vue'
import Teachers from '../layouts/Teachers.vue'

const routes = [

  {
    path: '/',
    redirect: '/login'
  },

  {
    path: '/login',
    component: Login
  },

  // ADMIN
  {
    path: '/admin',
    component: AppLayout,
    redirect: '/admin/dashboard',
    children: [
      { path: 'dashboard', component: AdminDashboard, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'students', component: AdminStudents, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'subjects', component: AdminSubjects, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'grades', component: AdminGrades, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'sections', component: AdminSections, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'users', component: AdminUsers, meta: { requiresAuth: true, role: 'admin' } },
      { path: 'register', component: AdminRegister, meta: { requiresAuth: true, role: 'admin' } }
    ]
  },

  // TEACHER
  {
    path: '/teacher',
    component: Teachers,
    redirect: '/teacher/dashboard',
    children: [
      { path: 'dashboard', component: TeacherDashboard, meta: { requiresAuth: true, role: 'teacher' } },
      { path: 'grades', component: Grades, meta: { requiresAuth: true, role: 'teacher' } },
      { path: 'sections', component: Sections, meta: { requiresAuth: true, role: 'teacher' } },
      { path: 'attendance', component: Attendance, meta: { requiresAuth: true, role: 'teacher' } }
    ]
  },

  {
    path: '/:catchAll(.*)',
    redirect: '/login'
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {

  const stored = localStorage.getItem('user')
  const user = stored ? JSON.parse(stored) : null

  const isLoggedIn = !!user

  if (to.meta.requiresAuth && !isLoggedIn) {
    return { path: '/login' }
  }

  if (to.meta.role && user?.role !== to.meta.role) {
    return { path: '/login' }
  }

  if (to.path === '/login' && isLoggedIn) {
    return user.role === 'admin'
      ? '/admin/dashboard'
      : '/teacher/dashboard'
  }

})

export default router
