<template>
  <div class="bg-white rounded-xl shadow p-6">
    <h2 class="text-xl font-semibold mb-4">Grades</h2>
    <table class="w-full table-auto">
      <thead>
        <tr class="bg-gray-100">
          <th class="px-4 py-2">Student</th>
          <th class="px-4 py-2">Quiz 1</th>
          <th class="px-4 py-2">Quiz 2</th>
          <th class="px-4 py-2">Recitation</th>
          <th class="px-4 py-2">Average</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.id" class="border-b">
          <td class="px-4 py-2">{{ student.name }}</td>
          <td class="px-4 py-2">{{ student.quiz1 }}</td>
          <td class="px-4 py-2">{{ student.quiz2 }}</td>
          <td class="px-4 py-2">{{ student.recitation }}</td>
          <td class="px-4 py-2">{{ student.avg }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const students = ref([
  { id: 1, name: 'Juan Dela Cruz', quiz1: 75, quiz2: 80, recitation: 70, avg: 75 },
  { id: 2, name: 'Maria Santos', quiz1: 70, quiz2: 68, recitation: 72, avg: 70 },
])
</script>
