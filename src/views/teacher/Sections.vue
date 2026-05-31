<template>
  <div class="p-4">
    <h2 class="text-2xl font-bold mb-4">Sections List</h2>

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

    <div v-else>
      <p class="text-gray-500 mt-4">No sections found.</p>
    </div>

    <div
      v-if="selectedSection && !showConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-40"
    >
      <div class="bg-white p-6 rounded w-96 shadow-xl">
        <h3 class="text-lg font-bold mb-4">Assign Subject</h3>

        <p class="mb-2">
          <strong>Grade:</strong> {{ selectedSection.grade }} <br />
          <strong>Section:</strong> {{ selectedSection.section }}
        </p>

        <label class="block mb-2">Select Subject</label>
        <select
          v-model="assignedSubjectId"
          class="w-full px-3 py-2 border rounded mb-4"
        >
          <option value="">-- Select Subject --</option>
          <option
            v-for="subject in subjects"
            :key="subject.id"
            :value="subject.id"
          >
            {{ subject.name }}
          </option>
        </select>

        <div class="flex justify-end gap-2">
          <button
            @click="triggerConfirmationStage"
            class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 font-medium"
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

    <div
      v-if="showConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50"
    >
      <div class="bg-white p-6 rounded w-[420px] shadow-2xl border border-gray-100">
        <div class="text-center mb-4">
          <div class="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-amber-100 text-amber-600 mb-2">
            <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
          </div>
          <h3 class="text-lg font-bold text-gray-900">Confirm Subject Assignment</h3>
          <p class="text-xs text-gray-500 mt-1">Please verify assignment layout before database entry.</p>
        </div>

        <div class="bg-gray-50 p-4 rounded-lg border border-gray-200 text-sm mb-5 space-y-2">
          <div class="flex justify-between"><span class="text-gray-500">Teacher:</span> <span class="font-semibold text-gray-800">{{ user?.name || user?.username }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Grade Level:</span> <span class="font-semibold text-gray-800">{{ selectedSection?.grade }}</span></div>
          <div class="flex justify-between"><span class="text-gray-500">Target Section:</span> <span class="font-semibold text-gray-800">{{ selectedSection?.section }}</span></div>
          <div class="flex justify-between border-t pt-2 mt-2"><span class="text-gray-500">Subject Selected:</span> <span class="font-bold text-blue-600">{{ selectedSubjectObject?.name }}</span></div>
        </div>

        <div class="flex justify-end gap-2">
          <button
            @click="assignTeacher"
            :disabled="submitting"
            class="px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 disabled:opacity-50 font-medium text-sm transition"
          >
            {{ submitting ? 'Saving Changes...' : 'Confirm & Save' }}
          </button>

          <button
            @click="showConfirmModal = false"
            :disabled="submitting"
            class="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300 text-gray-700 text-sm font-medium transition"
          >
            Back
          </button>
        </div>
      </div>
    </div>

  </div>
</template>

<script>
import api from "@/services/api";

export default {
  data() {
    return {
      sections: [],
      subjects: [],
      searchQuery: "",
      selectedGrade: "",
      selectedSection: null,
      assignedSubjectId: "",
      user: null,

      // 🔥 NEW REVENUE STATE KEYS FOR MODAL STEPPING
      showConfirmModal: false,
      submitting: false
    };
  },

  mounted() {
    const storedUser = localStorage.getItem("user");
    this.user = storedUser ? JSON.parse(storedUser) : null;
    console.log("LOGGED USER:", this.user);

    this.fetchSections();
    this.fetchSubjects();
  },

  computed: {
    filteredSections() {
      return this.sections.filter((sec) => {
        const search = this.searchQuery.toLowerCase();

        const matchesSearch = [
          sec.grade,
          sec.section,
          sec.adviser
        ]
          .join(" ")
          .toLowerCase()
          .includes(search);

        const matchesGrade = this.selectedGrade
          ? sec.grade === this.selectedGrade
          : true;

        return matchesSearch && matchesGrade;
      });
    },

    uniqueGrades() {
      return [...new Set(this.sections.map((sec) => sec.grade))];
    },

    // 🔥 NEW COMPUTED PROPERTY: Resolves active raw subject object data string
    selectedSubjectObject() {
      if (!this.assignedSubjectId) return null;
      return this.subjects.find(sub => sub.id === this.assignedSubjectId) || null;
    }
  },

  methods: {
    // ================= FETCH SECTIONS =================
    async fetchSections() {
      try {
        const res = await api.get("/sections");
        this.sections = res.data.map((sec) => ({
          id: sec.id,
          grade: sec.grade_level,
          section: sec.name,
          adviser: sec.adviser ? sec.adviser.username : "No Adviser"
        }));
      } catch (error) {
        console.error("Error fetching sections:", error);
      }
    },

    // ================= FETCH SUBJECTS =================
    async fetchSubjects() {
      try {
        const res = await api.get("/subjects");
        this.subjects = res.data.data ?? res.data;
      } catch (error) {
        console.error("Error fetching subjects:", error);
      }
    },

    // ================= MODAL CONTROLS =================
    openAssignModal(section) {
      this.selectedSection = section;
      this.assignedSubjectId = "";
      this.showConfirmModal = false;
    },

    closeAssignModal() {
      this.selectedSection = null;
      this.assignedSubjectId = "";
      this.showConfirmModal = false;
    },

    // 🔥 NEW VALIDATION INTERCEPT STAGE
    triggerConfirmationStage() {
      if (!this.assignedSubjectId) {
        alert("Select subject first");
        return;
      }
      if (!this.selectedSection) {
        alert("Section not selected");
        return;
      }
      // Pass client validations, open verification overlay sheet
      this.showConfirmModal = true;
    },

    // ================= ASSIGN TEACHER =================
    async assignTeacher() {
      const storedUser = localStorage.getItem("user");
      const user = storedUser ? JSON.parse(storedUser) : null;

      if (!user || !user.id) {
        alert("User not found. Please login again.");
        return;
      }

      this.submitting = true;
      try {
        const payload = {
          teacher_id: user.id, 
          subject_id: this.assignedSubjectId,
          section_id: this.selectedSection.id,
          grade_level: this.selectedSection.grade
        };

        console.log("SENDING PAYLOAD:", payload);

        const response = await api.post(`/sections/${this.selectedSection.id}/assign-teacher`, payload);
        console.log("SUCCESS RESPONSE:", response.data);

        this.closeAssignModal();

        this.$nextTick(() => {
          alert("Assignment created successfully!");
        });

      } catch (error) {
        console.error("FULL ERROR:", error);
        
        // Displays backend validation messages directly (such as our custom duplicate error message)
        alert(
          error.response?.data?.message ||
          error.response?.data?.error ||
          "Assignment failed. Check your network or console backend errors."
        );
      } finally {
        this.submitting = false;
      }
    }
  }
};
</script>