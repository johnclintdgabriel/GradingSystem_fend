<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="card w-96">

      <!-- Header -->
      <div class="card-header text-center text-xl font-bold">
        Login
      </div>

      <!-- Body -->
      <div class="card-body">

        <!-- Email Input -->
        <input 
          ref="emailInput"
          v-model="email"
          type="email"
          placeholder="Email"
          class="input-field w-full mb-4"
          @keyup.enter="focusPassword"
        />

        <!-- Password Input -->
        <input
          ref="passwordInput"
          v-model="password"
          type="password"
          placeholder="Password"
          class="input-field w-full mb-2"
          @keyup.enter="login"
        />

        <!-- Error Message -->
        <p v-if="errorMessage" class="text-red-600 mb-4 text-sm">
          {{ errorMessage }}
        </p>

        <!-- Login Button -->
        <button 
          class="btn-primary w-full"
          @click="login"
        >
          Login
        </button>

      </div>

    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../services/api.js'

const email = ref('')
const password = ref('')
const errorMessage = ref('')

const router = useRouter()
const emailInput = ref(null)
const passwordInput = ref(null)

function focusPassword() {
  passwordInput.value.focus()
}

async function login() {
  errorMessage.value = '' // reset previous error

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter email and password'
    return
  }

  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value
    })

    const user = response.data.user

    if (!user) {
      errorMessage.value = 'Invalid login'
      return
    }

    // Store user
    localStorage.setItem('user', JSON.stringify({
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role
    }))

    // Route based on role
    if (user.role === 'admin') router.push('/admin/dashboard')
    else if (user.role === 'teacher') router.push('/teacher/dashboard')
    else errorMessage.value = 'Unknown role'

  } catch (error) {
    console.error(error)

    // Laravel usually sends 422 (validation) or 401 (unauthorized)
    if (error.response) {
      const status = error.response.status

      // Use backend message if exists
      if (error.response.data && error.response.data.message) {
        errorMessage.value = error.response.data.message
      } else if (status === 401) {
        errorMessage.value = 'Invalid credentials'
      } else if (status === 422) {
        // Validation error
        errorMessage.value = Object.values(error.response.data.errors).flat().join(' ')
      } else {
        errorMessage.value = `Login failed. Status code: ${status}`
      }
    }
  }
}
</script>
