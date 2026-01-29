<template>
  <div class="admin-wrapper">
    <v-container class="py-6 px-4 px-sm-8">
      
      <v-row class="mb-6 align-center">
        <v-col cols="12" sm="6">
          <div class="d-flex align-center mb-1">
            <v-icon color="#FF85A2" size="32" class="mr-3">mdi-shield-check</v-icon>
            <h1 class="text-h4 font-weight-black color-title">Admin Console</h1>
          </div>
          <p class="text-body-2 color-subtitle ml-11">จัดการข้อมูลผู้ใช้งานและสิทธิ์ในระบบ</p>
        </v-col>
        
        <v-col cols="12" sm="6" class="d-flex justify-sm-end">
          <v-select 
            v-model="selectedRole" 
            :items="roleOptions" 
            label="กรองตามประเภท" 
            clearable
            prepend-inner-icon="mdi-filter-variant" 
            variant="flat" 
            bg-color="white"
            density="comfortable" 
            rounded="lg"
            class="filter-box elevation-1"
            hide-details
            @update:model-value="fetchData"
          ></v-select>
        </v-col>
      </v-row>

      <v-card border="0" class="main-card-ui elevation-3" rounded="xl">
        <v-toolbar flat color="white" class="px-4 border-bottom">
          <v-toolbar-title class="text-subtitle-1 font-weight-bold grey-darken-3">
            <v-icon start icon="mdi-format-list-bulleted" size="20" color="grey"></v-icon>
            User Management
          </v-toolbar-title>
          <v-spacer></v-spacer>

          <div class="d-flex ga-2">
            <v-btn 
              class="btn-purple text-none" 
              rounded="lg"
              elevation="0"
              @click="openAssignDialog"
            >
              <v-icon :start="!mobile" icon="mdi-account-switch"></v-icon>
              <span v-if="!mobile">จับคู่ประเมิน</span>
            </v-btn>

            <v-btn 
              class="btn-pink text-none" 
              rounded="lg"
              elevation="0"
              @click="add"
            >
              <v-icon :start="!mobile" icon="mdi-plus"></v-icon>
              <span v-if="!mobile">เพิ่มผู้ใช้</span>
            </v-btn>

            <v-btn 
              icon="mdi-power" 
              color="error" 
              variant="text" 
              @click="confirmLogout"
            ></v-btn>
          </div>
        </v-toolbar>

        <v-data-table 
          :headers="headers" 
          :items="users" 
          :loading="loading"
          hover
          class="modern-table"
        >
          <template v-slot:item.role="{ value }">
            <v-chip :color="getRoleColor(value)" size="x-small" variant="flat" class="font-weight-bold text-uppercase px-3">
              {{ value }}
            </v-chip>
          </template>

          <template v-slot:item.actions="{ item }">
            <div class="d-flex ga-1 justify-end">
              <v-btn v-if="item.role === 'evaluatee'" icon="mdi-file-eye-outline" variant="text" color="success" size="small" @click="openEvidenceDialog(item)"></v-btn>
              <v-btn icon="mdi-pencil-outline" variant="text" color="blue" size="small" @click="edit(item)"></v-btn>
              <v-btn icon="mdi-delete-outline" variant="text" color="red" size="small" @click="remove(item.id)"></v-btn>
            </div>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog v-model="dialog" :max-width="mobile ? '100%' : '500'" :fullscreen="mobile">
      <v-card rounded="xl">
        <v-toolbar class="header-gradient" dark>
          <v-toolbar-title class="text-white font-weight-bold">
            {{ isEditing ? 'แก้ไขข้อมูล' : 'เพิ่มผู้ใช้ใหม่' }}
          </v-toolbar-title>
          <v-btn icon="mdi-close" color="white" @click="dialog = false"></v-btn>
        </v-toolbar>
        <v-card-text class="pa-6">
          <v-row dense>
            <v-col cols="12" v-if="isEditing">
              <v-text-field v-model="formModel.id" label="ID" readonly variant="filled" density="compact" rounded="lg"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.email" label="Email" variant="outlined" color="#FF85A2" density="comfortable" rounded="lg"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.password" label="Password" type="password" variant="outlined" color="#FF85A2" density="comfortable" rounded="lg"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-text-field v-model="formModel.name_th" label="Name" variant="outlined" color="#FF85A2" density="comfortable" rounded="lg"></v-text-field>
            </v-col>
            <v-col cols="12">
              <v-select v-model="formModel.role" label="Role" :items="roleOptions" variant="outlined" color="#FF85A2" density="comfortable" rounded="lg"></v-select>
            </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" color="grey" @click="dialog = false">ยกเลิก</v-btn>
          <v-btn class="btn-pink px-8" rounded="lg" @click="save">บันทึก</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="evidenceDialog" :max-width="mobile ? '100%' : '800'" :fullscreen="mobile">
      <v-card rounded="xl">
        <v-toolbar color="success">
          <v-toolbar-title class="text-white">ไฟล์แนบ: {{ selectedEvidenceUser?.name_th }}</v-toolbar-title>
          <v-btn icon="mdi-close" color="white" @click="evidenceDialog = false"></v-btn>
        </v-toolbar>
        <v-card-text class="bg-grey-lighten-4 pa-4">
          <div v-if="loadingEvidence" class="d-flex justify-center py-10">
            <v-progress-circular indeterminate color="success"></v-progress-circular>
          </div>
          <v-row v-else dense>
            <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="4">
              <v-card border flat rounded="lg">
                <v-img :src="file.url" height="120" cover class="bg-white"></v-img>
                <div class="pa-2 text-caption text-truncate font-weight-bold">{{ file.file_name }}</div>
                <v-btn block variant="tonal" size="x-small" color="success" :href="file.url" target="_blank">View File</v-btn>
              </v-card>
            </v-col>
          </v-row>
        </v-card-text>
      </v-card>
    </v-dialog>

    <v-dialog v-model="assignDialog" :max-width="mobile ? '100%' : '600'" :fullscreen="mobile">
      <v-card rounded="xl">
        <v-toolbar color="#AB47BC">
          <v-toolbar-title class="text-white">จับคู่ผู้ประเมิน</v-toolbar-title>
          <v-btn icon="mdi-close" color="white" @click="assignDialog = false"></v-btn>
        </v-toolbar>
        <v-card-text class="pa-6">
          <v-select v-model="selectedEvaluatorId" :items="evaluatorList" item-title="name_th" item-value="id" label="เลือกผู้ประเมิน" variant="outlined" color="#AB47BC" rounded="lg"></v-select>
          <v-divider class="my-4"></v-divider>
          <p class="text-subtitle-2 mb-2 font-weight-bold">เลือกผู้รับการประเมิน:</p>
          <v-sheet border rounded="lg" class="overflow-y-auto" max-height="300">
             <v-list density="compact">
                <v-list-item v-for="user in evaluateeList" :key="user.id" class="px-2">
                  <template v-slot:prepend>
                    <v-checkbox-btn v-model="selectedEvaluateeIds" :value="user.id" color="purple"></v-checkbox-btn>
                  </template>
                  <v-list-item-title>{{ user.name_th }}</v-list-item-title>
                </v-list-item>
             </v-list>
          </v-sheet>
        </v-card-text>
        <v-card-actions class="pa-4 pt-0">
          <v-spacer></v-spacer>
          <v-btn variant="text" color="grey" @click="assignDialog = false">ยกเลิก</v-btn>
          <v-btn class="btn-purple px-8" rounded="lg" @click="saveAssignment">บันทึกจับคู่</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
