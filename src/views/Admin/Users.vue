<template>
  <div>
    <h1 class="text-2xl font-bold mb-6">Users</h1>

    <!-- =========================
         TOOLBAR (IMPROVED UI)
    ========================== -->
    <div class="mb-6 p-4 bg-white shadow-lg rounded-lg border">

      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-3">

        <!-- LEFT: SEARCH + FILTERS -->
        <div class="flex flex-col sm:flex-row gap-2 w-full md:w-2/3">

          <!-- SEARCH (MORE VISIBLE) -->
          <div class="relative w-full">

            <span class="absolute left-3 top-2.5 text-gray-400">
              🔍
            </span>

            <input
              v-model="search"
              @input="handleSearch"
              type="text"
              placeholder="Search username or email..."
              class="w-full pl-10 pr-3 py-2 border-2 border-blue-300 rounded-lg
                     focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     bg-blue-50"
            />
          </div>

          <!-- STATUS FILTER -->
          <select
            v-model="filters.status"
            @change="applyFilters"
            class="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="deactivated">Deactivated</option>
          </select>

          <!-- ROLE FILTER -->
          <select
            v-model="filters.role"
            @change="applyFilters"
            class="border px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
          >
            <option value="">All Roles</option>
            <option value="teacher">Teacher</option>
            <option value="admin">Admin</option>
          </select>

          <!-- CLEAR BUTTON -->
          <button
            @click="clearFilters"
            class="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition font-medium"
          >
            Clear
          </button>

        </div>

        <!-- RIGHT: ACTIONS -->
        <div class="flex gap-2 w-full md:w-auto justify-end">

          

          <!-- ADD USER -->
          <button 
            class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-medium"
            @click="goToRegister"
          >
            + Add User
          </button>

        </div>

      </div>

    </div>

    <!-- =========================
              TABLE
    ========================== -->
    <div class="table-container">
      <table class="table table-striped w-full">

        <thead>
          <tr>
            <th>No.</th>
            <th>Username</th>
            <th>Email</th>
            <th>Role</th>
            <th>Status</th>
            <th class="text-center">Actions</th>
          </tr>
        </thead>

        <tbody>
          <tr v-for="(user, index) in users.data" :key="user.id">

            <td>{{ (users.current_page - 1) * perPage + index + 1 }}</td>

            <td>{{ user.username }}</td>
            <td>{{ user.email }}</td>

            <td class="capitalize font-medium">
              {{ user.role }}
            </td>

            <td>
              <span
                :class="user.status === 'active'
                  ? 'table-badge-success'
                  : 'table-badge-danger'"
              >
                {{ user.status === 'active' ? 'Active' : 'Deactivated' }}
              </span>
            </td>

            <td>
              <div class="flex justify-center gap-2">

                <button
                  v-if="user.status === 'active'"
                  class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                  @click="deactivateUser(user.id)"
                >
                  Deactivate
                </button>

                <button
                  v-else
                  class="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                  @click="activateUser(user.id)"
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

    <!-- =========================
            PAGINATION
    ========================== -->
    <div class="pagination-fixed flex gap-2 justify-center mt-4 flex-wrap">

      <button
        @click="changePage(users.current_page - 1)"
        :disabled="!users.prev_page_url"
        class="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
      >
        Prev
      </button>

      <button
        v-for="page in users.last_page"
        :key="page"
        @click="changePage(page)"
        :class="[
          'px-3 py-1 rounded',
          page === users.current_page
            ? 'bg-blue-500 text-white'
            : 'bg-gray-200 hover:bg-gray-300'
        ]"
      >
        {{ page }}
      </button>

      <button
        @click="changePage(users.current_page + 1)"
        :disabled="!users.next_page_url"
        class="px-3 py-1 bg-gray-300 rounded disabled:opacity-50"
      >
        Next
      </button>

    </div>

  </div>
</template>


<script>
import api from '@/services/api'

export default {
  name: 'UsersPage',

  data() {
    return {
      users: {
        data: [],
        current_page: 1,
        last_page: 1
      },
      search: '',
      perPage: 10,
      debounceTimer: null,

      filters: {
        status: '',
        role: ''
      }
    }
  },

  mounted() {
    this.fetchUsers()
  },

  methods: {

    // -------------------------
    // FETCH USERS
    // -------------------------
    async fetchUsers(page = 1) {
      try {
        const response = await api.get('/users', {
          params: {
            page: page,
            search: this.search,
            status: this.filters.status,
            role: this.filters.role
          }
        })

        this.users = response.data
      } catch (error) {
        console.error('Error fetching users:', error)
      }
    },

    // -------------------------
    // APPLY FILTERS
    // -------------------------
    applyFilters() {
      this.fetchUsers(1)
    },

    // -------------------------
    // CLEAR FILTERS 🔥
    // -------------------------
    clearFilters() {
      this.filters.status = ''
      this.filters.role = ''
      this.search = ''
      this.fetchUsers(1)
    },

    // -------------------------
    // PAGINATION
    // -------------------------
    changePage(page) {
      if (page < 1 || page > this.users.last_page) return
      this.fetchUsers(page)
    },

    // -------------------------
    // SEARCH (DEBOUNCE)
    // -------------------------
    handleSearch() {
      clearTimeout(this.debounceTimer)

      this.debounceTimer = setTimeout(() => {
        this.fetchUsers(1)
      }, 500)
    },

    // -------------------------
    // DEACTIVATE
    // -------------------------
    async deactivateUser(id) {
      if (!confirm('Deactivate this user?')) return

      try {
        await api.put(`/users/${id}/deactivate`)
        this.fetchUsers(this.users.current_page)
      } catch (error) {
        console.error(error)
      }
    },

    // -------------------------
    // ACTIVATE
    // -------------------------
    async activateUser(id) {
      if (!confirm('Activate this user?')) return

      try {
        await api.put(`/users/${id}/activate`)
        this.fetchUsers(this.users.current_page)
      } catch (error) {
        console.error(error)
      }
    },

    // -------------------------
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

/* Status badges */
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
