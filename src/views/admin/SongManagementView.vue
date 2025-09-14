<template>
  <div class="song-management-container">
    <div class="header">
      <h1>歌曲管理</h1>
    </div>

    <!-- 搜索和操作区 -->
    <div class="search-action-area">
      <el-input
        v-model="searchKeyword"
        placeholder="请输入歌曲名或歌手搜索"
        prefix-icon="el-icon-search"
        style="width: 300px; margin-right: 10px"
        @keyup.enter="handleSearch"
      />
      <el-button type="primary" @click="handleSearch">搜索</el-button>
      <el-button type="success" @click="handleAdd" style="margin-left: 10px">添加歌曲</el-button>
    </div>

    <!-- 歌曲列表 -->
    <div class="song-table-container">
      <el-table
        v-loading="loading"
        :data="songsData"
        style="width: 100%"
        border
        highlight-current-row
      >
        <el-table-column prop="id" label="歌曲ID" width="80" align="center" />
        <el-table-column prop="title" label="歌曲名" min-width="180">
          <template #default="scope">
            <div class="song-title-wrapper">
              <el-image
                v-if="scope.row.cover_url"
                :src="getFullImageUrl(scope.row.cover_url)"
                :preview-src-list="[getFullImageUrl(scope.row.cover_url)]"
                fit="cover"
                class="song-cover"
              />
              <span v-else class="no-cover"></span>
              <span>{{ scope.row.title }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="artist" label="歌手" min-width="120" />
        <el-table-column prop="album" label="专辑" min-width="150" />
        <el-table-column prop="duration" label="时长" width="100" align="center" />
        <el-table-column
          label="操作"
          width="150"
          align="center"
          fixed="right"
        >
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="handleEdit(scope.row)"
            >
              编辑
            </el-button>
            <el-button
              type="danger"
              size="small"
              @click="handleDelete(scope.row.id)"
              style="margin-left: 5px"
            >
              删除
            </el-button>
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

    <!-- 添加/编辑歌曲对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
    >
      <el-form
        ref="songFormRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
      >
        <el-form-item label="歌曲名" prop="title">
          <el-input v-model="formData.title" placeholder="请输入歌曲名" />
        </el-form-item>
        <el-form-item label="歌手" prop="artist">
          <el-input v-model="formData.artist" placeholder="请输入歌手名" />
        </el-form-item>
        <el-form-item label="专辑">
          <el-input v-model="formData.album" placeholder="请输入专辑名" />
        </el-form-item>
        <el-form-item label="时长">
          <el-input v-model="formData.duration" placeholder="请输入歌曲时长 (如: 03:45)" />
        </el-form-item>
        <el-form-item label="封面URL">
          <el-input v-model="formData.cover_url" placeholder="请输入封面图片URL" />
        </el-form-item>
        <el-form-item label="音频URL">
          <el-input v-model="formData.audio_url" placeholder="请输入音频文件URL" />
        </el-form-item>
        <el-form-item label="封面预览" v-if="formData.cover_url">
          <el-image
            :src="getFullImageUrl(formData.cover_url)"
            :preview-src-list="[getFullImageUrl(formData.cover_url)]"
            fit="cover"
            style="width: 120px; height: 120px"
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
        <p>确定要删除该歌曲吗？</p>
        <p style="color: #f56c6c; margin-top: 10px">
          注意：删除歌曲将同时从所有播放列表中移除该歌曲！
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
      v-if="!loading && songsData.length === 0"
      description="暂无歌曲数据"
      style="margin: 100px 0"
    />
  </div>
</template>

<script>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getSongs, addSong, updateSong, deleteSong } from '@/API/index.js'

