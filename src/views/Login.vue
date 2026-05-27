<template>
  <div class="min-h-screen flex items-center justify-center bg-gray-100">
    <div class="card w-96">

      <div class="card-header text-center text-xl font-bold">
        Login
      </div>

      <div class="card-body">

        <input
          ref="emailInput"
          v-model="email"
          type="email"
          placeholder="Email"
          class="input-field w-full mb-4"
          @keyup.enter="focusPassword"
        />

        <input
          ref="passwordInput"
          v-model="password"
          type="password"
          placeholder="Password"
          class="input-field w-full mb-2"
          @keyup.enter="login"
        />

        <p v-if="errorMessage" class="text-red-600 mb-4 text-sm">
          {{ errorMessage }}
        </p>

        <button class="btn-primary w-full" @click="login">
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
  errorMessage.value = ''

  if (!email.value || !password.value) {
    errorMessage.value = 'Please enter email and password'
    return
  }

  try {
    const response = await api.post('/login', {
      email: email.value,
      password: password.value
    })

    // ✅ FIX: get BOTH user and token
    const { user, token } = response.data

    if (!user || !token) {
      errorMessage.value = 'Invalid login response'
      return
    }

    // ✅ SAVE AUTH DATA
    localStorage.setItem('user', JSON.stringify(user))
    localStorage.setItem('token', token)

    // Redirect based on role
    if (user.role === 'admin') {
      router.push('/admin/dashboard')
    } 
    else if (user.role === 'teacher') {
      router.push('/teacher/dashboard')
    } 
    else {
      errorMessage.value = 'Unauthorized role'
    }

  } catch (error) {
    console.error(error)

    if (error.response?.data?.message) {
      errorMessage.value = error.response.data.message
    } else {
      errorMessage.value = 'Login failed or server error'
    }
  }
}
</script>