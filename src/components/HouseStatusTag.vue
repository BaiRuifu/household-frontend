<template>
  <el-tag :type="config.type" class="status-chip" round>{{ status }}</el-tag>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, required: true }
})

const configMap = {
  '自住': { type: 'success' },
  '出租': { type: 'warning' },
  '空户': { type: 'info' }
}

const config = computed(() => configMap[props.status] || { type: '' })
</script>
