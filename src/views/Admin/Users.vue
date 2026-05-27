<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Users</h1>

    <!-- ========================= TOOLBAR ========================= -->
    <div class="mb-6 p-4 bg-white shadow-lg rounded-lg border">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

        <div class="flex flex-col sm:flex-row gap-2 w-full md:w-2/3">

          <!-- SEARCH -->
          <div class="relative w-full">
            <span class="absolute left-3 top-2.5 text-gray-400">🔍</span>
            <input
              v-model="search"
              @input="handleSearch"
              type="text"
              placeholder="Search username or email..."
              class="w-full pl-10 pr-3 py-2 border-2 border-blue-300 rounded-lg bg-blue-50"
            />
          </div>

          <!-- STATUS -->
          <select v-model="filters.status" @change="applyFilters"
            class="border px-3 py-2 rounded-lg">
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="deactivated">Deactivated</option>
          </select>

          <!-- ROLE -->
          <select v-model="filters.role" @change="applyFilters"
            class="border px-3 py-2 rounded-lg">
            <option value="">All Roles</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>

          <button @click="clearFilters"
            class="px-4 py-2 bg-gray-200 rounded-lg">
            Clear
          </button>

        </div>

        <button 
          class="px-4 py-2 bg-blue-600 text-white rounded-lg"
          @click="goToRegister">
          + Add User
        </button>

      </div>
    </div>

    <!-- ========================= TABLE ========================= -->
    <div class="table-container">
      <table class="table w-full">
        <thead>
          <tr>
            <th>No.</th>
            <th @click="toggleSort('username')" class="cursor-pointer">
              Username {{ sortIcon('username') }}
            </th>
            <th @click="toggleSort('email')" class="cursor-pointer">
              Email {{ sortIcon('email') }}
            </th>
            <th>Role</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(user, index) in users.data" :key="user.id">

            <td>{{ (users.current_page - 1) * perPage + index + 1 }}</td>
            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>

            <td class="capitalize font-medium">{{ user.role }}</td>

            <td>
              <span :class="user.status === 'active'
                ? 'table-badge-success'
                : 'table-badge-danger'">
                {{ user.status === 'active' ? 'Active' : 'Deactivated' }}
              </span>
            </td>

            <td>
              <div>

                <button
                  class="px-3 py-1 bg-yellow-500 text-white rounded"
                  @click="confirmAction('update', user)"
                >
                  Update
                </button>

                <button
                  v-if="user.status === 'active'"
                  class="px-3 py-1 bg-red-500 text-white rounded"
                  @click="confirmAction('deactivate', user)"
                >
                  Deactivate
                </button>

                <button
                  v-else
                  class="px-3 py-1 bg-green-500 text-white rounded"
                  @click="confirmAction('activate', user)"
                >
                  Activate
                </button>

              </div>
            </td>

          </tr>

          <tr v-if="users.data.length === 0">
            <td colspan="6" class="text-center py-4 text-gray-500">
              No users found
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- ========================= PAGINATION (RESTORED) ========================= -->
    <div class="mt-6 flex items-center justify-center gap-2" v-if="users.last_page > 1">

      <button
        class="px-3 py-1 border rounded"
        :disabled="users.current_page === 1"
        @click="changePage(users.current_page - 1)"
      >
        Prev
      </button>

      <button
        v-for="page in users.last_page"
        :key="page"
        @click="changePage(page)"
        class="px-3 py-1 border rounded"
        :class="page === users.current_page ? 'bg-blue-600 text-white' : ''"
      >
        {{ page }}
      </button>

      <button
        class="px-3 py-1 border rounded"
        :disabled="users.current_page === users.last_page"
        @click="changePage(users.current_page + 1)"
      >
        Next
      </button>

    </div>

    <!-- ========================= MODAL ========================= -->
    <div v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">

      <div class="bg-white p-6 rounded-xl shadow-xl w-96">

        <!-- EDIT -->
        <div v-if="modalStep === 'edit'">

          <h2 class="text-xl font-bold mb-4">Update User</h2>

          <input v-model="editForm.username"
            class="w-full mb-3 px-3 py-2 border rounded"
            placeholder="Username" />

          <input v-model="editForm.email"
            class="w-full mb-3 px-3 py-2 border rounded"
            placeholder="Email" />

          <select v-model="editForm.role"
            class="w-full mb-4 px-3 py-2 border rounded">
            <option value="admin">Admin</option>
            <option value="teacher">Teacher</option>
          </select>

          <div class="flex justify-end gap-2">
            <button class="px-4 py-2 bg-gray-300 rounded"
              @click="closeModal">
              Cancel
            </button>

            <button class="px-4 py-2 bg-blue-600 text-white rounded"
              @click="openUpdateConfirm">
              Save
            </button>
          </div>

        </div>

        <!-- CONFIRM UPDATE -->
        <div v-else-if="modalStep === 'confirmUpdate'">

          <h2 class="text-xl font-bold mb-4">Confirm Update</h2>

          <p class="mb-6">
            Apply changes to
            <strong>{{ editForm.username }}</strong>?
          </p>

          <div class="flex justify-center gap-3">
            <button class="px-4 py-2 bg-gray-300 rounded"
              @click="closeModal">
              Cancel
            </button>

            <button class="px-4 py-2 bg-blue-600 text-white rounded"
              @click="updateUser">
              Confirm
            </button>
          </div>

        </div>

        <!-- CONFIRM ACTION -->
        <div v-else-if="modalStep === 'confirmAction'">

          <h2 class="text-xl font-bold mb-4 capitalize">
            Confirm {{ modalAction }}
          </h2>

          <p class="mb-6">
            Are you sure you want to
            <strong>{{ modalAction }}</strong>
            {{ selectedUser?.username }}?
          </p>

          <div class="flex justify-center gap-3">
            <button class="px-4 py-2 bg-gray-300 rounded"
              @click="closeModal">
              Cancel
            </button>

            <button class="px-4 py-2 bg-blue-600 text-white rounded"
              @click="executeAction">
              Yes
            </button>
          </div>

        </div>

      </div>
    </div>

  </div>
