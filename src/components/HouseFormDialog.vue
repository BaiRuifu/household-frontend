<template>
  <el-dialog v-model="visibleRef" :title="form.id ? '编辑房屋' : '新增房屋'" width="640px" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="小区" prop="residentialArea">
            <el-input v-model="form.residentialArea" placeholder="请输入小区" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="楼栋" prop="buildingNo">
            <el-input v-model="form.buildingNo" placeholder="例如 3栋" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="单元" prop="unitNo">
            <el-input v-model="form.unitNo" placeholder="例如 2单元" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="门牌" prop="roomNo">
            <el-input v-model="form.roomNo" placeholder="例如 501" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="房屋性质" prop="houseUsageType">
            <el-select v-model="form.houseUsageType" placeholder="请选择" style="width: 100%">
              <el-option label="自住" value="自住" />
              <el-option label="出租" value="出租" />
              <el-option label="空户" value="空户" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="form.houseUsageType === '出租'">
          <el-form-item label="房东" prop="landlordId">
            <el-select v-model="form.landlordId" filterable clearable placeholder="请选择房东" style="width: 100%">
              <el-option v-for="item in landlords" :key="item.id" :label="item.landlordNameMask || item.landlordName" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注">
            <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="可选" />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button @click="visibleRef = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { createHouseApi, updateHouseApi } from '../api/house'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: Boolean,
  row: { type: Object, default: () => null },
  landlords: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'success'])

const visibleRef = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})

const formRef = ref()
const loading = ref(false)
const defaultForm = () => ({
  id: null,
  residentialArea: '',
  buildingNo: '',
  unitNo: '',
  roomNo: '',
  houseUsageType: '自住',
  landlordId: null,
  remark: ''
})
const form = reactive(defaultForm())

const rules = {
  residentialArea: [{ required: true, message: '请输入小区', trigger: 'blur' }],
  buildingNo: [{ required: true, message: '请输入楼栋', trigger: 'blur' }],
  unitNo: [{ required: true, message: '请输入单元', trigger: 'blur' }],
  roomNo: [{ required: true, message: '请输入门牌', trigger: 'blur' }],
  houseUsageType: [{ required: true, message: '请选择房屋性质', trigger: 'change' }],
  landlordId: [{ required: true, message: '出租房必须选择房东', trigger: 'change' }]
}

watch(
  () => props.row,
  (val) => {
    Object.assign(form, defaultForm(), val || {})
  },
  { immediate: true }
)

watch(
  () => form.houseUsageType,
  (val) => {
    if (val !== '出租') {
      form.landlordId = null
    }
  }
)

function handleClose() {
  formRef.value?.clearValidate()
}

async function handleSubmit() {
  await formRef.value.validate()
  loading.value = true
  try {
    const payload = {
      residentialArea: form.residentialArea,
      buildingNo: form.buildingNo,
      unitNo: form.unitNo,
      roomNo: form.roomNo,
      houseUsageType: form.houseUsageType,
      landlordId: form.houseUsageType === '出租' ? form.landlordId : null,
      remark: form.remark
    }
    if (form.id) {
      await updateHouseApi(form.id, payload)
      ElMessage.success('房屋修改成功')
    } else {
      await createHouseApi(payload)
      ElMessage.success('房屋新增成功')
    }
    emit('success')
    visibleRef.value = false
  } finally {
    loading.value = false
  }
}
</script>
