<template>
  <div class="evaluator-wrapper">
    <v-container class="py-6 px-4 px-sm-8">
      
      <v-card border="0" class="header-banner pa-6 mb-6 elevation-2" rounded="xl">
        <div class="d-flex align-center justify-space-between flex-wrap ga-4">
          <div>
            <div class="d-flex align-center mb-1">
              <div class="icon-box mr-3">
                <v-icon color="white" size="28" icon="mdi-account-star"></v-icon>
              </div>
              <h1 class="text-h4 font-weight-black color-title">
                {{ mobile ? 'การประเมิน' : 'ระบบประเมินผล' }}
              </h1>
            </div>
            <p class="text-body-2 color-subtitle ml-1" v-if="!mobile">
              ตรวจสอบหลักฐานและบันทึกคะแนนรายบุคคล
            </p>
          </div>

          <v-btn 
            class="logout-btn" 
            variant="flat" 
            rounded="lg"
            @click="confirmLogout"
          >
            <v-icon start icon="mdi-logout-variant"></v-icon>
            <span v-if="!mobile">ออกจากระบบ</span>
          </v-btn>
        </div>
      </v-card>

      <v-card border="0" class="table-card elevation-3" rounded="xl">
        <v-toolbar flat color="white" class="px-4 border-bottom">
          <v-toolbar-title class="text-subtitle-1 font-weight-bold grey-darken-3">
            <v-icon start icon="mdi-account-details-outline" color="primary"></v-icon>
            รายชื่อผู้รับการประเมิน
          </v-toolbar-title>
        </v-toolbar>

        <v-data-table 
          :headers="responsiveHeaders" 
          :items="users" 
          :loading="loading"
          hover
          class="modern-table"
        >
          <template v-slot:item.role="{ value }">
            <v-chip color="green-lighten-1" size="x-small" variant="flat" class="font-weight-bold px-3">
              {{ value }}
            </v-chip>
          </template>

          <template v-slot:item.actions="{ item }">
            <v-btn 
              class="eval-btn text-none" 
              rounded="lg"
              elevation="0"
              size="small"
              @click="openEvidenceDialog(item)"
            >
              <v-icon start icon="mdi-file-document-edit-outline"></v-icon>
              <span>ประเมิน</span>
            </v-btn>
          </template>
        </v-data-table>
      </v-card>
    </v-container>

    <v-dialog 
      v-model="dialog" 
      :max-width="mobile ? '100%' : '800'" 
      :fullscreen="mobile"
      persistent
      transition="dialog-bottom-transition"
    >
      <v-card rounded="xl">
        <v-toolbar class="toolbar-gradient" dark>
          <v-toolbar-title class="text-white font-weight-bold">
            <v-icon start icon="mdi-clipboard-account"></v-icon>
            {{ mobile ? 'ประเมินงาน' : 'แบบประเมิน: ' + selectedUser?.name_th }}
          </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon="mdi-close" color="white" variant="text" @click="dialog = false"></v-btn>
        </v-toolbar>

        <v-card-text class="bg-grey-lighten-5 pa-4 pa-sm-8">
          
          <div class="section-title mb-4">
            <v-icon icon="mdi-attachment" class="mr-2" color="primary"></v-icon>
            <span>หลักฐานที่แนบมา</span>
          </div>
          
          <div v-if="loadingEvidence" class="d-flex justify-center py-8">
            <v-progress-circular indeterminate color="primary"></v-progress-circular>
          </div>

          <div v-else-if="evidenceList.length === 0" class="empty-state py-8 rounded-xl border-dashed">
            <v-icon size="48" color="grey-lighten-2" icon="mdi-folder-open-outline"></v-icon>
            <p class="text-caption text-grey mt-2">ยังไม่มีการแนบไฟล์หลักฐานในขณะนี้</p>
          </div>

          <v-row v-else dense class="mb-6">
            <v-col v-for="file in evidenceList" :key="file.id" cols="12" sm="6" md="4">
              <v-card border flat rounded="lg" class="file-card h-100">
                <v-img :src="file.url" height="120" cover class="bg-grey-lighten-3">
                  <template v-slot:placeholder>
                    <div class="d-flex align-center justify-center fill-height">
                       <v-icon icon="mdi-file-document-outline" color="grey-lighten-1" size="40"></v-icon>
                    </div>
                  </template>
                </v-img>
                <v-card-actions class="pa-2 bg-white">
                  <div class="text-caption text-truncate font-weight-medium flex-grow-1 ml-1">{{ file.file_name }}</div>
                  <v-btn icon="mdi-eye-outline" variant="text" size="small" color="primary" :href="file.url" target="_blank"></v-btn>
                </v-card-actions>
              </v-card>
            </v-col>
          </v-row>

          <v-divider class="my-6"></v-divider>

          <v-card variant="flat" class="pa-6 rounded-xl border bg-white shadow-sm">
            <h4 class="text-subtitle-1 mb-5 font-weight-bold color-title d-flex align-center">
              <v-icon start icon="mdi-star-face" color="amber-darken-2"></v-icon>
              บันทึกคะแนน
            </h4>
            <v-form @submit.prevent="submitScore">
              <v-row>
                <v-col cols="12" sm="4">
                  <v-text-field 
                    v-model="scoreData.score" 
                    label="คะแนน (0-100)" 
                    type="number" 
                    variant="outlined"
                    rounded="lg"
                    color="primary"
                    bg-color="grey-lighten-5"
                    prepend-inner-icon="mdi-counter"
                  ></v-text-field>
                </v-col>
                <v-col cols="12" sm="8">
                  <v-textarea 
                    v-model="scoreData.notes" 
                    label="ความคิดเห็น / ข้อเสนอแนะ" 
                    variant="outlined"
                    rounded="lg"
                    rows="3"
                    color="primary"
                    bg-color="grey-lighten-5"
                    prepend-inner-icon="mdi-message-draw"
                  ></v-textarea>
                </v-col>
              </v-row>
            </v-form>
          </v-card>
        </v-card-text>

        <v-card-actions class="pa-6 bg-white border-t">
          <v-spacer v-if="!mobile"></v-spacer>
          <v-btn 
            class="save-btn px-10" 
            :block="mobile"
            height="50"
            variant="flat" 
            rounded="xl"
            :loading="submitting"
            @click="submitScore"
          >
            <v-icon start icon="mdi-check-circle"></v-icon>
            บันทึกผลการประเมิน
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

  </div>