</template>

<script>
import api from '@/services/api'

export default {
  name: 'UsersPage',

  data() {
    return {
      users: { data: [], current_page: 1, last_page: 1 },
      search: '',
      perPage: 10,
      debounceTimer: null,

      filters: { status: '', role: '' },

      sortBy: '',
      sortDir: 'asc',

      showModal: false,
      modalAction: '',
      modalStep: 'confirmAction',
      selectedUser: null,

      editForm: {
        id: null,
        username: '',
        email: '',
        role: ''
      }
    }
  },

  mounted() {
    this.fetchUsers()
  },

  methods: {

    async fetchUsers(page = 1) {
      const res = await api.get('/users', {
        params: {
          page,
          search: this.search,
          status: this.filters.status,
          role: this.filters.role,
          sort_field: this.sortBy,
          sort_direction: this.sortDir
        }
      })
      this.users = res.data
    },

    handleSearch() {
      clearTimeout(this.debounceTimer)
      this.debounceTimer = setTimeout(() => {
        this.fetchUsers(1)
      }, 500)
    },

    applyFilters() {
      this.fetchUsers(1)
    },

    clearFilters() {
      this.filters = { status: '', role: '' }
      this.search = ''
      this.sortBy = ''
      this.sortDir = 'asc'
      this.fetchUsers(1)
    },

    changePage(page) {
      if (page < 1 || page > this.users.last_page) return
      this.fetchUsers(page)
    },

    toggleSort(col) {
      if (this.sortBy === col) {
        this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc'
      } else {
        this.sortBy = col
        this.sortDir = 'asc'
      }
      this.fetchUsers(1)
    },

    sortIcon(col) {
      if (this.sortBy !== col) return ''
      return this.sortDir === 'asc' ? '▲' : '▼'
    },

    confirmAction(action, user) {
      this.modalAction = action
      this.selectedUser = user
      this.showModal = true
      this.modalStep = 'confirmAction'

      if (action === 'update') {
        this.modalStep = 'edit'

        this.editForm = {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        }
      }
    },

    openUpdateConfirm() {
      this.modalStep = 'confirmUpdate'
    },

    async updateUser() {
      await api.put(`/users/${this.editForm.id}`, this.editForm)

      this.fetchUsers(this.users.current_page)
      this.closeModal()
    },

    async executeAction() {
      const id = this.selectedUser.id

      if (this.modalAction === 'activate') {
        await api.put(`/users/${id}/activate`)
      }

      if (this.modalAction === 'deactivate') {
        await api.put(`/users/${id}/deactivate`)
      }

      this.fetchUsers(this.users.current_page)
      this.closeModal()
    },

    closeModal() {
      this.showModal = false
      this.modalStep = 'confirmAction'
      this.selectedUser = null
    },

    goToRegister() {
      this.$router.push('/admin/register')
    }

  }
}
</script>

<style scoped>
.table-container {
  overflow-x: auto;
}

.table th,
.table td {
  padding: 10px;
}

.table-badge-success {
  background-color: #d1fae5;
  color: #065f46;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}

.table-badge-danger {
  background-color: #fee2e2;
  color: #991b1b;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
}
</style>
