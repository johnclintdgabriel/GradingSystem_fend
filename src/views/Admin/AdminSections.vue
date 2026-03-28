<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Sections</h1>

    <!-- Add Section Button -->
    <button
      @click="openModal()"
      class="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
    >
      Add Section
    </button>

    <!-- Grade Filter -->
    <div class="mb-4">
      <select v-model="selectedGrade" class="border px-3 py-2 rounded w-60">
        <option value="">All Grades</option>
        <option v-for="g in grades" :key="g" :value="g">{{ g }}</option>
      </select>
    </div>

    <!-- Sections Table -->
    <div class="bg-white p-6 rounded-xl shadow mb-6">
      <table class="w-full table-auto border-collapse">
        <thead>
          <tr class="bg-gray-100">

            <!-- 🔥 SORTABLE GRADE -->
            <th @click="sortBy('grade_level')" class="border px-4 py-2 cursor-pointer">
              Grade
              <span v-if="sortKey === 'grade_level'">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>

            <!-- 🔥 SORTABLE SECTION -->
            <th @click="sortBy('name')" class="border px-4 py-2 cursor-pointer">
              Section
              <span v-if="sortKey === 'name'">
                {{ sortOrder === 'asc' ? '↑' : '↓' }}
              </span>
            </th>

            <th class="border px-4 py-2">Adviser</th>
            <th class="border px-4 py-2">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="s in visibleSections" :key="s.id">
            <td class="border px-4 py-2">{{ s.grade_level }}</td>
            <td class="border px-4 py-2">{{ s.name }}</td>
            <td class="border px-4 py-2">{{ s.adviser?.username || 'N/A' }}</td>

            <td class="border px-1 py-1 flex gap-2">
              <button
                @click="editSection(s)"
                class="px-2 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
              >
                Edit
              </button>
              <button
                @click="deleteSection(s.id)"
                class="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
              >
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="visibleSections.length === 0">
            <td colspan="5" class="border px-4 py-2 text-center text-gray-500">
              No sections available
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div v-if="isModalOpen" class="fixed inset-0 z-50 flex items-center justify-center">
      <div
        @click="closeModal"
        class="absolute inset-0 bg-black bg-opacity-40 backdrop-blur-sm"
      ></div>

      <div class="bg-white rounded-xl shadow-lg z-10 p-6 w-96 relative">
        <button
          @click="closeModal"
          class="absolute top-3 right-3 text-red-500 font-bold hover:text-red-700"
        >
          X
        </button>

        <h2 class="text-xl font-bold mb-4">
          {{ editingSection ? 'Edit Section' : 'Add Section' }}
        </h2>

        <form @submit.prevent="submitSection" class="flex flex-col gap-4">
          <!-- Grade -->
          <div class="flex flex-col">
            <label class="mb-1 font-semibold">Grade</label>
            <select v-model="newSection.grade_level" required class="border px-3 py-2 rounded">
              <option disabled value="">Select Grade</option>
              <option v-for="g in grades" :key="g" :value="g">{{ g }}</option>
            </select>
            <span class="text-red-500 text-sm" v-if="errors.grade_level">
              {{ errors.grade_level[0] }}
            </span>
          </div>

          <!-- Section -->
          <div class="flex flex-col">
            <label class="mb-1 font-semibold">Section</label>
            <input
              v-model="newSection.name"
              type="text"
              placeholder="Enter Section"
              required
              class="border px-3 py-2 rounded"
            />
            <span class="text-red-500 text-sm" v-if="errors.name">
              {{ errors.name[0] }}
            </span>
          </div>

          <!-- Adviser -->
          <div class="flex flex-col">
            <label class="mb-1 font-semibold">Adviser</label>
            <select v-model="newSection.adviser_id" required class="border px-3 py-2 rounded">
              <option disabled value="">
                {{ teachers.length ? 'Select Adviser' : 'Loading teachers...' }}
              </option>
              <option v-for="t in teachers" :key="t.id" :value="t.id">
                {{ t.name }}
              </option>
            </select>
            <span class="text-red-500 text-sm" v-if="errors.adviser_id">
              {{ errors.adviser_id[0] }}
            </span>
          </div>

          <button
            type="submit"
            class="btn-primary w-full mb-2"
          >
            {{ editingSection ? 'Update' : 'Save' }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';

export default {
  data() {
    return {
      grades: ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
      sections: [],
      teachers: [],
      selectedGrade: '',

      // 🔥 SORT STATE
      sortKey: '',
      sortOrder: 'asc',

      isModalOpen: false,
      newSection: { grade_level: '', name: '', adviser_id: '' },
      editingSection: null,
      errors: {},
    };
  },

  computed: {
    visibleSections() {
      let filtered = this.sections.filter(s => {
        return (
          (!this.selectedGrade || s.grade_level === this.selectedGrade) &&
          s.grade_level &&
          s.name
        );
      });

      // 🔥 SORT LOGIC
      if (this.sortKey) {
        filtered.sort((a, b) => {
          let valA = a[this.sortKey];
          let valB = b[this.sortKey];

          // Handle Grade properly (extract number)
          if (this.sortKey === 'grade_level') {
            valA = parseInt(valA.replace('Grade ', ''));
            valB = parseInt(valB.replace('Grade ', ''));
          }

          if (typeof valA === 'string') valA = valA.toLowerCase();
          if (typeof valB === 'string') valB = valB.toLowerCase();

          if (valA < valB) return this.sortOrder === 'asc' ? -1 : 1;
          if (valA > valB) return this.sortOrder === 'asc' ? 1 : -1;
          return 0;
        });
      }

      return filtered;
    }
  },

  mounted() {
    this.fetchSections();
    this.fetchTeachers();
  },

  methods: {
    // 🔥 SORT FUNCTION
    sortBy(key) {
      if (this.sortKey === key) {
        this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
      } else {
        this.sortKey = key;
        this.sortOrder = 'asc';
      }
    },

    openModal() {
      this.isModalOpen = true;
      if (!this.editingSection) {
        this.newSection = { grade_level: '', name: '', adviser_id: '' };
        this.errors = {};
      }
    },

    closeModal() {
      this.isModalOpen = false;
      this.editingSection = null;
      this.errors = {};
    },

    async fetchSections() {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/sections');
        const data = Array.isArray(res.data) ? res.data : res.data.data || [];
        this.sections = data.map(s => ({ ...s, adviser: s.adviser || null }));
      } catch (err) {
        console.error('Error fetching sections:', err);
      }
    },

    async fetchTeachers() {
      try {
        const res = await axios.get('http://127.0.0.1:8000/api/FetchTeacherUsernames');
        this.teachers = res.data.map(t => ({
          id: t.id,
          name: t.name || t.username || 'Unknown'
        }));
      } catch (err) {
        console.error('Error fetching teachers:', err);
      }
    },

    async submitSection() {
      this.errors = {};
      try {
        const payload = {
          grade_level: this.newSection.grade_level,
          name: this.newSection.name,
          adviser_id: this.newSection.adviser_id
        };

        const url = this.editingSection
          ? `http://127.0.0.1:8000/api/sections/${this.editingSection.id}`
          : 'http://127.0.0.1:8000/api/sections/create';

        const method = this.editingSection ? 'put' : 'post';

        await axios[method](url, payload);

        alert(this.editingSection ? 'Section updated!' : 'Section created!');
        this.fetchSections();
        this.closeModal();

      } catch (error) {
        if (error.response && error.response.status === 422) {
          this.errors = error.response.data.errors;
        } else {
          console.error(error);
          alert('An unexpected error occurred.');
        }
      }
    },

    async deleteSection(id) {
      if (confirm('Are you sure you want to delete this section?')) {
        try {
          await axios.delete(`http://127.0.0.1:8000/api/sections/${id}`);
          this.sections = this.sections.filter(s => s.id !== id);
        } catch (err) {
          console.error(err);
          alert('Failed to delete section.');
        }
      }
    },

    editSection(section) {
      this.editingSection = section;
      this.newSection = {
        grade_level: section.grade_level,
        name: section.name,
        adviser_id: section.adviser_id
      };
      this.isModalOpen = true;
      this.errors = {};
    }
  }
};
</script>

<style scoped>
.backdrop-blur-sm {
  backdrop-filter: blur(5px);
}
.text-red-500 {
  color: red;
}
</style>
