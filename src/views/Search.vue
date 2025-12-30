<template>
  <el-card>
    <template #header>
      <div style="display:flex; gap:10px; align-items:center;">
        <div style="font-weight:700">关键词搜索</div>
        <el-input v-model="keyword" placeholder="例如：不定积分" style="max-width:320px" />
        <el-button type="primary" @click="handleSearchClick" :loading="loading">搜索</el-button>
      </div>
    </template>

    <el-table :data="rows" v-loading="loading" style="width:100%">
      <el-table-column prop="name" label="概念" width="180" align="center"/>
      <el-table-column label="公式" min-width="380" align="center">
      <template #default="{ row }">
        <div style=" 
        min-height: 60px; 
        display: flex; 
        align-items: center;
        justify-content: center;
          white-space: normal; 
          line-height: 1.8; " > 
          <Latex v-if="row.formula" :tex="row.formula" :block="true" /> 
          <span v-else style="color:#999;">......</span>
        </div>
      </template> 
    </el-table-column>
      <!-- <el-table-column prop="desc" label="定义/说明" /> -->
      <el-table-column prop="videoLink" label="视频链接" width="220" align="center">
        <template #default="{ row }">
          <a v-if="row.videoLink" :href="row.videoLink" target="_blank">{{ row.videoLink }}</a>
          <span v-else>-</span>
        </template>
      </el-table-column>
    </el-table>

    <div style="display:flex; justify-content:flex-end; margin-top: 14px;">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :total="total"
        layout="total, prev, pager, next, sizes, jumper"
        :page-sizes="[5, 10, 20, 30]"
        background
        @current-change="handlePageChange"
        @size-change="handleSizeChange"
      />
    </div>
  </el-card>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { apiSearch } from '../api/graph'
import Latex from '../components/Latex.vue'

const keyword = ref('不定积分')
const loading = ref(false)

const rows = ref([])
const total = ref(0)

const currentPage = ref(1)
const pageSize = ref(5)

// Load saved state from localStorage
const loadSavedState = () => {
  const savedKeyword = localStorage.getItem('searchKeyword')
  const savedPage = localStorage.getItem('currentPage')
  const savedPageSize = localStorage.getItem('pageSize')

  if (savedKeyword) keyword.value = savedKeyword
  if (savedPage) currentPage.value = parseInt(savedPage)
  if (savedPageSize) pageSize.value = parseInt(savedPageSize)
}

const fetchData = async () => {
  if (!keyword.value.trim()) return ElMessage.warning('请输入关键词')
  loading.value = true
  try {
    // 注意：这里要把 page/pageSize 传给后端
    const res = await apiSearch(keyword.value.trim(), currentPage.value, pageSize.value)

    // 后端返回：{ total: xx, items: [...] }
    rows.value = res.data?.items || []
    total.value = res.data?.total || 0

    if (!rows.value.length) ElMessage.info('未检索到结果')
  } catch (e) {
    ElMessage.error('请求失败：请检查后端是否启动、代理是否配置正确')
  } finally {
    loading.value = false
  }
}

const handleSearchClick = async () => {
  currentPage.value = 1
  await fetchData()
  saveSearchState()  // Save the state after search
}

const handlePageChange = async (page) => {
  currentPage.value = page
  await fetchData()
  saveSearchState()  // Save the state after page change
}

const handleSizeChange = async (size) => {
  pageSize.value = size
  currentPage.value = 1
  await fetchData()
  saveSearchState()  // Save the state after page size change
}

// Save the search state to localStorage
const saveSearchState = () => {
  localStorage.setItem('searchKeyword', keyword.value)
  localStorage.setItem('currentPage', currentPage.value.toString())
  localStorage.setItem('pageSize', pageSize.value.toString())
}

onMounted(() => {
  loadSavedState()  // Load saved state on component mount
  fetchData()  // Fetch data after loading the saved state
})
</script>
