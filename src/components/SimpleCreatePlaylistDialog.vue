<template>
  <div v-if="visible" class="dialog-overlay" @click="handleOverlayClick">
    <div class="dialog-content" @click.stop>
      <div class="dialog-header">
        <h3>创建播放列表</h3>
        <button class="close-btn" @click="handleCancel">×</button>
      </div>
      <div class="dialog-body">
        <input
          v-model="playlistName"
          type="text"
          placeholder="请输入播放列表名称"
          class="playlist-name-input"
          maxlength="50"
          @keyup.enter="handleConfirm"
          ref="inputRef"
        />
        <div class="error-message" v-if="errorMessage">
          {{ errorMessage }}
        </div>
        <div class="char-count">{{ playlistName.length }}/50</div>
      </div>
      <div class="dialog-footer">
        <button class="cancel-btn" @click="handleCancel">取消</button>
        <button class="confirm-btn" @click="handleConfirm" :disabled="isLoading">
          {{ isLoading ? '创建中...' : '创建' }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, defineEmits, nextTick, onMounted } from 'vue'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'success'])

const playlistName = ref('')
const errorMessage = ref('')
const isLoading = ref(false)
const inputRef = ref(null)

// 当对话框显示时，自动聚焦输入框
onMounted(() => {
  if (props.visible) {
    focusInput()
  }
})

// 监听visible变化，自动聚焦输入框
const watchEffect = (callback) => {
  let oldValue = props.visible
  
  // 模拟watch效果
  const checkChange = () => {
    const newValue = props.visible
    if (oldValue !== newValue) {
      oldValue = newValue
      callback(newValue, oldValue)
    }
    requestAnimationFrame(checkChange)
  }
  
  checkChange()
}

// 当对话框显示时，自动聚焦输入框
watchEffect((newValue) => {
  if (newValue) {
    focusInput()
    // 重置表单
    playlistName.value = ''
    errorMessage.value = ''
  }
})

const focusInput = () => {
  nextTick(() => {
    if (inputRef.value) {
      inputRef.value.focus()
    }
  })
}

const handleOverlayClick = () => {
  handleCancel()
}

const handleCancel = () => {
  emit('update:visible', false)
}

const validateForm = () => {
  errorMessage.value = ''
  
  if (!playlistName.value.trim()) {
    errorMessage.value = '请输入播放列表名称'
    return false
  }
  
  if (playlistName.value.length > 50) {
    errorMessage.value = '播放列表名称不能超过50个字符'
    return false
  }
  
  return true
}

const handleConfirm = () => {
  if (!validateForm()) {
    return
  }
  
  emit('success', playlistName.value.trim())
  handleCancel()
}
</script>

<style scoped>
.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10000;
}

.dialog-content {
  background-color: #fff;
  border-radius: 8px;
  width: 400px;
  max-width: 90vw;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f0f0f0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-header h3 {
  margin: 0;
  font-size: 18px;
  font-weight: 500;
  color: #333;
}

.close-btn {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: #f5f5f5;
  color: #333;
}

.dialog-body {
  padding: 24px;
  position: relative;
}

.playlist-name-input {
  width: 100%;
  padding: 10px 12px;
  font-size: 14px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  outline: none;
  transition: border-color 0.3s;
  box-sizing: border-box;
}

.playlist-name-input:focus {
  border-color: #409eff;
}

.error-message {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 8px;
}

.char-count {
  position: absolute;
  right: 28px;
  bottom: 40px;
  font-size: 12px;
  color: #909399;
}

.dialog-footer {
  padding: 16px 24px;
  border-top: 1px solid #f0f0f0;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.cancel-btn,
.confirm-btn {
  padding: 8px 16px;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid #dcdfe6;
}

.cancel-btn {
  background-color: #fff;
  color: #606266;
}

.cancel-btn:hover {
  background-color: #f5f7fa;
  border-color: #c6e2ff;
  color: #409eff;
}

.confirm-btn {
  background-color: #409eff;
  color: #fff;
  border-color: #409eff;
}

.confirm-btn:hover:not(:disabled) {
  background-color: #66b1ff;
  border-color: #66b1ff;
}

.confirm-btn:disabled {
  background-color: #a0cfff;
  border-color: #a0cfff;
  cursor: not-allowed;
}
</style>