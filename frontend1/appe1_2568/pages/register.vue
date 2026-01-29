<template>
  <div class="register-page-wrapper">
    <v-container fluid class="fill-height d-flex align-center justify-center">
      
      <v-card 
        :width="mobile ? '95%' : '480'" 
        class="main-card-ui"
        elevation="0"
        rounded="xl"
      >
        <div :class="mobile ? 'pa-6' : 'pa-10'">
          
          <div class="text-center mb-8">
            <div class="logo-wrapper mb-4">
              <v-icon size="42" icon="mdi-account-plus-outline" color="white"></v-icon>
            </div>
            <h1 class="text-h4 font-weight-black gradient-text mb-2">Create Account</h1>
            <p class="text-body-2 text-grey-darken-1">กรอกข้อมูลเพื่อเริ่มใช้งานระบบประเมิน</p>
          </div>

          <v-form @submit.prevent="onRegister" ref="registerForm">
            
            <div class="input-group">
              <label class="custom-label">Full Name (Thai)</label>
              <v-text-field 
                v-model="form.name_th" 
                placeholder="ชื่อ-นามสกุล ภาษาไทย"
                prepend-inner-icon="mdi-account-outline"
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                class="mb-3 custom-field"
                hide-details="auto"
              ></v-text-field>
            </div>

            <div class="input-group">
              <label class="custom-label">Email Address</label>
              <v-text-field 
                v-model="form.email" 
                placeholder="example@mail.com"
                prepend-inner-icon="mdi-email-outline"
                type="email"
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                class="mb-3 custom-field"
                hide-details="auto"
              ></v-text-field>
            </div>

            <div class="input-group">
              <label class="custom-label">Password</label>
              <v-text-field 
                v-model="form.password" 
                :type="showPassword ? 'text' : 'password'" 
                placeholder="รหัสผ่านของคุณ"
                prepend-inner-icon="mdi-lock-outline"
                :append-inner-icon="showPassword ? 'mdi-eye-off-outline' : 'mdi-eye-outline'"
                @click:append-inner="showPassword = !showPassword"
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                class="mb-3 custom-field"
                hide-details="auto"
              ></v-text-field>
            </div>

            <div class="input-group">
              <label class="custom-label">User Role</label>
              <v-select 
                v-model="form.role" 
                :items="[
                  { title: 'ผู้รับการประเมิน (Evaluatee)', value: 'evaluatee' },
                  { title: 'ผู้ประเมิน (Evaluator)', value: 'evaluator' }
                ]" 
                variant="flat"
                bg-color="#FFF9FA"
                rounded="lg"
                prepend-inner-icon="mdi-briefcase-outline"
                class="mb-6 custom-field"
                hide-details="auto"
              ></v-select>
            </div>

            <v-btn 
              class="register-btn-styled" 
              block 
              height="56"
              type="submit" 
              :loading="loading"
              elevation="0"
            >
              <span class="text-button font-weight-bold">ยืนยันการสมัคร</span>
            </v-btn>
          </v-form>

          <div class="d-flex align-center my-6">
            <v-divider></v-divider>
          </div>

          <v-btn 
            block 
            variant="text" 
            color="#FF85A2" 
            height="40"
            class="login-link-btn"
            @click="$router.push('/login')"
          >
            มีบัญชีอยู่แล้ว? <span class="ml-1 font-weight-black">เข้าสู่ระบบ</span>
          </v-btn>
        </div>
      </v-card>

    </v-container>
    
    <div class="footer-text text-caption text-center pb-4">
      © 2026 Modern Pink UI • Minimal Registration
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const router = useRouter()
const { mobile } = useDisplay()

const loading = ref(false)
const showPassword = ref(false)

// Backend Logic คงเดิม 100%
const form = ref({
  name_th: '',
  email: '',
  password: '',
  role: 'evaluatee',
  department_id: 1,  
  org_group_id: 1    
})

async function onRegister() {
  if (!form.value.name_th || !form.value.email || !form.value.password) {
    alert('กรุณากรอกข้อมูลให้ครบถ้วน')
    return
  }

  loading.value = true
  try {
    await axios.post('http://localhost:7000/api/alluser/createallUser', form.value)
    alert('สมัครสมาชิกสำเร็จ! กรุณาเข้าสู่ระบบ')
    router.push('/login')
  } catch (error) {
    const errorMsg = error.response?.data?.message || error.message
    alert('สมัครไม่สำเร็จ: ' + errorMsg)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.register-page-wrapper {
  font-family: 'Kanit', sans-serif;
  min-height: 100vh;
  width: 100%;
  /* Performance Friendly Gradient Mesh */
  background-color: #ffffff;
  background-image: 
    radial-gradient(at 0% 0%, hsla(340, 100%, 96%, 1) 0, transparent 50%), 
    radial-gradient(at 100% 100%, hsla(340, 100%, 92%, 1) 0, transparent 50%),
    radial-gradient(at 0% 100%, hsla(320, 100%, 98%, 1) 0, transparent 50%);
  position: relative;
}

.main-card-ui {
  background: white !important;
  border: 1px solid #ffeff2 !important;
  box-shadow: 0 20px 60px -10px rgba(255, 182, 193, 0.2) !important;
}

.logo-wrapper {
  display: inline-flex;
  padding: 16px;
  background: linear-gradient(135deg, #ff85a2 0%, #ffacc0 100%);
  border-radius: 20px;
  box-shadow: 0 8px 15px rgba(255, 133, 162, 0.25);
}

.gradient-text {
  background: linear-gradient(90deg, #ff7597, #ff9eb5);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.custom-label {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: #ff85a2;
  margin-bottom: 4px;
  margin-left: 4px;
}

/* Input Styles */
.custom-field :deep(.v-field) {
  border: 1px solid #ffeff2 !important;
  transition: all 0.2s ease;
}
.custom-field :deep(.v-field--focused) {
  border-color: #ff85a2 !important;
  background: white !important;
}

/* Button Styles */
.register-btn-styled {
  background: linear-gradient(90deg, #ff85a2 0%, #ffacc0 100%) !important;
  color: white !important;
  border-radius: 14px !important;
  text-transform: none !important;
  font-size: 1.05rem;
  transition: transform 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}

.register-btn-styled:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 20px rgba(255, 133, 162, 0.35) !important;
}

.login-link-btn {
  text-transform: none !important;
  letter-spacing: 0;
}

.footer-text {
  position: absolute;
  bottom: 0;
  width: 100%;
  color: #ffc0cb;
}

/* Mobile Friendly */
@media (max-width: 600px) {
  .main-card-ui {
    border: none !important;
    box-shadow: none !important;
    background: transparent !important;
  }
}
</style>