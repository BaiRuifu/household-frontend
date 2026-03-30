<template>
  <el-dialog v-model="visibleRef" :title="form.personId ? '编辑住户' : '新增住户'" width="760px" @close="handleClose">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-row :gutter="16">
        <el-col :span="12">
          <el-form-item label="姓名" prop="name"><el-input v-model="form.name" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="性别" prop="gender">
            <el-select v-model="form.gender" style="width:100%">
              <el-option label="男" :value="1" />
              <el-option label="女" :value="2" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="身份证号"><el-input v-model="form.idCard" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号"><el-input v-model="form.phone" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="出生日期"><el-date-picker v-model="form.birthDate" type="date" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否常住" prop="isPermanentResident">
            <el-select v-model="form.isPermanentResident" style="width:100%">
              <el-option label="是" :value="1" />
              <el-option label="否" :value="0" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="关系类型"><el-input v-model="form.relationType" placeholder="户主/配偶/子女/租客/其他" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入住日期"><el-date-picker v-model="form.moveInDate" type="date" value-format="YYYY-MM-DD" style="width:100%" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="政治面貌"><el-input v-model="form.politicalStatus" /></el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="户籍类型"><el-input v-model="form.householdRegisterType" /></el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="标签">
            <el-select v-model="form.tagIds" multiple collapse-tags collapse-tags-tooltip style="width:100%">
              <el-option v-for="item in tags" :key="item.id" :label="item.tagName" :value="item.id" />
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
import { createHouseResidentApi, updateHouseResidentApi } from '../api/house'
import { ElMessage } from 'element-plus'

const props = defineProps({
  modelValue: Boolean,
  houseId: { type: Number, default: null },
  row: { type: Object, default: () => null },
  tags: { type: Array, default: () => [] }
})
const emit = defineEmits(['update:modelValue', 'success'])

const visibleRef = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
})
const formRef = ref()
const loading = ref(false)
const defaultForm = () => ({
  personId: null,
  name: '',
  gender: 1,
  idCard: '',
  phone: '',
  birthDate: '',
  isPermanentResident: 1,
  relationType: '户主',
  moveInDate: '',
  politicalStatus: '',
  householdRegisterType: '',
  tagIds: [],
  remark: ''
})
const form = reactive(defaultForm())

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  gender: [{ required: true, message: '请选择性别', trigger: 'change' }],
  isPermanentResident: [{ required: true, message: '请选择是否常住', trigger: 'change' }]
}

watch(
  () => props.row,
  (val) => {
    Object.assign(form, defaultForm())
    if (val) {
      Object.assign(form, {
        personId: val.personId || val.id,
        name: val.name || val.personName || '',
        gender: val.gender,
        idCard: '',
        phone: '',
        birthDate: val.birthDate,
        isPermanentResident: val.isPermanentResident,
        relationType: val.relationType,
        moveInDate: val.moveInDate,
        politicalStatus: val.politicalStatus,
        householdRegisterType: val.householdRegisterType,
        tagIds: val.tagIds || [],
        remark: ''
      })
    }
  },
  { immediate: true }
)

function handleClose() {
  formRef.value?.clearValidate()
}

async function handleSubmit() {
  await formRef.value.validate()
  loading.value = true
  try {
    const payload = {
      name: form.name,
      gender: form.gender,
      idCard: form.idCard,
      phone: form.phone,
      birthDate: form.birthDate,
      isPermanentResident: form.isPermanentResident,
      relationType: form.relationType,
      moveInDate: form.moveInDate,
      politicalStatus: form.politicalStatus,
      householdRegisterType: form.householdRegisterType,
      tagIds: form.tagIds,
      remark: form.remark
    }
    if (form.personId) {
      await updateHouseResidentApi(props.houseId, form.personId, payload)
      ElMessage.success('住户修改成功')
    } else {
      await createHouseResidentApi(props.houseId, payload)
      ElMessage.success('住户新增成功')
    }
    emit('success')
    visibleRef.value = false
  } finally {
    loading.value = false
  }
}
</script>
