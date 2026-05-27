<template>
  <div>

    <!-- ================= SECTIONS LIST VIEW ================= -->
    <div v-if="!selectedSection">

      <h1 class="text-2xl font-bold mb-6">Students</h1>

      <!-- FILTER -->
      <div class="mb-4">
        <select v-model="selectedGrade" class="border p-2 rounded">
          <option value="">All Grades</option>
          <option v-for="grade in grades" :key="grade" :value="grade">
            {{ grade }}
          </option>
        </select>
      </div>

      <!-- SECTIONS TABLE -->
      <div class="bg-white p-6 rounded-xl shadow">

        <table class="w-full table-auto border-collapse">
          <thead>
            <tr class="bg-gray-100">
              <th class="border px-4 py-2">Grade Level</th>
              <th class="border px-4 py-2">Section</th>
              <th class="border px-4 py-2">Adviser</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="section in filteredSections"
              :key="section.id"
              @click="openSection(section)"
              class="cursor-pointer hover:bg-gray-50"
            >
              <td class="border px-4 py-2">
                {{ section.grade_level }}
              </td>

              <td class="border px-4 py-2 font-semibold">
                {{ section.name }}
              </td>

              <td class="border px-4 py-2">
                {{ section.adviser?.username || 'No adviser' }}
              </td>
            </tr>

            <tr v-if="filteredSections.length === 0">
              <td colspan="3" class="text-center py-4 text-gray-500">
                No sections found
              </td>
            </tr>
          </tbody>
        </table>

      </div>
    </div>

    <!-- ================= SECTION DETAIL VIEW ================= -->
    <div v-else>

      <!-- HEADER -->
      <div>
        <h1 class="text-2xl font-bold">
          {{ selectedSection.name }} - Students
        </h1>
        <p class="text-gray-500">
          {{ selectedSection.grade_level }}
        </p>
      </div>

      <!-- MAIN CARD -->
      <div class="bg-white p-6 rounded-xl shadow mt-4">

        <!-- ACTION BUTTONS -->
        <div class="mb-4 flex gap-2">

          <button
            @click="openStudentModal"
            class="px-4 py-2 bg-green-500 text-white rounded"
          >
            Add Student
          </button>

          <button
            @click="selectedSection = null"
            class="px-4 py-2 bg-gray-500 text-white rounded"
          >
            Back
          </button>

          <button
            @click="importModal = true"
            class="px-4 py-2 bg-blue-500 text-white rounded"
          >
            Import Students
          </button>

        </div>

        <!-- STUDENTS TABLE -->
        <table class="w-full table-auto border-collapse">

          <thead>
            <tr class="bg-gray-100">
              <th class="border px-4 py-2">#</th>
              <th class="border px-4 py-2">Name</th>
              <th class="border px-4 py-2">Gender</th>
              <th class="border px-4 py-2">Action</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(s, i) in students" :key="s.id">

              <td class="border px-4 py-2 font-semibold">
                {{ i + 1 }}
              </td>

              <td class="border px-4 py-2">
                {{ s.name }}
              </td>

              <td class="border px-4 py-2">
                {{ s.gender }}
              </td>

              <td class="border px-4 py-2">

                <button
                  @click.stop="editStudent(s)"
                  class="px-2 py-1 bg-yellow-400 text-white rounded"
                >
                  Edit
                </button>

                <button
                  @click.stop="deleteStudent(s.id)"
                  class="ml-2 px-2 py-1 bg-red-500 text-white rounded"
                >
                  Delete
                </button>

              </td>

            </tr>

            <tr v-if="students.length === 0">
              <td colspan="4" class="text-center py-4 text-gray-500">
                No students in this section
              </td>
            </tr>

          </tbody>
        </table>

      </div>
    </div>

  </div>
</template>

<script>
import api from '@/services/api'   // ✅ FIXED (NO axios)

export default {
  data() {
    return {
      sections: [],
      students: [],

      selectedSection: null,
      selectedGrade: "",

      grades: [
        "Grade 7",
        "Grade 8",
        "Grade 9",
        "Grade 10",
        "Grade 11",
        "Grade 12",
      ],

      importModal: false,
    };
  },

  computed: {
    filteredSections() {
      if (!this.selectedGrade) return this.sections;

      return this.sections.filter(
        (s) => s.grade_level === this.selectedGrade
      );
    },
  },

  mounted() {
    this.fetchSections();
  },

  methods: {

    // ✅ FETCH SECTIONS (FIXED)
    async fetchSections() {
      try {
        const res = await api.get('/sections');
        this.sections = res.data;
      } catch (err) {
        console.error("Error fetching sections:", err);
      }
    },

    // ✅ OPEN SECTION + FETCH STUDENTS (FIXED)
    async openSection(section) {
      this.selectedSection = section;

      try {
        const res = await api.get(`/sections/${section.id}/students`);
        this.students = res.data;
      } catch (err) {
        console.error("Error fetching students:", err);
        this.students = [];
      }
    },

    // PLACEHOLDER FUNCTIONS
    openStudentModal() {
      console.log("Open student modal");
    },

    editStudent(student) {
      console.log("Edit:", student);
    },

    deleteStudent(id) {
      console.log("Delete:", id);
    },
  },
};
</script>