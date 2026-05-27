<template>
  <div>

    <!-- ================= SECTIONS VIEW ================= -->
    <div v-if="!selectedSection">

      <h1 class="text-2xl font-bold mb-6">Sections</h1>

      <button
        @click="openModal()"
        class="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
      >
        Add Section
      </button>

      <div class="mb-4">
        <select v-model="selectedGrade" class="border px-3 py-2 rounded w-60">
          <option value="">All Grades</option>
          <option v-for="g in grades" :key="g" :value="g">{{ g }}</option>
        </select>
      </div>

      <div class="bg-white p-6 rounded-xl shadow mb-6">
        <table class="w-full table-auto border-collapse">

          <thead>
            <tr class="bg-gray-100">
              <th class="border px-4 py-2">Grade</th>
              <th class="border px-4 py-2">Section</th>
              <th class="border px-4 py-2">Adviser</th>
              <th class="border px-4 py-2">Actions</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="s in visibleSections"
              :key="s.id"
              class="hover:bg-gray-50 cursor-pointer"
              @click="openSection(s)"
            >
              <td class="border px-4 py-2">{{ s.grade_level }}</td>

              <td class="border px-4 py-2 text-blue-600 font-semibold">
                {{ s.name }}
              </td>

              <td class="border px-4 py-2">
                {{ s.adviser?.username || 'N/A' }}
              </td>

              <td class="border px-4 py-2 flex gap-2" @click.stop>
                <button
                  @click="editSection(s)"
                  class="px-2 py-1 bg-yellow-400 text-white rounded"
                >
                  Edit
                </button>

                <button
                  @click="askDelete(s.id)"
                  class="px-2 py-1 bg-red-500 text-white rounded"
                >
                  Delete
                </button>
              </td>
            </tr>
          </tbody>

        </table>
      </div>

    </div>

    <!-- ================= SECTION DETAIL VIEW ================= -->
    <div v-else>

      <div>
          <h1 class="text-2xl font-bold">
            {{ selectedSection.name }} - Students
          </h1>
          <p class="text-gray-500">
            {{ selectedSection.grade_level }}
          </p>
        </div>

    <div class="bg-white p-6 rounded-xl shadow">
          <button
        @click="openStudentModal()"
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
        <tr v-for="(s, i) in students" :key="s.id || i">
          
          <!-- NUMBERING -->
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
            class="ml-2 px-2 py-1 bg-yellow-400 text-white rounded"
          >
            Edit
          </button>

          <button
            @click.stop="deleteStudent(s.id)"
            class="px-2 py-1 bg-red-500 text-white rounded"
          >
            Delete
          </button>
          </td>


        </tr>

        <tr v-if="students.length === 0">
          <td colspan="3" class="text-center py-4 text-gray-500">
            No students in this section
          </td>
        </tr>
      </tbody>
      </table>
      </div>
    </div>

    <!-- ================= ADD / EDIT STUDENT MODAL ================= -->
    <div v-if="studentModal" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40" @click="closeStudentModal"></div>

      <div class="bg-white w-96 p-6 rounded-xl z-10">

        <h2 class="text-xl font-bold mb-4">
          {{ editingStudent ? 'Edit Student' : 'Add Student' }}
        </h2>

        <form @submit.prevent="submitStudent" class="flex flex-col gap-4">

          <input
            v-model="studentForm.name"
            type="text"
            placeholder="Student Name"
            class="border px-3 py-2 rounded"
            required
          />

          <select v-model="studentForm.gender" class="border px-3 py-2 rounded" required>
            <option disabled value="">Select Gender</option>
            <option>Male</option>
            <option>Female</option>
          </select>

          <button class="bg-blue-500 text-white py-2 rounded">
            Submit
          </button>

        </form>

      </div>
    </div>


    <!-- ================= IMPORT EXCEL MODAL ================= -->
    <div v-if="importModal" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40" @click="importModal = false"></div>

      <div class="bg-white w-[600px] p-6 rounded-xl z-10">

        <h2 class="text-xl font-bold mb-4">Import Students (Excel)</h2>

        <!-- FILE INPUT -->
        <input
          type="file"
          accept=".xlsx,.xls"
          @change="handleFileUpload"
          class="mb-4"
        />

        <!-- PREVIEW -->
        <div v-if="importPreview.length" class="max-h-64 overflow-y-auto border rounded mb-4">

          <table class="w-full text-sm">
            <thead class="bg-gray-100">
              <tr>
                <th class="p-2 border">Name</th>
                <th class="p-2 border">Gender</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="(s, i) in importPreview" :key="i">
                <td class="p-2 border">{{ s.name }}</td>
                <td class="p-2 border">{{ s.gender }}</td>
              </tr>
            </tbody>
          </table>

        </div>

        <!-- IMPORT BUTTON -->
        <button
          v-if="importPreview.length"
          @click="importStudents"
          class="w-full bg-green-500 text-white py-2 rounded"
          :disabled="isProcessingImport"
        >
          {{ isProcessingImport ? 'Importing...' : 'Import to Section' }}
        </button>

      </div>

    </div>

    <!-- ================= CONFIRM STUDENT ACTION MODAL (for add/edit) ================= -->

    <div v-if="confirmStudentModal" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40"></div>

      <div class="bg-white p-6 rounded-xl w-96 z-10">

        <h2 class="text-xl font-bold mb-4 text-blue-600">
          Confirm Action
        </h2>

        <p class="mb-4">
          Are you sure you want to
          <b>{{ editingStudent ? 'update' : 'add' }}</b> this student?
        </p>

        <div class="flex justify-end gap-2">
          <button
            @click="confirmStudentModal = false"
            class="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Cancel
          </button>

          <button
            @click="executeStudentAction"
            class="px-4 py-2 bg-green-500 text-white rounded"
          >
            Confirm
          </button>
        </div>

      </div>
    </div>

    <div v-if="showDeleteStudentModal" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40"></div>

      <div class="bg-white p-6 rounded-xl w-96 z-10">

        <h2 class="text-xl font-bold mb-4 text-red-600">
          Confirm Delete
        </h2>

        <p class="mb-4">
          Are you sure you want to delete this student?
        </p>

        <div class="flex justify-end gap-2">
          <button
            @click="showDeleteStudentModal = false"
            class="px-4 py-2 bg-gray-400 text-white rounded"
          >
            Cancel
          </button>

          <button
            @click="confirmDeleteStudent"
            class="px-4 py-2 bg-red-500 text-white rounded"
          >
            Delete
          </button>
        </div>

      </div>
    </div>



    <!-- ================= SECTION ADD / EDIT MODAL ================= -->
    <div v-if="isModalOpen" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40" @click="closeModal"></div>

      <div class="bg-white w-96 p-6 rounded-xl z-10">

        <h2 class="text-xl font-bold mb-4">
          {{ editingSection ? 'Edit Section' : 'Add Section' }}
        </h2>

        <form @submit.prevent="submitSection" class="flex flex-col gap-4">

          <select v-model="newSection.grade_level" class="border px-3 py-2 rounded" required>
            <option disabled value="">Select Grade</option>
            <option v-for="g in grades" :key="g" :value="g">{{ g }}</option>
          </select>

          <input
            v-model="newSection.name"
            type="text"
            placeholder="Section Name"
            class="border px-3 py-2 rounded"
            required
          />

          <select v-model="newSection.adviser_id" class="border px-3 py-2 rounded" required>
            <option disabled value="">Select Adviser</option>
            <option
              v-for="t in teachers"
              :key="t.id"
              :value="t.id"
            >
              {{ t.name }}
              <span v-if="isAssigned(t.id)"> (Already Adviser)</span>
            </option>


          </select>

          <button class="bg-blue-500 text-white py-2 rounded">
            Submit
          </button>

        </form>

      </div>

    </div>

    <!-- ================= DELETE CONFIRM MODAL ================= -->
    <div v-if="showDeleteModal" class="fixed inset-0 flex items-center justify-center z-50">

      <div class="absolute inset-0 bg-black bg-opacity-40"></div>

      <div class="bg-white p-6 rounded-xl w-96 z-10">

        <h2 class="text-xl font-bold mb-4 text-red-600">Confirm Delete</h2>
        <p class="mb-4">Are you sure you want to delete this section?</p>

        <div class="flex justify-end gap-2">
          <button @click="cancelDelete" class="px-4 py-2 bg-gray-400 text-white rounded">
            Cancel
          </button>

          <button @click="confirmDelete" class="px-4 py-2 bg-red-500 text-white rounded">
            Yes, Delete
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script>
import api from '@/services/api';
import * as XLSX from 'xlsx';

