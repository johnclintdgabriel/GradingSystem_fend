<template>
  <div class="p-6 bg-gray-100 min-h-screen">

    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Dashboard</h1>
    </div>

    <!-- Dashboard Cards -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">

      <!-- Total Students -->
      <div class="bg-white p-6 rounded-xl shadow flex flex-col items-center">
        <p class="text-gray-500 text-center">
          Total Students
        </p>

        <h2 class="text-4xl font-bold mt-2">
          {{ totalStudents }}
        </h2>
      </div>

    </div>

  </div>
</template>

<script>
import api from '@/services/api'   // ✅ FIXED

export default {
  data() {
    return {
      totalStudents: 0
    }
  },

  mounted() {
    this.fetchTotalStudents()
  },

  methods: {

    // ✅ FIXED API CALL
    async fetchTotalStudents() {
      try {
        const response = await api.get('/total-students')

        this.totalStudents = response.data.total_students

      } catch (error) {
        console.error('Error fetching total students:', error)
      }
    }

  }
}
</script>

<style scoped>
.bg-white:hover {
  transform: translateY(-2px);
  transition: transform 0.2s;
}
</style>