<template>
  <div class="evaluatee-wrapper">
    <v-container class="py-6 px-4 px-sm-8">
      
      <v-card border="0" class="header-card mb-6 pa-6 elevation-1" rounded="xl">
        <div class="d-flex align-center justify-space-between flex-wrap ga-4">
          <div class="d-flex align-center">
            <v-avatar color="#FFF0F3" size="56" class="mr-4">
              <v-icon color="#FFB1C1" size="32">mdi-account-heart</v-icon>
            </v-avatar>
            <div>
              <h3 class="text-h5 font-weight-black color-pink-dark">ข้อมูลการทำงาน</h3>
              <p class="text-caption text-grey-darken-1">จัดการข้อมูลและตรวจสอบหลักฐานการประเมินของคุณ</p>
            </div>
          </div>
          
          <v-btn 
            color="#FFB1C1" 
            variant="flat" 
            rounded="pill"
            class="px-6 text-white"
            @click="confirmLogout"
          >
            <v-icon start icon="mdi-logout-variant"></v-icon>
            <span v-if="!mobile">ออกจากระบบ</span>
          </v-btn>
        </div>
      </v-card>

      <div v-if="mobile && users.length > 0">
        <v-card v-for="user in users" :key="user.id" border="0" class="mb-4 pa-4 elevation-2 rounded-xl bg-white">
          <div class="d-flex align-center mb-4">
            <v-avatar color="#FFF9FA" size="48" class="mr-3 border-pink-light">
              <v-icon color="#FFB1C1">mdi-badge-account-horizontal</v-icon>
            </v-avatar>
            <div>
              <div class="text-subtitle-1 font-weight-bold color-pink-dark">{{ user.name_th }}</div>
              <div class="text-caption text-grey">แผนก: {{ user.department_id }} | ID: {{ user.id }}</div>
            </div>
          </div>
          <v-btn 
            block 
            class="btn-pink-soft" 
            prepend-icon="mdi-folder-open-heart" 
            rounded="lg"
            @click="openManageDialog(user)"
          >
            จัดการไฟล์หลักฐาน
          </v-btn>
        </v-card>
      </div>

      <v-card v-else border="0" class="main-table-card elevation-2 rounded-xl" overflow="hidden">
        <v-data-table 
          :headers="headers" 
          :items="users" 
          :loading="loading" 
          hide-default-footer
          class="modern-pink-table"
        >
          <template v-slot:item.role="{ value }">
            <v-chip color="#FFB1C1" size="small" variant="flat" class="text-white px-4">
              {{ value }}
            </v-chip>
          </template>

          <template v-slot:item.manage_action="{ item }">
            <v-btn 
              class="btn-pink-soft text-none" 
              size="small" 
              prepend-icon="mdi-folder-open"
              rounded="pill"
              @click="openManageDialog(item)"
            >
              จัดการไฟล์แนบ
            </v-btn>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog 
      v-model="manageDialog" 
      :max-width="mobile ? '100%' : '800'" 
      :fullscreen="mobile"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card class="bg-white rounded-xl">
        <v-toolbar color="white" class="border-bottom-pink px-2">
          <v-icon color="#FFB1C1" class="ml-4">mdi-folder-sync</v-icon>
          <v-toolbar-title class="color-pink-dark font-weight-bold ml-2">จัดการไฟล์หลักฐาน</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" color="grey" variant="text" @click="closeManageDialog"></v-btn>
        </v-toolbar>

        <v-card-text class="pa-4 pa-sm-8 bg-pink-lightest">
          <v-card border flat class="pa-6 mb-8 text-center bg-white rounded-xl border-dashed-pink">
            <v-icon size="56" color="#FFDDE4" icon="mdi-cloud-upload-outline" class="mb-3"></v-icon>
            <div class="text-h6 font-weight-bold color-pink-dark">เพิ่มหลักฐานใหม่</div>
            <p class="text-caption text-grey mb-6">รองรับไฟล์ภาพ, PDF หรือไฟล์บีบอัด (ZIP/RAR)</p>
            
            <v-btn 
              class="btn-pink-soft px-10" 
              size="large"
              rounded="pill"
              :loading="uploading"
              @click="triggerUpload"
            >
              <v-icon start icon="mdi-plus-circle"></v-icon>
              เลือกและอัปโหลดไฟล์
            </v-btn>
          </v-card>

          <div class="d-flex align-center mb-6">
             <v-icon icon="mdi-attachment-plus" class="mr-2" color="#FFB1C1"></v-icon>
             <h3 class="text-subtitle-1 font-weight-bold color-pink-dark">รายการไฟล์ที่ส่งแล้ว ({{ evidenceList.length }})</h3>
          </div>
          
          <div v-if="loadingFiles" class="text-center py-10">
            <v-progress-circular indeterminate color="#FFB1C1"></v-progress-circular>
          </div>

          <v-row v-else dense>
            <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="6" md="4">
              <v-card border flat class="file-card-white h-100 bg-white shadow-sm rounded-lg">
                <v-img 
                  v-if="isImage(file.file_name)"
                  :src="file.url" 
                  height="130" 
                  cover 
                  class="bg-grey-lighten-4"
                ></v-img>
                <div v-else class="d-flex flex-column align-center justify-center bg-grey-lighten-5 border-b" style="height: 130px;">
                    <v-icon size="48" :color="getFileColor(file.file_name)" :icon="getFileIcon(file.file_name)"></v-icon>
                </div>

                <v-card-item class="pa-3">
                  <div class="text-caption text-truncate font-weight-bold color-pink-dark">{{ file.file_name }}</div>
                  <div class="text-grey" style="font-size: 10px;">{{ formatDate(file.created_at) }}</div>
                </v-card-item>

                <v-divider color="#FFF0F3"></v-divider>
                
                <v-card-actions class="pa-2">
                  <v-btn 
                    variant="flat" 
                    color="#FFF0F3" 
                    size="small"
                    class="color-pink-dark px-4"
                    rounded="pill"
                    :href="file.url" 
                    target="_blank"
                  >เปิดดู</v-btn>
                  <v-spacer></v-spacer>
                  <v-btn 
                    variant="text" 
                    color="#FFB1C1" 
                    density="comfortable"
                    icon="mdi-trash-can-outline"
                    :loading="deletingId === file.id"
                    @click="deleteFile(file.id)"
                  ></v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>

    <input 
      type="file" 
      ref="fileInputRef" 
      style="display: none" 
      accept="image/*, application/pdf, .zip, .rar, application/zip"
      @change="onFileSelected"
    />
  </div>
