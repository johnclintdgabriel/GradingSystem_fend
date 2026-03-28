<template>
  <div class="flex h-screen bg-gray-100 overflow-hidden">

    <!-- ===== MOBILE OVERLAY ===== -->
    <div
      v-if="sidebarOpen"
      @click="sidebarOpen = false"
      class="fixed inset-0 bg-black/40 z-40 lg:hidden"
    ></div>

    <!-- ===== SIDEBAR ===== -->
    <aside
      :class="[
        'fixed lg:static z-50 top-0 left-0 h-full bg-gray-900 text-gray-200 flex flex-col shadow-xl transition-all duration-300',
        sidebarCollapsed ? 'w-20' : 'w-64',
        sidebarOpen ? 'translate-x-0' : '-translate-x-full',
        'lg:translate-x-0'
      ]"
    >

      <!-- ===== LOGO / HEADER ===== -->
      <div class="border-b border-gray-700 h-16 flex items-center justify-between px-4">
        <h2 v-show="!sidebarCollapsed" class="text-lg lg:text-xl font-bold text-white">
          Grading System
        </h2>

        <!-- DESKTOP TOGGLE -->
        <button
          @click="toggleCollapse"
          class="hidden lg:block text-white hover:text-gray-300 text-lg"
        >
          ☰
        </button>
      </div>

      <!-- ===== NAVIGATION ===== -->
      <nav class="flex-1 p-2 space-y-2 overflow-y-auto">

        <router-link to="/admin/dashboard" class="nav-link" active-class="nav-active">
          📊 <span v-if="!sidebarCollapsed">Dashboard</span>
        </router-link>

        <router-link to="/admin/students" class="nav-link" active-class="nav-active">
          👨‍🎓 <span v-if="!sidebarCollapsed">Students</span>
        </router-link>

        <router-link to="/admin/subjects" class="nav-link" active-class="nav-active">
          📚 <span v-if="!sidebarCollapsed">Subjects</span>
        </router-link>

        <router-link to="/admin/grades" class="nav-link" active-class="nav-active">
          📝 <span v-if="!sidebarCollapsed">Grades</span>
        </router-link>

        <router-link to="/admin/sections" class="nav-link" active-class="nav-active">
          🏫 <span v-if="!sidebarCollapsed">Sections</span>
        </router-link>

        <router-link to="/admin/users" class="nav-link" active-class="nav-active">
          👥 <span v-if="!sidebarCollapsed">Users</span>
        </router-link>

      </nav>

      <!-- ===== LOGOUT ===== -->
      <div class="p-4 border-t border-gray-700">
        <button @click="confirmLogout" class="nav-link w-full">
          🚪 <span v-if="!sidebarCollapsed">Logout</span>
        </button>
      </div>

    </aside>

    <!-- ===== MAIN CONTENT ===== -->
    <div class="flex-1 flex flex-col min-w-0">

      <!-- ===== TOPBAR ===== -->
      <header class="bg-white shadow px-4 py-3 lg:px-6 flex items-center justify-between">

        <!-- MOBILE MENU BUTTON -->
        <button
          @click="sidebarOpen = true"
          class="lg:hidden text-gray-700 text-xl"
        >
          ☰
        </button>

        <h1 class="font-semibold text-sm sm:text-base lg:text-lg">
          Grading System
        </h1>

      </header>

      <!-- ===== PAGE CONTENT ===== -->
      <main class="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        <router-view />
      </main>

    </div>

  </div>
</template>

<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();

const sidebarOpen = ref(false);      // Mobile sidebar
const sidebarCollapsed = ref(false); // Desktop collapse

// Toggle collapse (desktop only)
const toggleCollapse = () => {
  sidebarCollapsed.value = !sidebarCollapsed.value;
};

// Logout function
const logout = () => {
  localStorage.removeItem("user");
  router.push("/login");
};

// Confirm logout
const confirmLogout = () => {
  if (confirm("Are you sure you want to logout?")) {
    logout();
  }
};

// Auto close sidebar after route change (mobile UX)
router.afterEach(() => {
  sidebarOpen.value = false;
});
</script>

<style>
@layer components {

  /* ===== NAVIGATION STYLE ===== */
  .nav-link {
    @apply flex items-center gap-3 px-4 py-2 rounded-lg hover:bg-gray-800 transition text-sm sm:text-base;
  }

  .nav-active {
    @apply bg-blue-600 text-white;
  }

}
</style>
