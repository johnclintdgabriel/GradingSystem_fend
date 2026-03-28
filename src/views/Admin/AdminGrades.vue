<template>

  <button
        @click="$refs.fileInput.click()"
        class="btn-primary w-32 reight-align mb-4"
      >
        Import Excel
      </button>

  <div>
    <h1 class="text-2xl font-bold mb-6">Grades</h1>
    

    <div class="bg-white p-6 rounded-xl shadow mb-4">
      <p>Grade encoding will go here.</p>

      <!-- Import Excel Button -->
      <input
        ref="fileInput"
        type="file"
        accept=".xlsx, .xls"
        @change="handleFileUpload"
        class="hidden"
      />
      
    </div>

    <!-- Display Imported Data -->
    <div v-if="grades.length" class="mt-4">
      <h2 class="text-xl font-semibold mb-2">Imported Grades:</h2>
      <table class="table-auto w-full border border-gray-300">
        <thead>
          <tr class="bg-gray-100">
            <th class="border px-4 py-2">Student</th>
            <th class="border px-4 py-2">Grade</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(grade, index) in grades" :key="index">
            <td class="border px-4 py-2">{{ grade.Student }}</td>
            <td class="border px-4 py-2">{{ grade.Grade }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import * as XLSX from "xlsx";

export default {
  data() {
    return {
      grades: [],
    };
  },
  methods: {
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: "array" });
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        this.grades = jsonData;
        console.log("Imported Grades:", this.grades);
      };
      reader.readAsArrayBuffer(file);
    },
  },
};
</script>