</template>

<script setup>
/** * ⚠️ LOGIC SECTION: ห้ามแตะต้องเด็ดขาดตามคำสั่ง 
 * (กดย้าย Logic เดิมของคุณมาวางเป๊ะๆ ครับ)
 */
import { onMounted, ref, computed } from 'vue'
import axios from 'axios'
import { useRouter } from 'vue-router';
import { useDisplay } from 'vuetify'

const { mobile } = useDisplay()
const router = useRouter();
const users = ref([])
const loading = ref(false)

const dialog = ref(false)
const selectedUser = ref(null)
const evidenceList = ref([])
const loadingEvidence = ref(false)

const scoreData = ref({ score: '', notes: '' })
const submitting = ref(false)

const responsiveHeaders = computed(() => {
  const base = [
    { title: 'ชื่อ-นามสกุล', key: 'name_th', align: 'start', class: 'font-weight-bold' },
    { title: 'แผนก', key: 'department_id', align: 'center' },
  ]
  if (!mobile.value) {
    base.unshift({ title: 'ID', key: 'id', align: 'start', width: '80px' })
    base.splice(3, 0, { title: 'กลุ่ม', key: 'org_group_id', align: 'center' })
  }
  base.push({ title: 'จัดการ', key: 'actions', align: 'end', sortable: false })
  return base
})

