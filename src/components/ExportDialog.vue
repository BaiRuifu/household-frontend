<template>
  <el-dialog v-model="visibleRef" title="导出入住人员表" width="580px">
    <el-form :model="form" label-width="120px">
      <el-form-item label="导出范围">
        <el-radio-group v-model="form.scope">
          <el-radio label="currentFilter">当前筛选结果</el-radio>
          <el-radio label="all">全部房屋</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="入住状态">
        <el-radio-group v-model="form.residentType">
          <el-radio label="current">当前入住</el-radio>
          <el-radio label="history">历史入住</el-radio>
          <el-radio label="all">全部</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="敏感信息">
        <el-radio-group v-model="form.maskSensitive">
          <el-radio :label="true">脱敏导出</el-radio>
          <el-radio :label="false">完整导出</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item>
        <div class="subtle">默认使用 Excel 导出。完整导出请谨慎使用。</div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visibleRef = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleExport">开始导出</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { exportResidentsApi } from '../api/house'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: Boolean,
  filters: { type: Object, default: () => ({}) }
})
const emit = defineEmits(['update:modelValue'])

const visibleRef = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const loading = ref(false)
const form = reactive({
  scope: 'currentFilter',
  residentType: 'current',
  maskSensitive: true
})

async function handleExport() {
  loading.value = true
  try {
    const payload = {
      ...(form.scope === 'currentFilter' ? props.filters : {}),
      residentType: form.residentType,
      maskSensitive: form.maskSensitive,
      format: 'xlsx'
    }
    const response = await exportResidentsApi(payload)
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `房屋入住人员表_${Date.now()}.xlsx`
    a.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
    visibleRef.value = false
  } finally {
    loading.value = false
  }
}
</script>
