<template>
  <div class="bg-gray-100 min-h-screen p-4 sm:p-6 lg:p-8">

    <!-- Page Header -->
    <h1 class="text-2xl sm:text-3xl font-bold mb-6 text-center sm:text-left">Teacher Dashboard</h1>

    <!-- Overview Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6">
      <div class="bg-white p-4 sm:p-6 rounded-xl shadow flex-1 flex flex-col items-center text-center sm:text-left">
        <div class="text-gray-500 text-sm">Total Sections</div>
        <div class="text-xl sm:text-2xl font-bold">{{ sections.length }}</div>
      </div>

      <div class="bg-white p-4 sm:p-6 rounded-xl shadow flex-1 flex flex-col items-center text-center sm:text-left">
        <div class="text-gray-500 text-sm">Total Students</div>
        <div class="text-xl sm:text-2xl font-bold">{{ totalStudents }}</div>
      </div>

      <div class="bg-white p-4 sm:p-6 rounded-xl shadow flex-1 flex flex-col items-center text-center sm:text-left">
        <div class="text-gray-500 text-sm">Avg Class Grade</div>
        <div class="text-xl sm:text-2xl font-bold">{{ avgGrade }}%</div>
      </div>

      <div class="bg-white p-4 sm:p-6 rounded-xl shadow flex-1 flex flex-col items-center text-center sm:text-left">
        <div class="text-gray-500 text-sm">At-Risk Students</div>
        <div class="text-xl sm:text-2xl font-bold text-red-500">{{ atRiskStudents.length }}</div>
      </div>
    </div>

    <!-- At-Risk Students Table (responsive card layout on mobile) -->
    <div class="mb-6">
      <h2 class="text-lg sm:text-xl font-semibold mb-4">At-Risk Students</h2>

      <!-- Desktop Table -->
      <div class="hidden sm:block bg-white rounded-xl shadow p-4 sm:p-6 overflow-x-auto">
        <table class="w-full table-auto">
          <thead>
            <tr class="bg-gray-100">
              <th class="px-4 py-2 text-left">Student</th>
              <th class="px-4 py-2 text-left">Section</th>
              <th class="px-4 py-2 text-left">Current Avg</th>
              <th class="px-4 py-2 text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="student in atRiskStudents" :key="student.id" class="border-b">
              <td class="px-4 py-2">{{ student.name }}</td>
              <td class="px-4 py-2">{{ student.section }}</td>
              <td class="px-4 py-2">{{ student.avg }}</td>
              <td class="px-4 py-2">
                <span class="text-red-500 font-semibold">{{ student.status }}</span>
              </td>
            </tr>
            <tr v-if="atRiskStudents.length === 0">
              <td colspan="4" class="text-center py-4 text-gray-400">No at-risk students</td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Mobile Cards -->
      <div class="sm:hidden flex flex-col gap-4">
        <div v-for="student in atRiskStudents" :key="student.id" class="bg-white p-4 rounded-xl shadow">
          <div class="flex justify-between mb-2">
            <span class="font-semibold">{{ student.name }}</span>
            <span class="text-red-500 font-semibold">{{ student.status }}</span>
          </div>
          <div class="text-gray-500 text-sm">Section: {{ student.section }}</div>
          <div class="text-gray-500 text-sm">Avg: {{ student.avg }}</div>
        </div>
        <div v-if="atRiskStudents.length === 0" class="text-center py-4 text-gray-400">
          No at-risk students
        </div>
      </div>
    </div>

    <!-- Quick Access Sections -->
    <div>
      <h2 class="text-lg sm:text-xl font-semibold mb-4">My Sections</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div
          v-for="section in sections"
          :key="section.id"
          @click="goToSection(section.id)"
          class="p-4 sm:p-6 bg-white rounded-xl shadow cursor-pointer hover:bg-blue-50 transition flex flex-col justify-between"
        >
          <h3 class="font-semibold text-base sm:text-lg">{{ section.name }}</h3>
          <p class="text-gray-500 text-sm sm:text-base mt-2">Students: {{ section.studentCount }}</p>
        </div>
      </div>
    </div>

  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

interface Section {
  id: number
  name: string
  studentCount: number
}

interface Student {
  id: number
  name: string
  section: string
  avg: number
  status: string
}

const router = useRouter()

const sections = ref<Section[]>([
  { id: 1, name: 'Grade 8 - Einstein', studentCount: 32 },
  { id: 2, name: 'Grade 8 - Newton', studentCount: 30 },
  { id: 3, name: 'Grade 7 - Rizal', studentCount: 28 },
])

const atRiskStudents = ref<Student[]>([
  { id: 1, name: 'Juan Dela Cruz', section: '8-A', avg: 74, status: 'Warning' },
  { id: 2, name: 'Maria Santos', section: '8-B', avg: 72, status: 'Warning' },
])

const totalStudents = computed(() =>
  sections.value.reduce((sum, section) => sum + section.studentCount, 0)
)

const avgGrade = computed(() => {
  if (sections.value.length === 0) return 0
  return Math.floor(
    sections.value.reduce((sum, section) => sum + section.studentCount * 75, 0) /
      totalStudents.value
  )
})

const goToSection = (id: number) => {
  router.push({ name: 'SectionStudents', params: { sectionId: id } })
}

</script>
