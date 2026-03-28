<template>
  <div class="register-page">
    <div class="card">
      <h1 class="card-header">Register</h1>

      <div class="card-body">
        <!-- Username -->
        <input 
          ref="usernameInput"
          v-model="username" 
          placeholder="Username" 
          class="input-field w-full mb-4"
          @keyup.enter="focusEmail"
        />

        <!-- Email -->
        <input 
          ref="emailInput"
          v-model="email" 
          placeholder="Email" 
          class="input-field w-full mb-4"
          @keyup.enter="focusPassword"
        />

        <select v-model="role" class="input-field w-full mb-4">
          <option value="" disabled>Select Role</option>
          <option value="admin">Admin</option>
          <option value="teacher">Teacher</option>
        </select>

        <!-- Password -->
        <input 
          ref="passwordInput"
          v-model="password" 
          type="password" 
          placeholder="Password" 
          class="input-field w-full mb-4"
          @keyup.enter="focusPasswordConfirm"
        />

        <!-- Confirm Password -->
        <input 
          ref="passwordConfirmInput"
          v-model="passwordConfirm" 
          type="password" 
          placeholder="Confirm Password" 
          class="input-field w-full mb-4"
          @keyup.enter="register"
        />

        <button 
          @click="register" 
          class="btn-primary w-full mb-2"
        >
          Register
        </button>
      </div>

      <p v-if="errorMessage" style="color:red">{{ errorMessage }}</p>
      <p v-if="successMessage" style="color:green">{{ successMessage }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import api from '../../services/api.js';


const username = ref('');
const email = ref('');
const role = ref('');
const password = ref('');
const passwordConfirm = ref('');
const errorMessage = ref('');
const successMessage = ref('');
const router = useRouter();

// Refs for inputs
const usernameInput = ref(null);
const emailInput = ref(null);
const passwordInput = ref(null);
const passwordConfirmInput = ref(null);

// Functions to move focus
function focusEmail() {
  emailInput.value.focus();
}
function focusPassword() {
  passwordInput.value.focus();
}
function focusPasswordConfirm() {
  passwordConfirmInput.value.focus();
}

// Registration function
async function register() {
  errorMessage.value = '';
  successMessage.value = '';

  if (!username.value || !email.value || !password.value || !passwordConfirm.value) {
    errorMessage.value = 'All fields are required';
    return;
  }

  if (password.value !== passwordConfirm.value) {
    errorMessage.value = "Passwords don't match!";
    return;
  }

  try {
    const response = await api.post('/register', {
      username: username.value.trim(),
      email: email.value.trim(),
      role: role.value,
      password: password.value,
      password_confirmation: passwordConfirm.value,
    });

    successMessage.value = response.data.message || 'Registration successful!';

    // Redirect to login
    setTimeout(() => router.push('/login'), 1000);

  } catch (error) {
    if (error.response && error.response.data) {
      if (error.response.data.errors) {
        const firstErrorKey = Object.keys(error.response.data.errors)[0];
        errorMessage.value = error.response.data.errors[firstErrorKey][0];
      } else {
        errorMessage.value = error.response.data.message || 'Registration failed';
      }
    } else {
      errorMessage.value = 'Registration failed. Please try again.';
    }
  }
}
</script>
