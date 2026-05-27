import { createRouter, createWebHistory } from 'vue-router'

// ================= ADMIN =================
import AdminDashboard from '../views/Admin/AdminDashboard.vue'
import AdminStudents from '../views/Admin/AdminStudents.vue'
import AdminSubjects from '../views/Admin/AdminSubjects.vue'
import AdminGrades from '../views/Admin/AdminGrades.vue'
import AdminSections from '../views/Admin/AdminSections.vue'
import AdminUsers from '../views/Admin/Users.vue'
import AdminRegister from '../views/Admin/AdminRegister.vue'

// ================= TEACHER =================
import TeacherDashboard from '../views/teacher/TeacherDashboard.vue'
import Sections from '../views/teacher/Sections.vue'
import Grades from '../views/teacher/Grades.vue'
import Attendance from '../views/teacher/Attendance.vue'

// ================= PUBLIC =================
import Login from '../views/Login.vue'

// ================= LAYOUTS =================
import AppLayout from '../layouts/AppLayout.vue'
import Teachers from '../layouts/Teachers.vue'

const routes = [

  // ================= ROOT =================
  {
    path: '/',
    redirect: '/login'
  },

  // ================= LOGIN =================
  {
    path: '/login',
    component: Login
  },

  // ================= ADMIN =================
  {
    path: '/admin',
    component: AppLayout,
    meta: { requiresAuth: true, role: 'admin' },

    children: [

      {
        path: '',
        redirect: '/admin/dashboard'
      },

      {
        path: 'dashboard',
        component: AdminDashboard
      },

      {
        path: 'students',
        component: AdminStudents
      },

      {
        path: 'subjects',
        component: AdminSubjects
      },

      {
        path: 'grades',
        component: AdminGrades
      },

      {
        path: 'sections',
        component: AdminSections
      },

      {
        path: 'users',
        component: AdminUsers
      },

      {
        path: 'register',
        component: AdminRegister
      }

    ]
  },

  // ================= TEACHER =================
  {
    path: '/teacher',
    component: Teachers,
    meta: { requiresAuth: true, role: 'teacher' },

    children: [

      {
        path: '',
        redirect: '/teacher/dashboard'
      },

      {
        path: 'dashboard',
        component: TeacherDashboard
      },

      {
        path: 'grades',
        component: Grades
      },

      {
        path: 'sections',
        component: Sections
      },

      {
        path: 'attendance',
        component: Attendance
      }

    ]
  },

  // ================= 404 =================
  {
    path: '/:catchAll(.*)',
    redirect: '/login'
  }

]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// ================= ROUTE GUARD =================
router.beforeEach((to, from, next) => {

  const storedUser = localStorage.getItem('user')
  const user = storedUser ? JSON.parse(storedUser) : null

  // -----------------------------
  // NOT LOGGED IN
  // -----------------------------
  if (to.meta.requiresAuth && !user) {
    return next('/login')
  }

  // -----------------------------
  // ROLE PROTECTION
  // -----------------------------
  if (to.meta.role && user?.role !== to.meta.role) {

    // redirect based on ACTUAL role
    if (user?.role === 'admin') {
      return next('/admin/dashboard')
    }

    if (user?.role === 'teacher') {
      return next('/teacher/dashboard')
    }

    return next('/login')
  }

  // -----------------------------
  // PREVENT LOGIN ACCESS
  // -----------------------------
  if (to.path === '/login' && user) {

    if (user.role === 'admin') {
      return next('/admin/dashboard')
    }

    if (user.role === 'teacher') {
      return next('/teacher/dashboard')
    }
  }

  next()
})

export default router