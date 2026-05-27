<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Subjects</h1>

    <!-- Toolbar -->
    <div class="flex justify-between items-center mb-4 gap-3">
      <input
        v-model="search"
        @input="debouncedFetch"
        type="text"
        placeholder="Search subject..."
        class="border px-3 py-2 rounded-lg w-1/3"
      />

      <button
        @click="openModal()"
        class="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
      >
        Add Subject
      </button>
    </div>

    <!-- Table -->
    <div class="bg-white p-4 rounded-xl shadow">
      <table class="w-full border">
        <thead>
          <tr class="bg-gray-100">
            <th class="p-2 border">Name</th>
            <th class="p-2 border">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="subject in subjects.data" :key="subject.id">
            <td class="p-2 border">{{ subject.name }}</td>

            <td class="p-2 border space-x-2">
              <button
                @click="editSubject(subject)"
                class="bg-yellow-400 px-2 py-1 rounded"
              >
                Edit
              </button>

              <button
                @click="deleteSubject(subject.id)"
                class="bg-red-500 text-white px-2 py-1 rounded"
              >
                Delete
              </button>
            </td>
          </tr>

          <tr v-if="subjects.data.length === 0">
            <td colspan="2" class="text-center p-4">
              No subjects found.
            </td>
          </tr>
        </tbody>
      </table>

      <!-- Pagination -->
      <div class="mt-4 flex justify-end space-x-2">
        <button
          v-for="page in subjects.last_page || 1"
          :key="page"
          @click="changePage(page)"
          :class="[
            'px-3 py-1 border rounded',
            page === subjects.current_page ? 'bg-blue-500 text-white' : ''
          ]"
        >
          {{ page }}
        </button>
      </div>
    </div>

    <!-- Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center"
    >
      <div class="bg-white p-6 rounded-xl w-96">
        <h2 class="text-xl font-bold mb-4">
          {{ isEdit ? 'Edit Subject' : 'Add Subject' }}
        </h2>

        <input
          v-model="form.name"
          type="text"
          placeholder="Subject Name"
          class="w-full mb-3 border px-3 py-2 rounded"
        />

        <div class="text-sm text-gray-500 mb-4">
          Subject code is auto-generated based on grade level.
        </div>

        <div class="flex justify-end space-x-2">
          <button
            @click="closeModal"
            class="px-4 py-2 border rounded"
          >
            Cancel
          </button>

          <button
            @click="saveSubject"
            class="bg-green-500 text-white px-4 py-2 rounded"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import api from '@/services/api'

export default {
  data() {
    return {
      subjects: { data: [] },
      search: '',
      page: 1,
      showModal: false,
      isEdit: false,
      debounceTimer: null,

      form: {
        id: null,
        name: ''
      }
    }
  },

  mounted() {
    this.fetchSubjects()
  },

  methods: {

    // ✅ FETCH SUBJECTS (FIXED)
    async fetchSubjects() {
      try {
        const res = await api.get('/subjects', {
          params: {
            search: this.search,
            page: this.page
          }
        })

        this.subjects = res.data
      } catch (err) {
        console.error('Fetch subjects error:', err)
      }
    },

    // debounce search
    debouncedFetch() {
      clearTimeout(this.debounceTimer)

      this.debounceTimer = setTimeout(() => {
        this.page = 1
        this.fetchSubjects()
      }, 400)
    },

    changePage(page) {
      this.page = page
      this.fetchSubjects()
    },

    openModal() {
      this.showModal = true
      this.isEdit = false
      this.form = { id: null, name: '' }
    },

    closeModal() {
      this.showModal = false
    },

    editSubject(subject) {
      this.isEdit = true
      this.showModal = true

      this.form = {
        id: subject.id,
        name: subject.name
      }
    },

    // ✅ SAVE SUBJECT (FIXED)
    async saveSubject() {
      try {
        if (!this.form.name) {
          alert('Subject name is required')
          return
        }

        if (this.isEdit) {
          await api.put(`/subjects/${this.form.id}`, this.form)
        } else {
          await api.post('/subjects', this.form)
        }

        this.fetchSubjects()
        this.closeModal()

      } catch (err) {
        console.error('Save subject error:', err)
      }
    },

    // ✅ DELETE SUBJECT (FIXED)
    async deleteSubject(id) {
      if (!confirm('Are you sure?')) return

      try {
        await api.delete(`/subjects/${id}`)
        this.fetchSubjects()
      } catch (err) {
        console.error('Delete subject error:', err)
      }
    }
  }
}
</script>