/** * ⚠️ LOGIC SECTION: ห้ามแตะต้องเด็ดขาดตามคำสั่ง 
 * (ผม Copy ของเดิมคุณมาวางไว้เป๊ะๆ ครับ)
 */
import { onMounted, ref, computed, watch } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router'
import { useDisplay } from 'vuetify'

const router = useRouter()
const { mobile } = useDisplay()

const users = ref([])
const selectedRole = ref(null)
const loading = ref(false)
const roleOptions = ['admin', 'evaluator', 'evaluatee']

const dialog = ref(false)
const defaultForm = { id: null, email: '', name_th: '', role: '', department_id: 1, org_group_id: 1, password: '' }
const formModel = ref({ ...defaultForm })
const isEditing = computed(() => !!formModel.value.id)

const evidenceDialog = ref(false)
const evidenceList = ref([])
const loadingEvidence = ref(false)
const selectedEvidenceUser = ref(null)

const assignDialog = ref(false)
const evaluatorList = ref([])
const evaluateeList = ref([])
const selectedEvaluatorId = ref(null)
const selectedEvaluateeIds = ref([]) 

const headers = computed(() => {
  const baseHeaders = [
    { title: 'ชื่อ-นามสกุล', key: 'name_th', align: 'start' },
    { title: 'สิทธิ์', key: 'role', align: 'center' },
  ]
  if (!mobile.value) {
    baseHeaders.unshift({ title: 'ID', key: 'id' })
    baseHeaders.push({ title: 'อีเมล', key: 'email' })
    baseHeaders.push({ title: 'แผนก', key: 'department_id' })
  }
  baseHeaders.push({ title: '', key: 'actions', align: 'end', sortable: false })
  return baseHeaders
})

