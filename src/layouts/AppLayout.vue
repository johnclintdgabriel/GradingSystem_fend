<template>
  <div class="flex h-screen bg-gray-100">

    <!-- Mobile Overlay -->
    <div
      v-if="sidebarOpen && !sidebarCollapsed"
      @click="sidebarOpen = false"
      class="fixed inset-0 bg-gray-900 bg-opacity-40 z-40 lg:hidden"
    ></div>

    <!-- Sidebar -->
    <aside
      :class="[
        'fixed lg:static z-50 top-0 left-0 h-full bg-gray-900 text-gray-200 flex flex-col shadow-xl transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-64',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0'
      ]"
    >

      <!-- Logo + Toggle -->
      <div class="border-b border-gray-700 relative h-16 flex items-center px-4">
        <h2
          v-show="!sidebarCollapsed"
          class="text-xl font-bold text-white whitespace-nowrap transition-all duration-300"
        >
          Grading System
        </h2>

        <!-- Toggle Button -->
        <button
          @click="toggleSidebar"
          class="absolute right-4 top-1/2 -translate-y-1/2 lg:flex items-center px-3 py-2 rounded-lg bg-gray-800 hover:bg-gray-700 text-white transition"
        >
          ☰
        </button>
      </div>

      <!-- Navigation -->
      <nav class="flex-1 p-2 space-y-2">

        <router-link to="/admin/dashboard"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          📊 <span v-if="!sidebarCollapsed">Dashboard</span>
        </router-link>

        <router-link to="/admin/students"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          👨‍🎓 <span v-if="!sidebarCollapsed">Students</span>
        </router-link>

        <router-link to="/admin/subjects"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          📚 <span v-if="!sidebarCollapsed">Subjects</span>
        </router-link>

        <router-link to="/admin/grades"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          📝 <span v-if="!sidebarCollapsed">Grades</span>
        </router-link>

        <router-link to="/admin/sections"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          🏫 <span v-if="!sidebarCollapsed">Sections</span>
        </router-link>

        <router-link to="/admin/users"
          class="flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition"
          active-class="bg-blue-600 text-white">
          👥 <span v-if="!sidebarCollapsed">Users</span>
        </router-link>

      </nav>

      <!-- Logout -->
      <div class="p-4 border-t border-gray-700">
        <button
          @click="confirmLogout"
          class="flex items-center gap-3 w-full px-4 py-2 rounded-lg hover:bg-red-600 hover:text-white transition"
        >
          🚪 <span v-if="!sidebarCollapsed">Logout</span>
        </button>
      </div>

    </aside>

    <!-- Main Content -->
    <div class="flex-1 flex flex-col">

      <!-- ✅ FINAL FIXED TOPBAR -->
      <header class="bg-white shadow p-4 flex items-center justify-between">

        <!-- Left: Mobile Toggle -->
        <button
          @click="sidebarOpen = !sidebarOpen"
          class="text-gray-700 lg:hidden flex-shrink-0"
        >
          ☰
        </button>

        <!-- Right: Username -->
        <div class="flex items-center gap-1 sm:gap-2 min-w-0">
          <span class="text-gray-600 text-xs sm:text-sm whitespace-nowrap">
            Welcome,
          </span>
          <span class="font-bold text-xs sm:text-lg text-gray-800 truncate max-w-[140px] sm:max-w-none">
            {{ username }}
          </span>
        </div>

      </header>

      <!-- Page Content -->
      <main class="flex-1 p-4 lg:p-8 overflow-y-auto">
        <router-view />
      </main>

    </div>

  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const sidebarOpen = ref(false);
const sidebarCollapsed = ref(false);

// ✅ Username state
const username = ref("User");

// Toggle sidebar
const toggleSidebar = () => {
  if (window.innerWidth >= 1024) {
    sidebarCollapsed.value = !sidebarCollapsed.value;
  } else {
    sidebarOpen.value = !sidebarOpen.value;
  }
};

// ✅ Load logged-in user
onMounted(() => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (user && user.username) {
    username.value = user.username;
  }
});

const logout = () => {
  localStorage.removeItem("user");
  router.push("/login");
};

const confirmLogout = () => {
  if (confirm("Are you sure you want to logout?")) {
    logout();
  }
};

// Auto close sidebar on mobile
router.afterEach(() => {
  if (window.innerWidth < 1024) sidebarOpen.value = false;
});
</script>
