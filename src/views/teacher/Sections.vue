<template>
  <div class="p-4">
    <h2 class="text-2xl font-bold mb-4">Sections List</h2>

    <!-- ===================== FILTER ===================== -->
    <div class="mb-4 flex gap-2 flex-wrap">
      <input
        v-model="searchQuery"
        type="text"
        placeholder="Search by grade, section, or adviser..."
        class="px-3 py-2 border rounded w-full sm:w-1/3"
      />

      <select v-model="selectedGrade" class="px-3 py-2 border rounded">
        <option value="">All Grades</option>
        <option v-for="grade in uniqueGrades" :key="grade" :value="grade">
          {{ grade }}
        </option>
      </select>
    </div>

    <!-- ===================== SECTIONS TABLE ===================== -->
    <div v-if="filteredSections.length">
      <table class="table-auto w-full border border-gray-300">
        <thead class="bg-gray-200">
          <tr>
            <th class="border px-2 py-1">#</th>
            <th class="border px-2 py-1">Grade</th>
            <th class="border px-2 py-1">Section</th>
            <th class="border px-2 py-1">Adviser</th>
            <th class="border px-2 py-1">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(sec, index) in filteredSections" :key="sec.id">
            <td class="border px-2 py-1">{{ index + 1 }}</td>
            <td class="border px-2 py-1">{{ sec.grade }}</td>
            <td class="border px-2 py-1">{{ sec.section }}</td>
            <td class="border px-2 py-1">{{ sec.adviser }}</td>
            <td class="border px-2 py-1">
              <button
                @click="openAssignModal(sec)"
                class="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Assign
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- EMPTY STATE -->
    <div v-else>
      <p class="text-gray-500 mt-4">No sections found.</p>
    </div>

    <!-- ===================== ASSIGN MODAL ===================== -->
    <div
      v-if="selectedSection"
      class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center"
    >
      <div class="bg-white p-6 rounded w-96">
        <h3 class="text-lg font-bold mb-4">Assign Yourself</h3>
        <p class="mb-2">
          <strong>Grade:</strong> {{ selectedSection.grade }} <br />
          <strong>Section:</strong> {{ selectedSection.section }}
        </p>

        <label class="block mb-2">Select Subject</label>
        <select v-model="assignedSubject" class="w-full px-3 py-2 border rounded mb-4">
          <option value="">-- Select Subject --</option>
          <option v-for="subject in subjects" :key="subject" :value="subject">
            {{ subject }}
          </option>
        </select>

        <div class="flex justify-end gap-2">
          <button
            @click="assignTeacher"
            class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
          >
            Assign
          </button>
          <button
            @click="closeAssignModal"
            class="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      sections: [],
      searchQuery: '',
      selectedGrade: '',
      selectedSection: null,
      assignedSubject: '',
      subjects: [
        'Math',
        'Science',
        'English',
        'Filipino',
        'History',
        'ICT'
      ] // Add more subjects if needed
    };
  },

  mounted() {
    this.fetchSections();
  },

  computed: {
    filteredSections() {
      return this.sections.filter(sec => {
        const matchesSearch = [sec.grade, sec.section, sec.adviser]
          .some(field => field.toLowerCase().includes(this.searchQuery.toLowerCase()));

        const matchesGrade = this.selectedGrade ? sec.grade === this.selectedGrade : true;

        return matchesSearch && matchesGrade;
      });
    },

    uniqueGrades() {
      return [...new Set(this.sections.map(sec => sec.grade))];
    }
  },

  methods: {
    async fetchSections() {
      try {
        const res = await fetch('http://127.0.0.1:8000/api/sections');
        const data = await res.json();

        this.sections = data.map(sec => ({
          id: sec.id,
          grade: sec.grade_level,
          section: sec.name,
          adviser: sec.adviser ? sec.adviser.username : 'No Adviser'
        }));

        console.log("Fetched Sections:", this.sections);
      } catch (error) {
        console.error("Error fetching sections:", error);
      }
    },

    openAssignModal(section) {
      this.selectedSection = section;
      this.assignedSubject = '';
    },

    closeAssignModal() {
      this.selectedSection = null;
      this.assignedSubject = '';
    },

    async assignTeacher() {
      if (!this.assignedSubject) {
        alert('Please select a subject to assign.');
        return;
      }

      try {
        const res = await fetch(
          `http://127.0.0.1:8000/api/sections/${this.selectedSection.id}/assign-teacher`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              subject: this.assignedSubject
            })
          }
        );

        const data = await res.json();

        if (res.ok) {
          alert(`You are now assigned to teach ${this.assignedSubject} in ${this.selectedSection.section}`);
          this.closeAssignModal();
          this.fetchSections();
        } else {
          alert(data.message || 'Failed to assign teacher.');
        }
      } catch (error) {
        console.error(error);
        alert('Error assigning teacher.');
      }
    }
  }
};
</script>
