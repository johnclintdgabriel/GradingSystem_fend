<template>
  <div class="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">

    <div class="w-full max-w-md bg-white rounded-2xl shadow-xl p-8">

      <!-- Header -->
      <h1 class="text-3xl font-bold text-center text-gray-800 mb-6">
        Create Account
      </h1>

      <!-- Username -->
      <input
        ref="usernameInput"
        v-model="username"
        placeholder="Username"
        class="w-full mb-3 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
        @keyup.enter="focusEmail"
      />

      <!-- Email -->
      <input
        ref="emailInput"
        v-model="email"
        placeholder="Email"
        type="email"
        class="w-full mb-3 px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
        @keyup.enter="focusRole"
      />

      <!-- Role -->
      <select
        v-model="role"
        ref="roleInput"
        class="w-full mb-3 px-4 py-3 border rounded-lg bg-white focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
        @keyup.enter="focusPassword"
      >
        <option value="" disabled>Select Role</option>
        <option value="admin">Admin</option>
        <option value="teacher">Teacher</option>
      </select>

      <!-- Password -->
      <div class="relative mb-3">
        <input
          ref="passwordInput"
          v-model="password"
          :type="showPassword ? 'text' : 'password'"
          placeholder="Password"
          class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
          @keyup.enter="focusPasswordConfirm"
        />

        <button
          type="button"
          class="absolute right-3 top-3 text-sm text-gray-500 hover:text-gray-700"
          @click="showPassword = !showPassword"
        >
          {{ showPassword ? 'Hide' : 'Show' }}
        </button>
      </div>

      <!-- Confirm Password -->
      <div class="relative mb-4">
        <input
          ref="passwordConfirmInput"
          v-model="passwordConfirm"
          :type="showConfirm ? 'text' : 'password'"
          placeholder="Confirm Password"
          class="w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none transition"
          @keyup.enter="openConfirmModal"
        />

        <button
          type="button"
          class="absolute right-3 top-3 text-sm text-gray-500 hover:text-gray-700"
          @click="showConfirm = !showConfirm"
        >
          {{ showConfirm ? 'Hide' : 'Show' }}
        </button>
      </div>

      <!-- Button -->
      <button
        @click="openConfirmModal"
        :disabled="loading"
        class="w-full py-3 rounded-lg font-semibold text-white transition"
        :class="loading
          ? 'bg-indigo-300 cursor-not-allowed'
          : 'bg-indigo-600 hover:bg-indigo-700'"
      >
        {{ loading ? 'Processing...' : 'Register' }}
      </button>

      <!-- Messages -->
      <p v-if="errorMessage" class="text-red-500 text-sm mt-4 text-center">
        {{ errorMessage }}
      </p>

      <p v-if="successMessage" class="text-green-600 text-sm mt-4 text-center">
        {{ successMessage }}
      </p>
    </div>

    <!-- ================= CONFIRMATION MODAL ================= -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 px-4"
    >
      <div class="bg-white w-full max-w-sm rounded-xl shadow-lg p-6">

        <h2 class="text-xl font-semibold text-gray-800 mb-3">
          Confirm Registration
        </h2>

        <p class="text-gray-600 mb-5">
          Are you sure you want to create this account?
        </p>

        <div class="flex justify-end gap-3">
          <button
            @click="showModal = false"
            class="px-4 py-2 rounded-lg border hover:bg-gray-100"
            :disabled="loading"
          >
            Cancel
          </button>

          <button
            @click="register"
            class="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            :disabled="loading"
          >
            {{ loading ? 'Saving...' : 'Confirm' }}
          </button>
        </div>

      </div>
    </div>

  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../../services/api.js'

const username = ref('')
const email = ref('')
const role = ref('')
const password = ref('')
const passwordConfirm = ref('')

const errorMessage = ref('')
const successMessage = ref('')
const loading = ref(false)

const showPassword = ref(false)
const showConfirm = ref(false)

// NEW: modal control
const showModal = ref(false)

const router = useRouter()

// refs
const usernameInput = ref(null)
const emailInput = ref(null)
const roleInput = ref(null)
const passwordInput = ref(null)
const passwordConfirmInput = ref(null)

// focus helpers
function focusEmail() {
  emailInput.value?.focus()
}
function focusRole() {
  roleInput.value?.focus()
}
function focusPassword() {
  passwordInput.value?.focus()
}
function focusPasswordConfirm() {
  passwordConfirmInput.value?.focus()
}

// OPEN MODAL FIRST (instead of direct register)
function openConfirmModal() {
  errorMessage.value = ''

  if (!username.value || !email.value || !role.value || !password.value || !passwordConfirm.value) {
    errorMessage.value = 'All fields are required'
    return
  }

  if (password.value !== passwordConfirm.value) {
    errorMessage.value = "Passwords don't match!"
    return
  }

  showModal.value = true
}

// ACTUAL REGISTER (called from modal confirm)
async function register() {
  errorMessage.value = ''
  successMessage.value = ''
  showModal.value = false
  loading.value = true

  try {
    const response = await api.post('/register', {
      username: username.value.trim(),
      email: email.value.trim(),
      role: role.value,
      password: password.value,
      password_confirmation: passwordConfirm.value,
    })

    successMessage.value = response.data.message || 'Registration successful!'

    setTimeout(() => router.push('/users'), 1000)

  } catch (error) {
    if (error.response?.data?.errors) {
      const firstError = Object.keys(error.response.data.errors)[0]
      errorMessage.value = error.response.data.errors[firstError][0]
    } else {
      errorMessage.value = error.response?.data?.message || 'Registration failed'
    }
  } finally {
    loading.value = false
  }
}
</script>
