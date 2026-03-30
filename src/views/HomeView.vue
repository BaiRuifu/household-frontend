<template>
  <div class="page-container">
    <div class="header-bar">
      <div>
        <div class="header-title">房屋人口信息管理系统</div>
        <div class="subtle">前端支持房屋状态颜色区分、住户标签颜色区分、房屋内直接维护人员、导出入住人员表。</div>
      </div>
      <div>
        <el-space>
          <span class="subtle">当前用户：{{ username }}</span>
          <el-button @click="showExportDialog = true">导出入住人员表</el-button>
          <el-button type="danger" plain @click="handleLogout">退出</el-button>
        </el-space>
      </div>
    </div>

    <div class="metric-grid">
      <div class="metric-item metric-green">
        <div class="label">自住房</div>
        <div class="value">{{ stats.selfUse }}</div>
      </div>
      <div class="metric-item metric-orange">
        <div class="label">出租房</div>
        <div class="value">{{ stats.rent }}</div>
      </div>
      <div class="metric-item metric-gray">
        <div class="label">空户</div>
        <div class="value">{{ stats.empty }}</div>
      </div>
      <div class="metric-item metric-red">
        <div class="label">重点房屋</div>
        <div class="value">{{ stats.sensitive }}</div>
      </div>
    </div>

    <div class="card" style="padding: 16px;">
      <div class="toolbar" style="margin-bottom: 16px;">
        <el-input v-model="filters.keyword" clearable placeholder="搜索小区/楼栋/单元/门牌/地址" style="width: 320px;" />
        <el-select v-model="filters.houseUsageType" clearable placeholder="房屋性质" style="width: 140px;">
          <el-option label="自住" value="自住" />
          <el-option label="出租" value="出租" />
          <el-option label="空户" value="空户" />
        </el-select>
        <div class="grow"></div>
        <el-button type="primary" @click="openHouseDialog()">新增房屋</el-button>
      </div>

      <el-table :data="filteredHouseList" border stripe style="width: 100%" :row-class-name="getRowClassName">
        <el-table-column type="index" label="#" width="60" />
        <el-table-column prop="fullAddress" label="完整地址" min-width="240" />
        <el-table-column label="房屋性质" width="100">
          <template #default="scope">
            <HouseStatusTag :status="scope.row.houseUsageType" />
          </template>
        </el-table-column>
        <el-table-column label="房东" min-width="120">
          <template #default="scope">
            {{ getLandlordName(scope.row.landlordId) || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="currentResidentCount" label="当前住户数" width="110" />
        <el-table-column label="重点标识" width="100">
          <template #default="scope">
            <el-badge v-if="scope.row.hasSensitiveTag === 1" value="重点" type="danger" />
            <span v-else class="subtle">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="160" show-overflow-tooltip />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="scope">
            <el-space wrap>
              <el-button size="small" @click="openDetail(scope.row)">住户管理</el-button>
              <el-button size="small" type="primary" plain @click="openHouseDialog(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" plain @click="handleDeleteHouse(scope.row)">删除</el-button>
            </el-space>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <HouseFormDialog v-model="showHouseDialog" :row="currentHouse" :landlords="landlordList" @success="loadData" />
    <ExportDialog v-model="showExportDialog" :filters="exportFilters" />

    <el-drawer v-model="showDetail" size="70%" :title="detailTitle">
      <template v-if="selectedHouse">
        <el-descriptions :column="3" border style="margin-bottom: 16px;">
          <el-descriptions-item label="完整地址">{{ selectedHouse.fullAddress }}</el-descriptions-item>
          <el-descriptions-item label="房屋性质">
            <HouseStatusTag :status="selectedHouse.houseUsageType" />
          </el-descriptions-item>
          <el-descriptions-item label="房东">{{ getLandlordName(selectedHouse.landlordId) || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前住户数">{{ residents.length }}</el-descriptions-item>
          <el-descriptions-item label="重点房屋">
            <el-tag v-if="selectedHouse.hasSensitiveTag === 1" type="danger">是</el-tag>
            <el-tag v-else type="success">否</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="备注">{{ selectedHouse.remark || '-' }}</el-descriptions-item>
        </el-descriptions>

        <div class="toolbar" style="margin-bottom: 12px;">
          <div style="font-size: 16px; font-weight: 600;">当前住户</div>
          <div class="grow"></div>
          <el-button type="primary" :disabled="selectedHouse.houseUsageType === '空户'" @click="openResidentDialog()">新增住户</el-button>
        </div>
        <div v-if="selectedHouse.houseUsageType === '空户'" class="subtle" style="margin-bottom: 12px;">
          当前房屋为“空户”，如需添加住户，请先修改房屋性质。
        </div>

        <el-table :data="residents" border stripe>
          <el-table-column type="index" width="60" label="#" />
          <el-table-column prop="name" label="姓名" width="100" />
          <el-table-column label="性别" width="80">
            <template #default="scope">{{ scope.row.gender === 1 ? '男' : scope.row.gender === 2 ? '女' : '-' }}</template>
          </el-table-column>
          <el-table-column prop="phoneMask" label="电话" width="130" />
          <el-table-column prop="idCardMask" label="身份证号" min-width="180" />
          <el-table-column prop="relationType" label="关系类型" width="100" />
          <el-table-column label="是否常住" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.isPermanentResident === 1 ? 'success' : 'info'">{{ scope.row.isPermanentResident === 1 ? '常住' : '流动' }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="moveInDate" label="入住日期" width="120" />
          <el-table-column label="标签" min-width="240">
            <template #default="scope">
              <el-space wrap>
                <HouseTag v-for="tag in splitTags(scope.row.tags)" :key="tag" :text="tag" />
                <span v-if="splitTags(scope.row.tags).length === 0" class="subtle">-</span>
              </el-space>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="180" fixed="right">
            <template #default="scope">
              <el-space>
                <el-button size="small" type="primary" plain @click="openResidentDialog(scope.row)">编辑</el-button>
                <el-button size="small" type="danger" plain @click="handleDeleteResident(scope.row)">删除</el-button>
              </el-space>
            </template>
          </el-table-column>
        </el-table>
      </template>
    </el-drawer>

    <ResidentFormDialog
      v-model="showResidentDialog"
      :house-id="selectedHouse?.id || null"
      :row="currentResident"
      :tags="tagList"
      @success="loadResidents(selectedHouse.id)"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import {
  deleteHouseApi,
  deleteHouseResidentApi,
  getCurrentResidentsApi,
  getHouseListApi
} from '../api/house'
import { getLandlordListApi } from '../api/landlord'
import { getTagListApi } from '../api/tag'
import HouseStatusTag from '../components/HouseStatusTag.vue'
import HouseTag from '../components/HouseTag.vue'
import HouseFormDialog from '../components/HouseFormDialog.vue'
import ResidentFormDialog from '../components/ResidentFormDialog.vue'
import ExportDialog from '../components/ExportDialog.vue'

const router = useRouter()
const username = localStorage.getItem('username') || 'admin'

const houseList = ref([])
const landlordList = ref([])
const tagList = ref([])
const residents = ref([])

const filters = reactive({
  keyword: '',
  houseUsageType: ''
})

const stats = computed(() => ({
  selfUse: houseList.value.filter((item) => item.houseUsageType === '自住').length,
  rent: houseList.value.filter((item) => item.houseUsageType === '出租').length,
  empty: houseList.value.filter((item) => item.houseUsageType === '空户').length,
  sensitive: houseList.value.filter((item) => item.hasSensitiveTag === 1).length
}))

const filteredHouseList = computed(() => {
  const keyword = filters.keyword.trim().toLowerCase()
  return houseList.value.filter((item) => {
    const matchKeyword = !keyword || [
      item.residentialArea,
      item.buildingNo,
      item.unitNo,
      item.roomNo,
      item.fullAddress,
      item.remark
    ].some((v) => String(v || '').toLowerCase().includes(keyword))
    const matchType = !filters.houseUsageType || item.houseUsageType === filters.houseUsageType
    return matchKeyword && matchType
  })
})

const exportFilters = computed(() => ({
  keyword: filters.keyword,
  houseUsageType: filters.houseUsageType
}))

const showHouseDialog = ref(false)
const currentHouse = ref(null)
const showDetail = ref(false)
const selectedHouse = ref(null)
const detailTitle = computed(() => selectedHouse.value ? `住户管理 - ${selectedHouse.value.fullAddress}` : '住户管理')
const showResidentDialog = ref(false)
const currentResident = ref(null)
const showExportDialog = ref(false)

onMounted(() => {
  loadData()
})

async function loadData() {
  const [houseRes, landlordRes, tagRes] = await Promise.all([
    getHouseListApi(),
    getLandlordListApi().catch(() => ({ data: [] })),
    getTagListApi().catch(() => ({ data: [] }))
  ])
  houseList.value = houseRes.data || []
  landlordList.value = landlordRes.data || []
  tagList.value = tagRes.data || []
  if (selectedHouse.value) {
    const latest = houseList.value.find((item) => item.id === selectedHouse.value.id)
    if (latest) {
      selectedHouse.value = latest
      loadResidents(latest.id)
    }
  }
}

async function loadResidents(houseId) {
  const res = await getCurrentResidentsApi(houseId)
  residents.value = res.data || []
}

function openHouseDialog(row = null) {
  currentHouse.value = row ? { ...row } : null
  showHouseDialog.value = true
}

function openResidentDialog(row = null) {
  currentResident.value = row ? { ...row } : null
  showResidentDialog.value = true
}

async function openDetail(row) {
  selectedHouse.value = { ...row }
  showDetail.value = true
  await loadResidents(row.id)
}

async function handleDeleteHouse(row) {
  await ElMessageBox.confirm(`确认删除房屋“${row.fullAddress}”吗？`, '提示', { type: 'warning' })
  await deleteHouseApi(row.id)
  ElMessage.success('房屋删除成功')
  await loadData()
}

async function handleDeleteResident(row) {
  await ElMessageBox.confirm(`确认移除住户“${row.name}”吗？系统将默认登记为迁出。`, '提示', { type: 'warning' })
  await deleteHouseResidentApi(selectedHouse.value.id, row.personId || row.id)
  ElMessage.success('住户移除成功')
  await loadResidents(selectedHouse.value.id)
  await loadData()
}

function splitTags(tags) {
  return tags ? String(tags).split(',').filter(Boolean) : []
}

function getLandlordName(id) {
  if (!id) return ''
  const item = landlordList.value.find((v) => v.id === id)
  return item?.landlordNameMask || item?.landlordName || ''
}

function getRowClassName({ row }) {
  if (row.hasSensitiveTag === 1) return 'house-sensitive-row'
  if (row.houseUsageType === '空户') return 'house-empty-row'
  if (row.houseUsageType === '出租') return 'house-rent-row'
  return ''
}

function handleLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('username')
  router.push('/login')
}
</script>