export default {
  name: 'SongManagementView',
  setup() {
    // 数据
    const songsData = ref([])
    const total = ref(0)
    const currentPage = ref(1)
    const pageSize = ref(10)
    const loading = ref(false)
    const searchKeyword = ref('')
    
    // 对话框相关
    const dialogVisible = ref(false)
    const deleteDialogVisible = ref(false)
    const dialogTitle = ref('添加歌曲')
    const currentSongId = ref(null)
    const songFormRef = ref(null)
    
    // 表单数据
    const formData = reactive({
      title: '',
      artist: '',
      album: '',
      duration: '',
      cover_url: '',
      audio_url: ''
    })
    
    // 表单验证规则
    const formRules = reactive({
      title: [
        { required: true, message: '请输入歌曲名', trigger: 'blur' },
        { min: 1, max: 100, message: '歌曲名长度在 1 到 100 个字符', trigger: 'blur' }
      ],
      artist: [
        { required: true, message: '请输入歌手名', trigger: 'blur' },
        { min: 1, max: 50, message: '歌手名长度在 1 到 50 个字符', trigger: 'blur' }
      ]
    })
    
    // 获取完整的图片URL
    const getFullImageUrl = (url) => {
      // 如果URL已经是完整的http/https URL，则直接返回
      if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
        return url
      }
      return `http://localhost:5000${url}`
    }
    
    // 获取歌曲列表
    const fetchSongs = async () => {
      loading.value = true
      try {
        const res = await getSongs()
        
        // 处理搜索
        let filteredSongs = res
        if (searchKeyword.value.trim()) {
          const keyword = searchKeyword.value.trim().toLowerCase()
          filteredSongs = res.filter(song => 
            song.title.toLowerCase().includes(keyword) || 
            song.artist.toLowerCase().includes(keyword)
          )
        }
        
        // 处理分页
        const startIndex = (currentPage.value - 1) * pageSize.value
        const endIndex = startIndex + pageSize.value
        songsData.value = filteredSongs.slice(startIndex, endIndex)
        total.value = filteredSongs.length
      } catch (error) {
        console.error('获取歌曲列表失败:', error)
        ElMessage.error('获取歌曲列表失败，请重试')
        songsData.value = []
        total.value = 0
      } finally {
        loading.value = false
      }
    }
    
    // 重置表单
    const resetForm = () => {
      formData.title = ''
      formData.artist = ''
      formData.album = ''
      formData.duration = ''
      formData.cover_url = ''
      formData.audio_url = ''
      currentSongId.value = null
      if (songFormRef.value) {
        songFormRef.value.resetFields()
      }
    }
    
    // 搜索处理
    const handleSearch = () => {
      currentPage.value = 1
      fetchSongs()
    }
    
    // 分页大小变化
    const handleSizeChange = (size) => {
      pageSize.value = size
      fetchSongs()
    }
    
    // 页码变化
    const handleCurrentChange = (current) => {
      currentPage.value = current
      fetchSongs()
    }
    
    // 添加歌曲
    const handleAdd = () => {
      dialogTitle.value = '添加歌曲'
      resetForm()
      dialogVisible.value = true
    }
    
    // 编辑歌曲
    const handleEdit = (row) => {
      dialogTitle.value = '编辑歌曲'
      currentSongId.value = row.id
      // 填充表单数据
      formData.title = row.title
      formData.artist = row.artist
      formData.album = row.album || ''
      formData.duration = row.duration || ''
      formData.cover_url = row.cover_url || ''
      formData.audio_url = row.audio_url || ''
      dialogVisible.value = true
    }
    
    // 提交表单
    const handleSubmit = async () => {
      try {
        await songFormRef.value.validate()
        
        // 准备提交数据
        const submitData = { ...formData }
        
        if (currentSongId.value) {
          // 更新歌曲
          await updateSong(currentSongId.value, submitData)
          ElMessage.success('歌曲信息更新成功')
        } else {
          // 添加歌曲
          await addSong(submitData)
          ElMessage.success('歌曲添加成功')
        }
        
        dialogVisible.value = false
        fetchSongs() // 重新获取歌曲列表
      } catch (error) {
        if (error.name !== 'ValidationError') {
          console.error('操作失败:', error)
          ElMessage.error('操作失败，请重试')
        }
      }
    }
    
    // 删除歌曲
    const handleDelete = (songId) => {
      currentSongId.value = songId
      deleteDialogVisible.value = true
    }
    
    // 确认删除
    const confirmDelete = async () => {
      try {
        await deleteSong(currentSongId.value)
        ElMessage.success('歌曲删除成功')
        deleteDialogVisible.value = false
        fetchSongs() // 重新获取歌曲列表
      } catch (error) {
        console.error('删除歌曲失败:', error)
        ElMessage.error('删除歌曲失败，请重试')
      }
    }
    
    // 取消删除
    const handleDeleteCancel = () => {
      deleteDialogVisible.value = false
    }
    
    // 初始化
    onMounted(() => {
      fetchSongs()
    })
    
    return {
      songsData,
      total,
      currentPage,
      pageSize,
      loading,
      searchKeyword,
      dialogVisible,
      deleteDialogVisible,
      dialogTitle,
      songFormRef,
      formData,
      formRules,
      getFullImageUrl,
      fetchSongs,
      handleSearch,
      handleSizeChange,
      handleCurrentChange,
      handleAdd,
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
.song-management-container {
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

.song-table-container {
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

.song-title-wrapper {
  display: flex;
  align-items: center;
}

.song-cover {
  width: 30px;
  height: 30px;
  margin-right: 10px;
  border-radius: 3px;
}

.no-cover {
  width: 30px;
  height: 30px;
  margin-right: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  background-color: #f0f0f0;
  border-radius: 3px;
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