<template>
  <div class="bg-white rounded-xl shadow p-6">
    <h2 class="text-xl font-semibold mb-4">Attendance</h2>
    <table class="w-full table-auto">
      <thead>
        <tr class="bg-gray-100">
          <th class="px-4 py-2">Student</th>
          <th class="px-4 py-2">Present</th>
          <th class="px-4 py-2">Absent</th>
          <th class="px-4 py-2">Late</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.id" class="border-b">
          <td class="px-4 py-2">{{ student.name }}</td>
          <td class="px-4 py-2">{{ student.present }}</td>
          <td class="px-4 py-2">{{ student.absent }}</td>
          <td class="px-4 py-2">{{ student.late }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const students = ref([
  { id: 1, name: 'Juan Dela Cruz', present: 20, absent: 2, late: 1 },
  { id: 2, name: 'Maria Santos', present: 19, absent: 3, late: 1 },
])
</script>
