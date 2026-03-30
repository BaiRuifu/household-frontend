<template>
  <el-tag :type="tagType" :effect="sensitive ? 'dark' : 'light'" round>
    {{ text }}
  </el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  text: { type: String, required: true }
})

const map = {
  '党员': { type: 'primary', sensitive: false },
  '重点人员': { type: 'danger', sensitive: true },
  '残疾人': { type: 'info', sensitive: false },
  '低保户': { type: 'success', sensitive: false },
  '精神障碍人员': { type: 'danger', sensitive: true },
  '刑满释放人员': { type: 'warning', sensitive: true },
  '吸毒人员': { type: 'danger', sensitive: true }
}

const config = computed(() => map[props.text] || { type: '', sensitive: false })
const tagType = computed(() => config.value.type)
const sensitive = computed(() => config.value.sensitive)
</script>