</template>

<script setup>
/** * ⚠️ LOGIC SECTION: ห้ามแตะต้องเด็ดขาด (รักษา Code เดิม 100%) */
import { onMounted, ref } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const router = useRouter()
const users = ref([])
const loading = ref(false)

const manageDialog = ref(false)
const evidenceList = ref([])
const loadingFiles = ref(false)
const uploading = ref(false)
const deletingId = ref(null) 
const targetUserId = ref(null)
const fileInputRef = ref(null) 

const headers = [
  { title: 'ID', key: 'id', align: 'start' },
  { title: 'ชื่อ-นามสกุล', key: 'name_th' },
  { title: 'ตำแหน่ง', key: 'role' },
  { title: 'แผนก', key: 'department_id' },
  { title: 'การจัดการ', key: 'manage_action', align: 'center', sortable: false }, 
]

const isImage = (f) => /\.(jpg|jpeg|png|gif|webp)$/i.test(f)
const getFileIcon = (f) => /\.pdf$/i.test(f) ? 'mdi-file-pdf-box' : (/\.(zip|rar)$/i.test(f) ? 'mdi-folder-zip' : 'mdi-file-document-outline')
const getFileColor = (f) => /\.pdf$/i.test(f) ? '#FF8A8A' : (/\.(zip|rar)$/i.test(f) ? '#FFB1C1' : 'grey')
const formatDate = (d) => d ? new Date(d).toLocaleString('th-TH', { dateStyle: 'short', timeStyle: 'short' }) : '-'

const closeManageDialog = () => manageDialog.value = false

async function openManageDialog(item) {
  targetUserId.value = item.id
  manageDialog.value = true
  await fetchEvidenceList()
}

async function fetchEvidenceList() {
  loadingFiles.value = true
  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${targetUserId.value}`)
    evidenceList.value = res.data.data || []
  } catch (e) { console.error(e) } finally { loadingFiles.value = false }
}

const triggerUpload = () => fileInputRef.value.click()

async function onFileSelected(event) {
  const file = event.target.files[0]
  if (!file) return
  uploading.value = true
  const formData = new FormData()
  formData.append('image', file)
  try {
    await axios.post(`http://localhost:7000/api/upload/evidence/${targetUserId.value}`, formData)
    await fetchEvidenceList()
  } catch (e) { alert("❌ อัปโหลดไม่สำเร็จ") } 
  finally { uploading.value = false; event.target.value = null }
}

async function deleteFile(id) {
  if(!confirm("ลบไฟล์นี้ใช่หรือไม่?")) return
  deletingId.value = id
  try {
    await axios.delete(`http://localhost:7000/api/upload/evidence/${id}`)
    await fetchEvidenceList()
  } finally { deletingId.value = null }
}

async function fetchData(myId) {
  loading.value = true
  try {
    const response = await axios.get("http://localhost:7000/api/alluser/allusers")
    const myData = (response.data.list || []).find(u => u.id === myId)
    if (myData) users.value = [myData]
  } finally { loading.value = false }
}

const confirmLogout = () => { if(confirm('ออกจากระบบ?')) { localStorage.clear(); router.push('/login') } }

onMounted(() => {
  const user = JSON.parse(localStorage.getItem('user_data') || '{}')
  if (!user.id || (user.role !== 'evaluatee' && user.role !== 'admin')) {
    router.push('/login'); return
  }
  fetchData(user.id)
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.evaluatee-wrapper {
  font-family: 'Kanit', sans-serif;
  background-color: #ffffff;
  min-height: 100vh;
}

.color-pink-dark { color: #8C5E69; }

.header-card {
  background: white;
  border: 1px solid #FFF0F3 !important;
}

.btn-pink-soft {
  background-color: #FFB1C1 !important;
  color: white !important;
  font-weight: 600;
}

.modern-pink-table :deep(th) {
  background-color: #FFF9FA !important;
  color: #8C5E69 !important;
  font-weight: 600 !important;
}

.bg-pink-lightest {
  background-color: #FFF9FA;
}

.border-bottom-pink {
  border-bottom: 1px solid #FFF0F3 !important;
}

.border-dashed-pink {
  border: 2px dashed #FFDDE4 !important;
}

.file-card-white {
  transition: all 0.3s ease;
  border: 1px solid #FFF0F3 !important;
}
.file-card-white:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 15px rgba(255, 177, 193, 0.15) !important;
}

.border-pink-light {
  border: 1px solid #FFF0F3 !important;
}
</style>