<template>
  <div class="p-6 bg-gray-100 min-h-screen">
    <!-- Header -->
    <div class="flex justify-between items-center mb-8">
      <h1 class="text-3xl font-bold">Dashboard</h1>
      <!-- You can add logout button or profile icon here -->
    </div>

    <!-- Cards Grid -->
    <div class="grid grid-cols-3 gap-6">
      <!-- Card 1: Total Students -->
      <div class="bg-white p-6 rounded-xl shadow flex flex-col items-center">
        <!-- Resized image -->
        <p class="text-gray-500 text-center">Total Students</p>
        <h2 class="text-3xl font-bold mt-2">120</h2>
      </div>
    </div>
    
    <div class="grid grid-cols-3 gap-6">
      <!-- Card 1: Total Students -->
      <div class="bg-white p-6 rounded-xl shadow flex flex-col items-center">
        <!-- Resized image -->
        <p class="text-gray-500 text-center">Total Students</p>
        <h2 class="text-3xl font-bold mt-2">120</h2>
      </div>
    </div>
  </div>
</template>

<script>
export default {};
</script>

<style scoped>
/* Optional: Add hover effect for cards */
.bg-white:hover {
  transform: translateY(-2px);
  transition: transform 0.2s;
}
</style>