async function fetchData() {
  loading.value = true;
  try {
    let url = "http://localhost:7000/api/alluser/allusers";
    if (selectedRole?.value) { url += `?role=${selectedRole.value}`; }
    const response = await axios.get(url);
    users.value = response.data.list || []; 
  } catch (error) { console.error(error); } finally { loading.value = false; }
}

function add() { formModel.value = { ...defaultForm }; dialog.value = true; }
function edit(item) { formModel.value = { ...item, password: '' }; dialog.value = true; }

async function save() {
  try {
    if (isEditing.value) {
      await axios.put(`http://localhost:7000/api/alluser/${formModel.value.id}`, formModel.value)
    } else {
      await axios.post('http://localhost:7000/api/alluser/createallUser', formModel.value)
    }
    dialog.value = false; fetchData();
  } catch (error) { alert("บันทึกไม่สำเร็จ: " + error.message) }
}

async function remove(id) {
  if (!confirm('ยืนยันการลบ?')) return
  try { await axios.delete(`http://localhost:7000/api/alluser/${id}`); fetchData(); } 
  catch (error) { alert("ลบไม่สำเร็จ") }
}

async function openEvidenceDialog(user) {
  selectedEvidenceUser.value = user;
  evidenceDialog.value = true;
  evidenceList.value = [];
  loadingEvidence.value = true;
  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${user.id}`);
    evidenceList.value = res.data.data || [];
  } catch (error) { alert("ไม่สามารถดึงข้อมูลไฟล์ได้"); } finally { loadingEvidence.value = false; }
}

async function openAssignDialog() {
  assignDialog.value = true;
  try {
    const res = await axios.get("http://localhost:7000/api/alluser/allusers"); 
    const all = res.data.list || [];
    evaluatorList.value = all.filter(u => u.role === 'evaluator');
    evaluateeList.value = all.filter(u => u.role === 'evaluatee');
    selectedEvaluatorId.value = null;
    selectedEvaluateeIds.value = [];
  } catch (error) { console.error(error); }
}

async function saveAssignment() {
  if (!selectedEvaluatorId.value) { alert("กรุณาเลือกผู้ประเมิน"); return; }
  try {
    await axios.post("http://localhost:7000/api/assignment/assign", {
      evaluator_id: selectedEvaluatorId.value,
      evaluatee_ids: selectedEvaluateeIds.value
    });
    alert("บันทึกการจับคู่สำเร็จ!");
    assignDialog.value = false;
  } catch (error) { alert("เกิดข้อผิดพลาดในการบันทึก"); }
}

function getRoleColor(role) {
  if (role === 'admin') return '#FF5252'
  if (role === 'evaluator') return '#FB8C00'
  if (role === 'evaluatee') return '#4CAF50'
  return '#9E9E9E'
}

function confirmLogout() {
  if(confirm('ต้องการออกจากระบบใช่หรือไม่?')) {
    localStorage.removeItem('token');
    localStorage.removeItem('user_data');
    router.push('/login');
  }
}

onMounted(() => {
  const userDataStr = localStorage.getItem('user_data');
  if (!userDataStr) { router.push('/login'); return; }
  const user = JSON.parse(userDataStr);
  if (user.role !== 'admin') { router.push('/login'); return; }
  fetchData();
})

watch(selectedEvaluatorId, async (newId) => {
  if (!newId) { selectedEvaluateeIds.value = []; return; }
  try {
    const res = await axios.get(`http://localhost:7000/api/assignment/my-evaluatees/${newId}`);
    const existingList = res.data.list || [];
    selectedEvaluateeIds.value = existingList.map(user => user.id);
  } catch (error) { console.error("Error fetching assignments:", error); }
});
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.admin-wrapper {
  font-family: 'Kanit', sans-serif;
  min-height: 100vh;
  background-color: #FFF9FA; /* พื้นสีชมพูอ่อนมาก */
}

.color-title { color: #5C4348; }
.color-subtitle { color: #A0888E; }

.main-card-ui {
  background: white !important;
  border: 1px solid #FFE4E8 !important;
  overflow: hidden;
}

/* 🎨 Table Styling */
.modern-table :deep(th) {
  background-color: #FFF5F7 !important;
  color: #FF85A2 !important;
  font-weight: 600 !important;
  font-size: 0.8rem !important;
}

/* 🔘 Button Styling */
.btn-pink {
  background: linear-gradient(90deg, #FF85A2 0%, #FFAFBD 100%) !important;
  color: white !important;
}

.btn-purple {
  background: linear-gradient(90deg, #AB47BC 0%, #CE93D8 100%) !important;
  color: white !important;
}

.header-gradient {
  background: linear-gradient(90deg, #FF85A2 0%, #AB47BC 100%) !important;
}

.filter-box {
  max-width: 280px;
}

@media (max-width: 600px) {
  .filter-box { max-width: 100%; }
}
</style>