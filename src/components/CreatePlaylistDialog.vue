<template>
  <el-dialog
    v-model="visible"
    title="创建播放列表"
    width="400px"
    @close="handleClose"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="80px">
      <el-form-item label="播放列表名称" prop="name">
        <el-input
          v-model="formData.name"
          placeholder="请输入播放列表名称"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <span class="dialog-footer">
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          创建
        </el-button>
      </span>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, defineProps, defineEmits } from 'vue'
import { ElMessage } from 'element-plus'
import { createPlaylist } from '@/API'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'success'])

const formRef = ref()
const loading = ref(false)
const formData = ref({
  name: ''
})

const rules = ref({
  name: [
    { required: true, message: '请输入播放列表名称', trigger: 'blur' },
    { min: 1, max: 50, message: '播放列表名称长度在 1 到 50 个字符', trigger: 'blur' }
  ]
})

const handleClose = () => {
  resetForm()
  emit('update:visible', false)
}

const handleCancel = () => {
  handleClose()
}

const resetForm = () => {
  formRef.value?.resetFields()
  formData.value = {
    name: ''
  }
}

const handleConfirm = async () => {
  // 验证表单
  try {
    await formRef.value.validate()
    
    loading.value = true
    
    // 调用创建歌单API
    const response = await createPlaylist({
      name: formData.value.name
    })
    
    ElMessage.success('创建播放列表成功')
    emit('success', response)
    handleClose()
  } catch (error) {
    // 如果是表单验证失败，不做处理，element-plus会自动显示错误信息
    if (error.name !== 'Error') {
      return
    }
    
    // 如果是API调用失败
    ElMessage.error('创建播放列表失败：' + (error.response?.data?.error || '未知错误'))
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>