async function openEvidenceDialog(user) {
  selectedUser.value = user;
  dialog.value = true;
  evidenceList.value = [];
  scoreData.value = { score: '', notes: '' }; 
  loadingEvidence.value = true;
  try {
    const res = await axios.get(`http://localhost:7000/api/upload/evidence/${user.id}`);
    evidenceList.value = res.data.data || [];
  } catch (error) {
    alert("ไม่สามารถดึงข้อมูลไฟล์ได้");
  } finally {
    loadingEvidence.value = false;
  }
}

async function submitScore() {
    if(!scoreData.value.score) {
        alert("กรุณากรอกคะแนน");
        return;
    }
    submitting.value = true;
    try {
        const userDataStr = localStorage.getItem('user_data');
        const evaluator = JSON.parse(userDataStr);
        const payload = {
            evaluatee_id: selectedUser.value.id,
            evaluator_id: evaluator.id,
            indicator_id: 1, 
            score: scoreData.value.score,
            notes: scoreData.value.notes
        };
        await axios.post('http://localhost:7000/api/evaluation/save-score', payload);
        alert("✅ บันทึกผลการประเมินเรียบร้อยแล้ว");
        dialog.value = false;
    } catch (error) {
        alert("❌ บันทึกไม่สำเร็จ: " + (error.response?.data?.message || error.message));
    } finally {
        submitting.value = false;
    }
}

async function fetchData() {
  loading.value = true;
  try {
    const userDataStr = localStorage.getItem('user_data');
    const myself = JSON.parse(userDataStr);
    const response = await axios.get(`http://localhost:7000/api/assignment/my-evaluatees/${myself.id}`);
    users.value = response.data.list || [];
  } catch (error) {
    console.error(error);
  } finally {
    loading.value = false;
  }
}

function confirmLogout() {
  if(confirm('ต้องการออกจากระบบ?')) {
    localStorage.clear();
    router.push('/login');
  }
}

onMounted(() => {
  const userDataStr = localStorage.getItem('user_data');
  if (!userDataStr) { router.push('/login'); return; }
  const user = JSON.parse(userDataStr);
  if (user.role !== 'evaluator' && user.role !== 'admin') {
    router.push('/login'); return;
  }
  fetchData();
})
</script>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Kanit:wght@300;400;600&display=swap');

.evaluator-wrapper {
  font-family: 'Kanit', sans-serif;
  min-height: 100vh;
  background-color: #FFF9FA;
}

.header-banner {
  background: linear-gradient(135deg, #FF85A2 0%, #AB47BC 100%);
}

.icon-box {
  background: rgba(255, 255, 255, 0.2);
  padding: 8px;
  border-radius: 12px;
}

.color-title { color: #ffffff; }
.color-subtitle { color: rgba(255, 255, 255, 0.8); }

.logout-btn {
  background-color: rgba(255, 255, 255, 0.15) !important;
  color: white !important;
  border: 1px solid rgba(255, 255, 255, 0.3);
}

.table-card {
  background: white !important;
}

.modern-table :deep(th) {
  background-color: #FFF5F7 !important;
  color: #FF85A2 !important;
  font-size: 0.85rem !important;
}

.eval-btn {
  background: linear-gradient(90deg, #4CAF50 0%, #81C784 100%) !important;
  color: white !important;
}

.toolbar-gradient {
  background: linear-gradient(90deg, #FF85A2 0%, #AB47BC 100%) !important;
}

.section-title {
  font-size: 1rem;
  font-weight: 600;
  color: #5C4348;
}

.empty-state {
  text-align: center;
  background: white;
  border: 2px dashed #FFD1DC;
}

.file-card {
  transition: transform 0.2s;
}
.file-card:hover { transform: translateY(-4px); }

.save-btn {
  background: linear-gradient(90deg, #FF85A2 0%, #AB47BC 100%) !important;
  color: white !important;
  font-weight: 600;
}
</style>