<template>
  <div class="user-management-container">
    <div class="header">
      <h1>用户管理</h1>
    </div>

    <!-- 搜索和操作区 -->
    <div class="search-action-area">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入用户名或邮箱搜索"
        prefix-icon="el-icon-search"
        style="width: 300px; margin-right: 10px"
      />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
    </div>

    <!-- 用户列表 -->
    <div class="user-table-container">
      <el-table
        v-loading="loading"
        :data="usersData"
        style="width: 100%"
        border
      >
        <el-table-column prop="id" label="用户ID" width="80" align="center" />
        <el-table-column prop="username" label="用户名" min-width="150" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="created_at" label="创建时间" width="180" align="center">
          <template #default="scope">
            {{ formatDate(scope.row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column
          label="操作"
          width="150"
          align="center"
          fixed="right"
        >
          <template #default="scope">
            <el-button
              v-if="scope.row.id !== 1"
              type="primary"
              size="small"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="scope.row.id !== 1"
              type="danger"
              size="small"
              @click="handleDelete(scope.row.id)"
            >
              删除
            </el-button>
            <span v-else class="admin-tag">管理员</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 编辑用户对话框 -->
    <el-dialog
      v-model="dialogVisible"
      title="编辑用户"
      width="500px"
    >
      <el-form
        ref="userFormRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="用户名" prop="username">
          <el-input v-model="formData.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="formData.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="formData.password"
            type="password"
            placeholder="留空则不修改密码"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确定</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="确认删除"
      width="400px"
      :before-close="handleDeleteCancel"
    >
      <div class="delete-dialog-content">
        <p>确定要删除该用户吗？</p>
        <p style="color: #f56c6c; margin-top: 10px">
          注意：删除用户将同时删除该用户创建的所有播放列表！
        </p>
      </div>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">取消</el-button>
          <el-button type="danger" @click="confirmDelete">确定删除</el-button>
        </span>
      </template>
    </el-dialog>

    <!-- 空状态 -->
    <el-empty
      v-if="!loading && usersData.length === 0"
      description="暂无用户数据"
      style="margin: 100px 0"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getUsers, updateUser, deleteUser } from '@/API/index.js'

export default {
  name: 'UserManagementView',
  setup() {
    // 数据
    const usersData = ref([])
    const total = ref(0)
    const currentPage = ref(1)
    const pageSize = ref(10)
    const loading = ref(false)
    const searchKeyword = ref('')
    
    // 对话框相关
    const dialogVisible = ref(false)
    const deleteDialogVisible = ref(false)
    const currentUserId = ref(null)
    const userFormRef = ref(null)
    
    // 表单数据
    const formData = reactive({
      username: '',
      email: '',
      password: ''
    })
    
    // 表单验证规则
    const formRules = reactive({
      username: [
        { required: true, message: '请输入用户名', trigger: 'blur' },
        { min: 3, max: 20, message: '用户名长度在 3 到 20 个字符', trigger: 'blur' }
      ],
      email: [
        { required: true, message: '请输入邮箱', trigger: 'blur' },
        { type: 'email', message: '请输入正确的邮箱格式', trigger: 'blur' }
      ]
    })
    
    // 获取用户列表
    const fetchUsers = async () => {
      loading.value = true
      try {
        const params = {
          page: currentPage.value,
          per_page: pageSize.value,
          search: searchKeyword.value
        }
        
        const res = await getUsers(params)
        // 按用户ID从小到大排序
        usersData.value = (res.users || []).sort((a, b) => a.id - b.id)
        total.value = res.total || 0
      } catch (error) {
        console.error('获取用户列表失败:', error)
        ElMessage.error('获取用户列表失败，请重试')
        usersData.value = []
        total.value = 0
      } finally {
        loading.value = false
      }
    }
    
    // 格式化日期
    const formatDate = (dateString) => {
      if (!dateString) return ''
      const date = new Date(dateString)
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
      })
    }
    
    // 搜索处理
    const handleSearch = () => {
      currentPage.value = 1
      fetchUsers()
    }
    
    // 分页大小变化
    const handleSizeChange = (size) => {
      pageSize.value = size
      fetchUsers()
    }
    
    // 页码变化
    const handleCurrentChange = (current) => {
      currentPage.value = current
      fetchUsers()
    }
    
    // 编辑用户
    const handleEdit = (row) => {
      currentUserId.value = row.id
      // 填充表单数据，但不填充密码
      formData.username = row.username
      formData.email = row.email
      formData.password = ''
      dialogVisible.value = true
    }
    
    // 提交表单
    const handleSubmit = async () => {
      try {
        await userFormRef.value.validate()
        
        // 准备提交数据，过滤空密码
        const submitData = { ...formData }
        if (!submitData.password) {
          delete submitData.password
        }
        
        await updateUser(currentUserId.value, submitData)
        ElMessage.success('用户信息更新成功')
        dialogVisible.value = false
        fetchUsers() // 重新获取用户列表
      } catch (error) {
        if (error.name !== 'ValidationError') {
          console.error('更新用户信息失败:', error)
          ElMessage.error('更新用户信息失败，请重试')
        }
      }
    }
    
    // 删除用户
    const handleDelete = (userId) => {
      currentUserId.value = userId
      deleteDialogVisible.value = true
    }
    
    // 确认删除
    const confirmDelete = async () => {
      try {
        await deleteUser(currentUserId.value)
        ElMessage.success('用户删除成功')
        deleteDialogVisible.value = false
        fetchUsers() // 重新获取用户列表
      } catch (error) {
        console.error('删除用户失败:', error)
        ElMessage.error('删除用户失败，请重试')
      }
    }
    
    // 取消删除
    const handleDeleteCancel = () => {
      deleteDialogVisible.value = false
    }
    
    // 初始化
    onMounted(() => {
      fetchUsers()
    })
    
    return {
      usersData,
      total,
      currentPage,
      pageSize,
      loading,
      searchKeyword,
      dialogVisible,
      deleteDialogVisible,
      userFormRef,
      formData,
      formRules,
      fetchUsers,
      formatDate,
      handleSearch,
      handleSizeChange,
      handleCurrentChange,
      handleEdit,
      handleSubmit,
      handleDelete,
      confirmDelete,
      handleDeleteCancel
    }
  }
}
</script>

<style scoped>
.user-management-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.header {
  margin-bottom: 20px;
}

.header h1 {
  margin: 0;
  font-size: 24px;
  color: #303133;
}

.search-action-area {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
}

.user-table-container {
  background-color: #fff;
  padding: 20px;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.admin-tag {
  display: inline-block;
  padding: 4px 8px;
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 4px;
  font-size: 12px;
}

.delete-dialog-content {
  padding: 20px 0;
}

.dialog-footer {
  text-align: right;
}

/* 确保操作列在右侧固定 */
.el-table__fixed-right {
  height: auto !important;
  bottom: 0 !important;
}
</style>