<template>
  <div class="login-page-wrapper">
    
    <v-container fluid class="fill-height d-flex align-center justify-center">
      
      <v-card 
        :width="mobile ? '95%' : '440'" 
        class="main-card-ui"
        elevation="0"
        rounded="xl"
      >
        <div :class="mobile ? 'pa-6' : 'pa-12'">
          
          <div class="text-center mb-10">
            <div class="logo-wrapper mb-4">
              <v-icon size="42" icon="mdi-flower-poppy" color="white"></v-icon>
            </div>
            <h1 class="text-h4 font-weight-black gradient-text mb-2">Login</h1>
            <p class="text-body-2 text-grey-darken-1">กรุณาเข้าสู่ระบบเพื่อใช้งานต่อ</p>
          </div>

          <v-form @submit.prevent="onLogin">
            <div class="input-group">
              <label class="custom-label">Email Address</label>
              <v-text-field 
                v-model="email" 
                placeholder="example@mail.com"
                prepend-inner-icon="mdi-email-outline"
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                class="mb-2 custom-field"
                hide-details="auto"
              ></v-text-field>
            </div>
            
            <div class="input-group mt-4">
              <label class="custom-label">Password</label>
              <v-text-field 
                v-model="password" 
                :type="showPassword ? 'text' : 'password'" 
                placeholder="••••••••"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                @click:append-inner="showPassword = !showPassword"
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                class="mb-6 custom-field"
                hide-details="auto"
              ></v-text-field>
            </div>

            <v-btn 
              class="login-btn-styled" 
              block 
              height="56"
              type="submit" 
              :loading="loading"
              elevation="0"
            >
              <span class="text-button font-weight-bold">Sign In</span>
              <v-icon end icon="mdi-arrow-right" class="ml-2"></v-icon>
            </v-btn>
          </v-form>

          <div class="d-flex align-center my-8">
            <v-divider></v-divider>
            <span class="mx-4 text-caption text-grey-lighten-1">OR</span>
            <v-divider></v-divider>
          </div>

          <v-btn 
            block 
            variant="outlined" 
            color="#FFB6C1" 
            height="50"
            class="register-btn-styled"
            rounded="lg"
            @click="goToRegister"
          >
            สร้างบัญชีใหม่
          </v-btn>
        </div>
      </v-card>

    </v-container>

    <div class="footer-text text-caption text-center pb-4">
      © 2026 Modern Pink UI • Minimal Design
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

/** * LOGIC SECTION: ห้ามแตะต้องตัวแปรเดิมเพื่อ Backend 
 */
const { mobile } = useDisplay()
const router = useRouter()

const email = ref('')
const password = ref('')
const loading = ref(false)
const showPassword = ref(false)

const goToRegister = () => {
  router.push('/register')
}

const onLogin = async () => {
  if (!email.value || !password.value) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน');
    return;
  }

  loading.value = true;

  try {
    const res = await axios.post('http://localhost:7000/api/alluser/login/', {
      email: email.value,
      password: password.value
    })

    localStorage.setItem('token', res.data.token || 'mock-token')
    localStorage.setItem('user_data', JSON.stringify(res.data.user))

    const role = res.data.user.role;

    if (role === 'admin') {
        router.push('/alldata');    
    } else if (role === 'evaluator') {
        router.push('/evaluator');  
    } else if (role === 'evaluatee') {
        router.push('/evaluatee');  
    } else {
        alert('ไม่พบสิทธิ์การใช้งาน');
    }

  } catch (err: any) {
    const message = err.response?.data?.message || 'การเชื่อมต่อเซิร์ฟเวอร์ขัดข้อง'
    alert('เข้าสู่ระบบไม่สำเร็จ: ' + message)
  } finally {
    loading.value = false;
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.login-page-wrapper {
  font-family: 'Kanit', sans-serif;
  min-height: 100vh;
  width: 100%;
  /* Gradient Mesh Background: สวยแต่ไม่ค้างเพราะเป็น CSS พื้นฐาน */
  background-color: #ffffff;
  background-image: 
    radial-gradient(at 0% 0%, hsla(340, 100%, 96%, 1) 0, transparent 50%), 
    radial-gradient(at 100% 100%, hsla(340, 100%, 92%, 1) 0, transparent 50%),
    radial-gradient(at 100% 0%, hsla(320, 100%, 98%, 1) 0, transparent 50%);
  position: relative;
}

.main-card-ui {
  background: white !important;
  border: 1px solid #ffeff2 !important;
  box-shadow: 0 20px 60px -10px rgba(255, 182, 193, 0.25) !important;
}

.logo-wrapper {
  display: inline-flex;
  padding: 18px;
  background: linear-gradient(135deg, #ff85a2 0%, #ffacc0 100%);
  border-radius: 22px;
  box-shadow: 0 8px 20px rgba(255, 133, 162, 0.3);
}

.gradient-text {
  background: linear-gradient(90deg, #ff7597, #ff9eb5);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.custom-label {
  display: block;
  font-size: 0.85rem;
  font-weight: 600;
  color: #ff85a2;
  margin-bottom: 6px;
  margin-left: 4px;
}

/* Input Customization */
.custom-field :deep(.v-field) {
  border: 1px solid #ffebef !important;
  transition: all 0.2s ease;
}
.custom-field :deep(.v-field--focused) {
  border-color: #ff85a2 !important;
  background: white !important;
}

/* Buttons */
.login-btn-styled {
  background: linear-gradient(90deg, #ff85a2 0%, #ffacc0 100%) !important;
  color: white !important;
  border-radius: 14px !important;
  text-transform: none !important;
  letter-spacing: 0.5px;
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.login-btn-styled:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(255, 133, 162, 0.4) !important;
}

.register-btn-styled {
  text-transform: none !important;
  border: 2px solid #ffebef !important;
  font-weight: 600;
}

.footer-text {
  position: absolute;
  bottom: 0;
  width: 100%;
  color: #ffb6c1;
}

/* Responsive Fixes */
@media (max-width: 600px) {
  .main-card-ui {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
  }
  .login-page-wrapper {
    background-image: radial-gradient(at 50% 0%, hsla(340, 100%, 96%, 1) 0, transparent 70%);
  }
}
</style>