export default {
  data() {
    return {
      grades: ["Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11", "Grade 12"],
      sections: [],
      teachers: [],
      students: [],

      selectedGrade: '',
      selectedSection: null,

      isModalOpen: false,
      importModal: false,

      editingSection: null,

      newSection: {
        grade_level: '',
        name: '',
        adviser_id: ''
      },

      studentForm: {
        name: '',
        gender: ''
      },
      
      studentModal: false,
      editingStudent: null,

      confirmStudentModal: false,
      pendingStudentAction: null, // function callback

      pendingDeleteStudentId: null,
      showDeleteStudentModal: false,

      showDeleteModal: false,
      pendingDeleteId: null,

      importPreview: [],
      isProcessingImport: false
    };
  },

  computed: {
    visibleSections() {
      return this.sections.filter(s =>
        !this.selectedGrade || s.grade_level === this.selectedGrade
      );
    }
  },

    availableTeachers() {
    if (!Array.isArray(this.teachers) || !Array.isArray(this.sections)) {
      return [];
    }

    const usedIds = new Set(
      this.sections.map(s => Number(s.adviser_id))
    );

    return this.teachers.filter(t => !usedIds.has(Number(t.id)));
  },





  mounted() { 
    this.fetchSections();
    this.fetchTeachers();
  },

  methods: {
    
    isAssigned(teacherId) {
      return this.sections.some(
        s => s.adviser_id === teacherId
      );
    },

    async fetchSections() {
      const res = await api.get('/sections');
      this.sections = res.data;
    },

    async fetchTeachers() {
      const res = await api.get('/FetchTeacherUsernames');

      console.log("RAW TEACHERS:", res.data);

      this.teachers = res.data.map(t => ({
        id: t.id,
        name: t.name || t.username
      }));
    },


    openSection(section) {
      this.selectedSection = section;
      this.students = []; // clear old data
      this.fetchSectionStudents();
    },



    openModal() {
      this.isModalOpen = true;
      this.newSection = { grade_level: '', name: '', adviser_id: '' };
    },  

    closeModal() {
      this.isModalOpen = false;
      this.editingSection = null;
    },

    submitSection() {
      this.confirmUpdate();
    },

    openStudentModal() {
      this.closeAllModals();
      this.studentModal = true;
      this.editingStudent = null;
      this.studentForm = {
        name: '',
        gender: ''
      };
    },

    closeStudentModal() {
      this.studentModal = false;
      this.editingStudent = null;
    },

    async confirmUpdate() {
      const payload = { ...this.newSection };

      if (this.editingSection) {
        await api.put(`/sections/${this.editingSection.id}/update`, payload);
      } else {
        await api.post('/sections/create', payload);
      }

      this.closeModal();
      this.fetchSections();
    },

    editSection(s) {
      this.closeAllModals();

      this.editingSection = s;

      this.newSection = {
        grade_level: s.grade_level,
        name: s.name,
        adviser_id: s.adviser_id ?? s.adviser?.id ?? ''
      };

      this.isModalOpen = true;
    },


    askDelete(id) {
      this.closeAllModals();
      this.pendingDeleteId = id;
      this.showDeleteModal = true;
    },

    async confirmDelete() {
      await api.delete(`/sections/${this.pendingDeleteId}/delete`);
      this.sections = this.sections.filter(s => s.id !== this.pendingDeleteId);
      this.showDeleteModal = false;
    },

    cancelDelete() {
      this.showDeleteModal = false;
    },

    // 🔥 FIXED IMPORT LOGIC
    handleFileUpload(event) {
      const file = event.target.files[0];
      if (!file) return;

      const reader = new FileReader();

      reader.onload = (e) => {
        const data = new Uint8Array(e.target.result);
        const workbook = XLSX.read(data, { type: 'array' });

        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1 });

        let currentGender = null;
        let students = [];

        const isGenderRow = (text) => {
          const t = text.toUpperCase().trim();
          if (t === 'MALE') return 'Male';
          if (t === 'FEMALE') return 'Female';
          return null;
        };

        const isHeader = (text) => {
          const t = text.toUpperCase();
          return (
            t.includes('SCHOOL') ||
            t.includes('LEARNERS') ||
            t.includes('NAME') ||
            t.includes('GRADE') ||
            t.includes('SECTION') ||
            t.includes('TEACHER') ||
            t.includes('SUBJECT') ||
            t.includes('HIGHEST')
          );
        };

        rows.forEach(row => {
          if (!row) return;

          const colA = String(row[0] || '').trim();
          const colB = String(row[1] || '').trim();

          // ✅ STEP 1: detect gender section FIRST
          const detectedGender = isGenderRow(colA || colB);

          if (detectedGender) {
            currentGender = detectedGender;
            return;
          }

          // ❌ skip if no active section yet
          if (!currentGender) return;

          // ❌ skip headers
          if (isHeader(colA) || isHeader(colB)) return;

          // ❌ skip empty rows
          if (!colA && !colB) return;

          // ✅ student name (prefer column B)
          let name = colB || colA;

          if (!name) return;

          // ❌ skip numeric-only rows
          if (!isNaN(name)) return;

          students.push({
            name: name.trim(),
            gender: currentGender
          });
        });

        console.log('FINAL PARSED:', students);

        this.importPreview = students;
      };

      reader.readAsArrayBuffer(file);
    },


    async importStudents() {
      try {
        this.isProcessingImport = true;

        await api.post(`/sections/bulk-import-students`, {
          section_id: this.selectedSection.id,
          students: this.importPreview
        });

        alert('Imported successfully!');

        // ✅ IMPORTANT: refresh student list
        await this.fetchSectionStudents();

        this.importModal = false;
        this.importPreview = [];

      } catch (err) {
        console.log(err.response?.data || err);
        alert('Import failed');
      } finally {
        this.isProcessingImport = false;
      }
    },


    async fetchSectionStudents() {
      try {
        if (!this.selectedSection?.id) return;

        const res = await api.get(`/sections/${this.selectedSection.id}/students`);
        this.students = res.data;

      } catch (err) {
        console.log('Fetch students error:', err.response?.data || err);
        this.students = [];
      }
    },



    submitStudent() {
      this.confirmStudentModal = true;

      this.pendingStudentAction = async () => {
        const payload = {
          ...this.studentForm,
          section_id: this.selectedSection.id
        };

        try {
          if (this.editingStudent) {
            const res = await api.put(
              `/students/${this.editingStudent.id}/update`,
              payload
            );

            const index = this.students.findIndex(
              s => s.id === this.editingStudent.id
            );

            if (index !== -1) {
              this.students.splice(index, 1, res.data);
            }

          } else {
            const res = await api.post('/students/create', payload);
            this.students.push(res.data);
          }

          await this.fetchSectionStudents();


          this.closeStudentModal();
        } catch (err) {
          console.log(err.response?.data || err);
          alert('Failed to save student');
        }
      };
    },




    editStudent(student) {
      this.editingStudent = student;
      this.studentForm = {
        name: student.name,
        gender: student.gender
      };
      this.studentModal = true;
    },

    async deleteStudent(id) {
      try {
        if (!confirm('Delete this student?')) return;

        await api.delete(`/students/${id}/delete`);

        // ✅ instant UI update
        this.students = this.students.filter(s => s.id !== id);

      } catch (err) {
        console.log(err.response?.data || err);
        alert('Failed to delete student');
      }
    },

    async executeStudentAction() {
      if (this.pendingStudentAction) {
        await this.pendingStudentAction();
      }

      this.confirmStudentModal = false;
      this.pendingStudentAction = null;
    },

    async confirmDeleteStudent() {
      try {
        await api.delete(`/students/${this.pendingDeleteStudentId}/delete`);

        this.students = this.students.filter(
          s => s.id !== this.pendingDeleteStudentId
        );

      } catch (err) {
        console.log(err.response?.data || err);
        alert('Failed to delete student');
      }

      this.showDeleteStudentModal = false;
      this.pendingDeleteStudentId = null;
    },

    deleteStudent(id) {
      this.pendingDeleteStudentId = id;
      this.showDeleteStudentModal = true;
    },

    closeAllModals() {
    this.isModalOpen = false;
    this.showDeleteModal = false;
    this.studentModal = false;
    this.importModal = false;
    this.confirmStudentModal = false;
    this.showDeleteStudentModal = false;
  }

  }
};
</script>
