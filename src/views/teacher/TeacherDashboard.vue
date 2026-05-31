<template>
  <div class="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">

    <h1 class="text-2xl sm:text-3xl font-bold mb-6 text-center sm:text-left">
      Teacher Dashboard
    </h1>

    <div v-if="loading" class="text-center text-gray-500 mb-4">
      Loading dashboard data...
    </div>

    <!-- OVERVIEW -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">

      <div class="bg-white p-6 rounded-xl shadow text-center">
        <div class="text-gray-500 text-sm">Total Sections</div>
        <div class="text-2xl font-bold">{{ sectionsWithCount.length }}</div>
      </div>

      <div class="bg-white p-6 rounded-xl shadow text-center">
        <div class="text-gray-500 text-sm">Total Students</div>
        <div class="text-2xl font-bold">{{ totalStudents }}</div>
      </div>

      <div class="bg-white p-6 rounded-xl shadow text-center">
        <div class="text-gray-500 text-sm">Avg Class Grade</div>
        <div class="text-2xl font-bold">{{ avgGrade }}%</div>
      </div>

      <div class="bg-white p-6 rounded-xl shadow text-center">
        <div class="text-gray-500 text-sm">At-Risk Students</div>
        <div class="text-2xl font-bold text-red-500">
          {{ atRiskStudents.length }}
        </div>
      </div>

    </div>

    <!-- AT RISK -->
    <div class="mb-6">
      <h2 class="text-lg font-semibold mb-4">At-Risk Students</h2>

      <div class="bg-white rounded-xl shadow p-4 overflow-x-auto">

        <table class="w-full text-sm">
          <thead>
            <tr class="bg-gray-100 text-left">
              <th class="p-2">Student</th>
              <th class="p-2">Section</th>
              <th class="p-2">Average</th>
              <th class="p-2">Status</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="s in atRiskStudents" :key="s.id" class="border-b">
              <td class="p-2">{{ s.name }}</td>
              <td class="p-2">{{ s.section }}</td>
              <td class="p-2">{{ s.avg }}</td>
              <td class="p-2 text-red-500 font-semibold">{{ s.status }}</td>
            </tr>

            <tr v-if="atRiskStudents.length === 0">
              <td colspan="4" class="text-center text-gray-400 py-4">
                No at-risk students
              </td>
            </tr>

          </tbody>
        </table>

      </div>
    </div>

    <!-- SECTIONS -->
    <div>
      <h2 class="text-lg font-semibold mb-4">My Sections</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">

        <div
          v-for="section in sectionsWithCount"
          :key="section.id"
          @click="goToSection(section.id)"
          class="bg-white p-5 rounded-xl shadow cursor-pointer hover:bg-blue-50 transition"
        >
          <h3 class="font-semibold text-lg">{{ section.name }}</h3>
          <p class="text-gray-500 text-sm mt-2">
            Students: {{ section.studentCount }}
          </p>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import api from '@/services/api'

const router = useRouter()

// ================= STATE =================
const sections = ref<any[]>([])
const students = ref<any[]>([])
const grades = ref<any[]>([])
const loading = ref(false)

// ================= FETCH =================
const fetchDashboardData = async () => {
  loading.value = true
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    const teacherId = user.id
    if (!teacherId) return

    const res = await api.get(`/teacher-dashboard/${teacherId}`)

    sections.value = res.data.sections || []
    students.value = res.data.students || []
    grades.value = res.data.grades || []

  } catch (err) {
    console.error("Dashboard fetch error:", err)
  } finally {
    loading.value = false
  }
}

// ================= FINAL GRADE SOURCE =================
const studentAverages = computed(() => {
  return students.value.map(student => {

    const grade = grades.value.find(
      g => g.student_id === student.id
    )

    const final = Number(grade?.quarterly_grade ?? 0)

    const section = sections.value.find(
      s => s.id === student.section_id
    )

    return {
      ...student,
      section: section?.name ?? 'N/A',
      avg: final,
      status: final < 75 ? 'Warning' : 'Good'
    }
  })
})

// ================= AT RISK =================
const atRiskStudents = computed(() =>
  studentAverages.value.filter(s => Number(s.avg) < 75)
)

// ================= TOTALS =================
const totalStudents = computed(() => students.value.length)

const avgGrade = computed(() => {
  const list = studentAverages.value
  if (!list.length) return 0

  return Math.round(
    list.reduce((sum, s) => sum + (Number(s.avg) || 0), 0) / list.length
  )
})

// ================= SECTIONS =================
const sectionsWithCount = computed(() =>
  sections.value.map(sec => ({
    ...sec,
    studentCount: students.value.filter(s => s.section_id === sec.id).length
  }))
)

// ================= NAVIGATION =================
const goToSection = (id: number) => {
  router.push({ name: 'SectionStudents', params: { sectionId: id } })
}

onMounted(fetchDashboardData)
</script>