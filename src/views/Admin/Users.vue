<template>
<div>
    <h1 class="text-2xl font-bold mb-6">Subjects</h1>

    <!-- Button navigates to Register page -->
    <div class="mb-4">
    <button 
        class="btn-primary w-32 justify-end"
        @click="goToRegister"
    >
        Add User
    </button>
    </div>

    <div class="bg-white p-6 rounded-xl shadow">
    <p>Users table will go here.</p>
    </div>
</div>
</template>

<script>
export default {
methods: {
    goToRegister() {
      // Navigate to the register page
      this.$router.push({ path: '/admin/register' }) // make sure your route has name 'Register'
    }
}
}
</script>


