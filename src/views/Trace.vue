<template>
  <div class="trace-container">
    <!-- 左侧控制面板 -->
    <div class="left-sidebar">
      <!-- 标题栏 -->
      <div class="sidebar-header">
        <h2>图谱控制</h2>
      </div>

      <!-- 控制内容 -->
      <div class="sidebar-content">
        <!-- 选择层级 -->
        <div class="control-group">
          <label>选择层级</label>
          <select v-model="selectedLevel" @change="handleLevelChange">
            <option value="">全部层级</option>
            <option value="root">根节点</option>
            <option value="level1">一级节点</option>
            <option value="level2">二级节点</option>
          </select>
        </div>

        <!-- 选择知识点 -->
        <div class="control-group">
          <label>选择知识点</label>
          <input
            v-model="searchKeyword"
            type="text"
            placeholder="搜索节点..."
            @input="handleSearch"
          />
        </div>

        <!-- 展示方向 -->
        <div class="control-group">
          <label>展示方向</label>
          <div class="radio-group">
            <label class="radio-item">
              <input type="radio" value="up" v-model="displayDirection" @change="handleDirectionChange" />
              <span>向上展示</span>
            </label>
            <label class="radio-item">
              <input type="radio" value="down" v-model="displayDirection" @change="handleDirectionChange" />
              <span>向下展示</span>
            </label>
            <label class="radio-item">
              <input type="radio" value="both" v-model="displayDirection" @change="handleDirectionChange" />
              <span>双向展示</span>
            </label>
          </div>
        </div>

        <!-- 展示层数 -->
        <div class="control-group">
          <label>展示层数: {{ displayLayers }}</label>
          <input
            v-model.number="displayLayers"
            type="range"
            min="1"
            max="5"
            @change="handleLayersChange"
          />
          <div class="slider-labels">
            <span>1</span>
            <span>5</span>
          </div>
        </div>

        <!-- 快捷操作 -->
        <div class="control-group">
          <label>快捷操作</label>
          <div class="button-group">
            <button @click="showAll" class="btn btn-primary">显示全部</button>
            <button @click="resetView" class="btn btn-secondary">重置</button>
            <button @click="initialView" class="btn btn-tertiary">初始视图</button>
          </div>
        </div>

        <!-- 统计信息 -->
        <div class="control-group stats">
          <div class="stat-item">
            <span class="label">当前节点数</span>
            <span class="value">{{ currentNodeCount }}</span>
          </div>
          <div class="stat-item">
            <span class="label">总节点数</span>
            <span class="value">{{ totalNodeCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧主区域 -->
    <div class="right-main">
      <!-- 顶部悬浮栏 -->
      <div class="top-bar">
        <span class="center-node-name">{{ centerNodeName }} - 关联图谱</span>
      </div>

      <!-- 右上角工具栏 -->
      <div class="toolbar">
        <button @click="zoomIn" title="放大" class="tool-btn">
          <span>🔍+</span>
        </button>
        <button @click="zoomOut" title="缩小" class="tool-btn">
          <span>🔍-</span>
        </button>
        <button @click="toggleFullscreen" title="全屏" class="tool-btn">
          <span>⛶</span>
        </button>
      </div>

      <!-- ECharts 图表容器 -->
      <div ref="chartContainer" class="chart-container"></div>

      <!-- 加载状态 -->
      <div v-if="isLoading" class="loading-overlay">
        <div class="spinner"></div>
        <p>正在加载图谱数据...</p>
      </div>

      <!-- 错误提示 -->
      <div v-if="errorMsg" class="error-banner">
        <span>⚠️ {{ errorMsg }}</span>
      </div>

      <!-- 右下角图例 -->
      <div class="legend">
        <div class="legend-item">
          <span class="legend-dot root"></span>
          <span>根节点</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot level1"></span>
          <span>一级节点</span>
        </div>
        <div class="legend-item">
          <span class="legend-dot level2"></span>
          <span>二级节点</span>
        </div>
      </div>
    </div>

    <!-- 节点详情弹窗 -->
    <div v-if="showModal" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <!-- 标题栏 -->
        <div class="modal-header">
          <h3 class="modal-title">相关资源：{{ currentNode.name }}</h3>
          <button class="modal-close" @click="closeModal">✕</button>
        </div>

        <!-- 内容区 -->
        <div class="modal-body">
          <!-- 节点描述 -->
          <div class="modal-section">
            <p class="section-desc">{{ currentNode.desc }}</p>
          </div>

          <!-- 核心公式 -->
          <div class="modal-section" v-if="currentNode.formula">
            <h4 class="section-title">核心公式</h4>
            <div class="formula-box">
              <code>{{ currentNode.formula }}</code>
            </div>
          </div>

          <!-- 知识链接 -->
          <div class="modal-section" v-if="currentNode.articleLink">
            <h4 class="section-title">📚 知识链接</h4>
            <div class="link-item">
              <a :href="currentNode.articleLink" target="_blank" rel="noopener noreferrer" class="link-text">
                📖 图文教程
                <span class="link-icon">↗</span>
              </a>
            </div>
          </div>

          <!-- 视频资源 -->
          <div class="modal-section" v-if="currentNode.videoLink">
            <h4 class="section-title">🎥 视频资源</h4>
            <div class="link-item">
              <a :href="currentNode.videoLink" target="_blank" rel="noopener noreferrer" class="link-text video-link">
                <span class="video-icon">▶</span> 教学视频
                <span class="link-icon">↗</span>
              </a>
            </div>
          </div>
        </div>

        <!-- 底部操作 -->
        <div class="modal-footer">
          <button @click="closeModal" class="btn-close">关闭</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import * as echarts from 'echarts'

// ============ API 配置 ============
const API_BASE_URL = 'http://localhost:8080/api'

// ============ 从后端获取数据 ============
async function fetchTraceData(keyword = '二重积分') {
  try {
    const response = await fetch(
      `${API_BASE_URL}/search?keyword=${encodeURIComponent(keyword)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }
    )

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`)
    }

    const data = await response.json()

    // 转换后端数据为图表所需格式
    return transformApiData(data)
  } catch (error) {
    console.error('获取图谱数据失败:', error)
    // 失败时返回空数据，UI会显示加载失败
    return { nodes: [], links: [] }
  }
}

// ============ 转换后端数据格式 ============
function transformApiData(apiResponse) {
  // 后端返回格式: { total: number, items: [...] }
  // 每个item包含: { name, formula, desc, videoLink }

  if (!apiResponse || !apiResponse.items || !Array.isArray(apiResponse.items)) {
    return { nodes: [], links: [] }
  }

  // 构建节点数组，添加ID和层级信息
  const nodes = apiResponse.items.map((item, index) => ({
    id: String(item.id || index),
    name: item.name || '',
    formula: item.formula || '',
    desc: item.desc || '',
    videoLink: item.videoLink || '',
    level: determineLevelByIndex(index, apiResponse.items.length)
  }))

  // 根据Neo4j返回的关系数据构建links
  // 如果后端返回了relationships字段，则使用；否则根据层级自动生成
  let links = []

  if (apiResponse.relationships && Array.isArray(apiResponse.relationships)) {
    links = apiResponse.relationships.map(rel => ({
      source: String(rel.from || rel.source),
      target: String(rel.to || rel.target)
    }))
  } else {
    // 如果没有关系数据，可以按索引自动生成树形结构
    links = autoGenerateLinks(nodes)
  }

  return { nodes, links }
}

// ============ 自动生成层级关系 (当后端不返回关系时) ============
function autoGenerateLinks(nodes) {
  if (nodes.length <= 1) return []

  const links = []
  // 第一个节点作为根节点，其他节点连接到它
  const rootId = nodes[0].id

  for (let i = 1; i < nodes.length; i++) {
    // 可以自定义连接逻辑，这里简单地将所有子节点连到根节点
    links.push({
      source: rootId,
      target: nodes[i].id
    })
  }

  return links
}

// ============ 根据索引确定节点层级 ============
function determineLevelByIndex(index, total) {
  if (index === 0) return 'root'
  if (index <= Math.ceil(total * 0.4)) return 'level1'
  return 'level2'
}

// ============ 模拟数据 (开发/演示用) ============
function mockData() {
  return {
    nodes: [
      {
        id: '1',
        name: '二重积分及其应用',
        level: 'root',
        desc: '二重积分是一种扩展的积分概念，用于计算二维区域上的累积量。',
        formula: '\\iint_D f(x,y) dxdy',
        videoLink: 'https://www.bilibili.com/video/BV1VU4y1t730/'
      },
      {
        id: '2',
        name: '二重积分的定义',
        level: 'level1',
        desc: '二重积分的定义基于黎曼和的极限。',
        formula: '\\iint_D f(x,y) d\\sigma = \\lim_{\\lambda\\to 0}\\sum_{i=1}^n f(\\xi_i,\\eta_i)\\Delta\\sigma_i',
        videoLink: 'https://www.bilibili.com/video/BV1of421o7u5/'
      },
      {
        id: '3',
        name: '二重积分的几何意义',
        level: 'level1',
        desc: '二重积分在几何上表示曲面与xy平面围成的立体体积。',
        formula: 'V = \\iint_D f(x,y) d\\sigma',
        videoLink: 'https://www.bilibili.com/video/BV1of421o7u5/'
      },
      {
        id: '4',
        name: '二重积分的性质',
        level: 'level1',
        desc: '二重积分具有线性性、可加性等重要性质。',
        formula: '\\iint_D(af+bg)=a\\iint_Df+b\\iint_Dg',
        videoLink: 'https://www.bilibili.com/video/BV1YTHQe1Eez/'
      },
      {
        id: '5',
        name: '极坐标计算法',
        level: 'level1',
        desc: '使用极坐标计算二重积分，简化圆形区域的计算。',
        formula: 'dxdy = r dr d\\theta',
        videoLink: 'https://www.bilibili.com/video/BV1vy4y1Q7qH/'
      },
      {
        id: '6',
        name: '直角坐标计算法',
        level: 'level1',
        desc: '在直角坐标系中进行二重积分的计算。',
        formula: '\\iint_D f(x,y)dxdy = \\int_a^b\\int_{c(x)}^{d(x)} f(x,y)dy dx',
        videoLink: ''
      }
    ],
    links: [
      { source: '1', target: '2' },
      { source: '1', target: '3' },
      { source: '1', target: '4' },
      { source: '1', target: '5' },
      { source: '1', target: '6' }
    ]
  }
}

// ============ 响应式数据 ============
const chartContainer = ref(null)
let chart = null

// 原始数据
const allData = ref({ nodes: [], links: [] })
const isLoading = ref(true)
const errorMsg = ref('')

// 控制面板状态
const selectedLevel = ref('')
const searchKeyword = ref('')
const displayDirection = ref('both')
const displayLayers = ref(3)
const centerNodeName = ref('二重积分')

// 统计信息
const currentNodeCount = ref(0)
const totalNodeCount = ref(allData.value.nodes.length)

// 弹窗状态
const showModal = ref(false)
const currentNode = ref({
  id: '',
  name: '',
  desc: '',
  formula: '',
  articleLink: '',
  videoLink: ''
})

// ============ 计算和过滤逻辑 ============
function getFilteredData() {
  let nodes = [...allData.value.nodes]
  let links = [...allData.value.links]

  // 按层级过滤
  if (selectedLevel.value) {
    const levelNodes = nodes.filter(n => n.level === selectedLevel.value)
    const levelIds = levelNodes.map(n => n.id)
    nodes = nodes.filter(n => levelIds.includes(n.id) || n.level === 'root')
    links = links.filter(l => levelIds.includes(l.target) || levelIds.includes(l.source))
  }

  // 按搜索关键词过滤
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    const matchedIds = nodes
      .filter(n => n.name.toLowerCase().includes(keyword))
      .map(n => n.id)

    if (matchedIds.length > 0) {
      const expandedIds = new Set(matchedIds)

      // 按方向扩展层级
      for (let i = 0; i < displayLayers.value; i++) {
        const newIds = new Set(expandedIds)

        if (displayDirection.value !== 'up') {
          links.forEach(link => {
            if (expandedIds.has(link.source)) {
              newIds.add(link.target)
            }
          })
        }

        if (displayDirection.value !== 'down') {
          links.forEach(link => {
            if (expandedIds.has(link.target)) {
              newIds.add(link.source)
            }
          })
        }

        expandedIds.forEach(id => newIds.add(id))
        if (newIds.size === expandedIds.size) break
        expandedIds.clear()
        newIds.forEach(id => expandedIds.add(id))
      }

      const filteredIds = Array.from(expandedIds)
      nodes = nodes.filter(n => filteredIds.includes(n.id))
      links = links.filter(l => filteredIds.includes(l.source) && filteredIds.includes(l.target))
    }
  }

  currentNodeCount.value = nodes.length
  return { nodes, links }
}

// ============ ECharts 配置 ============
function getChartOption(nodes, links) {
  const echartsNodes = nodes.map(node => ({
    id: node.id,
    name: node.name,
    value: node.id,
    itemStyle: {
      color: node.level === 'root' ? '#E74C3C' : node.level === 'level1' ? '#3498DB' : '#5DADE2'
    },
    symbolSize: node.level === 'root' ? 40 : node.level === 'level1' ? 30 : 25
  }))

  const echartsLinks = links.map(link => ({
    source: link.source,
    target: link.target,
    lineStyle: {
      type: 'solid',
      width: 2,
      color: '#999'
    }
  }))

  return {
    backgroundColor: '#f5f5f5',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(0,0,0,0.8)',
      textStyle: {
        color: '#fff'
      },
      formatter: function(params) {
        if (params.dataType === 'node') {
          return `${params.name}<br/>层级: ${nodes.find(n => n.id === params.id)?.level || ''}`
        }
        return ''
      }
    },
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        zoom: 1,
        animation: true,
        label: {
          show: true,
          position: 'inside',
          fontSize: 12,
          color: '#000',
          overflow: 'truncate',
          lineOverflow: 'truncate'
        },
        edgeSymbol: ['none', 'arrow'],
        edgeSymbolSize: [0, 15],
        force: {
          repulsion: 150,
          gravity: 0.1,
          edgeLength: 100,
          friction: 0.6
        },
        data: echartsNodes,
        links: echartsLinks,
        lineStyle: {
          color: '#999',
          curveness: 0.3,
          width: 2
        },
        emphasis: {
          lineStyle: {
            width: 4,
            color: '#FF6B6B'
          },
          itemStyle: {
            borderColor: '#000',
            borderWidth: 2
          },
          label: {
            color: '#000',
            fontSize: 14,
            fontWeight: 'bold'
          }
        }
      }
    ]
  }
}

// ============ 更新图表 ============
function updateChart() {
  if (!chart) return

  const { nodes, links } = getFilteredData()
  const option = getChartOption(nodes, links)
  chart.setOption(option)
}

// ============ 弹窗逻辑 ============
function openNodeModal(nodeId) {
  const node = allData.value.nodes.find(n => n.id === nodeId)
  if (node) {
    currentNode.value = {
      id: node.id,
      name: node.name,
      desc: node.desc || '暂无描述',
      formula: node.formula || '',
      articleLink: node.articleLink || '',
      videoLink: node.videoLink || ''
    }
    showModal.value = true
  }
}

function closeModal() {
  showModal.value = false
}

// ============ 事件处理 ============
function handleLevelChange() {
  updateChart()
}

function handleSearch() {
  updateChart()
}

function handleDirectionChange() {
  updateChart()
}

function handleLayersChange() {
  updateChart()
}

function showAll() {
  selectedLevel.value = ''
  searchKeyword.value = ''
  displayLayers.value = 5
  updateChart()
}

function resetView() {
  if (chart) {
    chart.dispatchAction({
      type: 'restore'
    })
  }
}

function initialView() {
  selectedLevel.value = ''
  searchKeyword.value = ''
  displayDirection.value = 'both'
  displayLayers.value = 1
  centerNodeName.value = '二重积分'
  updateChart()
}

function zoomIn() {
  if (chart) {
    const option = chart.getOption()
    const zoom = option.series[0].zoom || 1
    chart.dispatchAction({
      type: 'graphRoam',
      zoom: zoom * 1.2
    })
  }
}

function zoomOut() {
  if (chart) {
    const option = chart.getOption()
    const zoom = option.series[0].zoom || 1
    chart.dispatchAction({
      type: 'graphRoam',
      zoom: zoom / 1.2
    })
  }
}

function toggleFullscreen() {
  const elem = chartContainer.value
  if (!document.fullscreenElement) {
    elem.requestFullscreen?.() || elem.webkitRequestFullscreen?.()
  } else {
    document.exitFullscreen?.()
  }
}

// ============ 生命周期 ============
onMounted(async () => {
  chart = echarts.init(chartContainer.value)

  // 从后端获取数据，失败时使用本地mock数据
  try {
    isLoading.value = true
    const data = await fetchTraceData('二重积分')

    if (data.nodes.length === 0) {
      // 后端无数据，使用mock数据
      console.warn('后端无数据，使用本地Mock数据')
      allData.value = mockData()
    } else {
      allData.value = data
    }
    errorMsg.value = ''
  } catch (error) {
    console.error('获取数据失败，使用Mock数据:', error)
    allData.value = mockData()
    errorMsg.value = '已使用本地演示数据（后端连接失败）'
  } finally {
    isLoading.value = false
  }

  totalNodeCount.value = allData.value.nodes.length

  // 初始化图表
  const { nodes, links } = getFilteredData()
  const option = getChartOption(nodes, links)
  chart.setOption(option)

  // 监听窗口大小变化
  const handleResize = () => {
    if (chart) chart.resize()
  }
  window.addEventListener('resize', handleResize)

  // 节点点击事件 - 打开详情弹窗
  chart.on('click', (params) => {
    if (params.dataType === 'node') {
      centerNodeName.value = params.name
      openNodeModal(params.id)
    }
  })

  onUnmounted(() => {
    window.removeEventListener('resize', handleResize)
    if (chart) {
      chart.dispose()
    }
  })
})
</script>

<style scoped>
.trace-container {
  display: flex;
  height: 100vh;
  background: #fff;
  overflow: hidden;
}

/* ============ 左侧面板 ============ */
.left-sidebar {
  width: 300px;
  background: #fff;
  box-shadow: 2px 0 8px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  z-index: 10;
}

.sidebar-header {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  text-align: center;
  font-size: 18px;
  font-weight: bold;
  flex-shrink: 0;
}

.sidebar-header h2 {
  margin: 0;
  font-size: 18px;
}

.sidebar-content {
  padding: 20px;
  flex: 1;
  overflow-y: auto;
}

.control-group {
  margin-bottom: 20px;
}

.control-group label {
  display: block;
  font-weight: 600;
  font-size: 14px;
  color: #333;
  margin-bottom: 8px;
}

.control-group select,
.control-group input[type='text'],
.control-group input[type='range'] {
  width: 100%;
  padding: 8px 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  font-family: inherit;
}

.control-group select:focus,
.control-group input[type='text']:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
}

.control-group input[type='range'] {
  padding: 4px;
  cursor: pointer;
  height: 6px;
}

.slider-labels {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}

/* 单选按钮组 */
.radio-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radio-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  font-size: 14px;
}

.radio-item input[type='radio'] {
  margin-right: 8px;
  cursor: pointer;
}

/* 快捷操作按钮 */
.button-group {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.btn {
  padding: 8px 12px;
  border: none;
  border-radius: 4px;
  font-size: 13px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #667eea;
  color: white;
  grid-column: 1 / -1;
}

.btn-primary:hover {
  background: #5568d3;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.btn-secondary {
  background: #f0f0f0;
  color: #333;
}

.btn-secondary:hover {
  background: #e0e0e0;
}

.btn-tertiary {
  background: #f0f0f0;
  color: #333;
}

.btn-tertiary:hover {
  background: #e0e0e0;
}

/* 统计信息 */
.stats {
  border-top: 1px solid #eee;
  padding-top: 16px;
  margin-top: 16px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  font-size: 14px;
}

.stat-item .label {
  color: #666;
}

.stat-item .value {
  font-weight: bold;
  color: #667eea;
  font-size: 16px;
}

/* ============ 右侧主区域 ============ */
.right-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #f5f5f5;
}

.top-bar {
  background: rgba(255, 255, 255, 0.95);
  padding: 12px 20px;
  border-bottom: 1px solid #eee;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
}

.center-node-name {
  color: #667eea;
}

.chart-container {
  flex: 1;
  position: relative;
}

/* 工具栏 */
.toolbar {
  position: absolute;
  top: 50px;
  right: 20px;
  display: flex;
  gap: 8px;
  z-index: 100;
}

.tool-btn {
  width: 36px;
  height: 36px;
  border-radius: 4px;
  background: white;
  border: 1px solid #ddd;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.tool-btn:hover {
  background: #667eea;
  color: white;
  border-color: #667eea;
  transform: translateY(-2px);
}

/* 图例 */
.legend {
  position: absolute;
  bottom: 20px;
  right: 20px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: 6px;
  padding: 12px 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 100;
}

.legend-item {
  display: flex;
  align-items: center;
  margin: 6px 0;
  font-size: 13px;
  color: #666;
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  margin-right: 8px;
  flex-shrink: 0;
}

.legend-dot.root {
  background: #E74C3C;
}

.legend-dot.level1 {
  background: #3498DB;
}

.legend-dot.level2 {
  background: #5DADE2;
}

/* ============ 加载状态 ============ */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 500;
  gap: 16px;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-overlay p {
  color: #666;
  font-size: 14px;
}

/* 错误提示 */
.error-banner {
  position: absolute;
  top: 60px;
  right: 20px;
  background: #fff3cd;
  border: 1px solid #ffc107;
  color: #856404;
  padding: 12px 16px;
  border-radius: 4px;
  font-size: 13px;
  z-index: 200;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* ============ 弹窗样式 ============ */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.modal-content {
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  display: flex;
  flex-direction: column;
  animation: slideUp 0.3s ease;
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #eee;
  flex-shrink: 0;
}

.modal-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: #333;
  flex: 1;
}

.modal-close {
  background: none;
  border: none;
  font-size: 24px;
  color: #999;
  cursor: pointer;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: all 0.3s ease;
}

.modal-close:hover {
  background: #f5f5f5;
  color: #333;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
}

.modal-section {
  margin-bottom: 24px;
}

.modal-section:last-child {
  margin-bottom: 0;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #333;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-desc {
  margin: 0;
  font-size: 14px;
  color: #666;
  line-height: 1.6;
  padding: 12px;
  background: #f9f9f9;
  border-radius: 4px;
}

/* 公式样式 */
.formula-box {
  background: #f5f5f5;
  border-left: 4px solid #667eea;
  padding: 14px 16px;
  border-radius: 4px;
  overflow-x: auto;
}

.formula-box code {
  font-family: 'Courier New', monospace;
  font-size: 13px;
  color: #333;
  word-break: break-word;
}

/* 链接样式 */
.link-item {
  margin-bottom: 8px;
}

.link-item:last-child {
  margin-bottom: 0;
}

.link-text {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 14px;
  background: #f0f4ff;
  border: 1px solid #d0d9ff;
  border-radius: 4px;
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
  transition: all 0.3s ease;
  font-weight: 500;
}

.link-text:hover {
  background: #e6ecff;
  border-color: #667eea;
  color: #5568d3;
  transform: translateX(4px);
}

.video-link {
  background: #fff3f0;
  border-color: #ffd6cc;
  color: #ff6b35;
}

.video-link:hover {
  background: #ffe6d5;
  border-color: #ff6b35;
  color: #e55a2b;
}

.link-icon {
  font-size: 12px;
  opacity: 0.7;
}

.video-icon {
  font-size: 12px;
}

/* 底部操作 */
.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  flex-shrink: 0;
}

.btn-close {
  padding: 8px 20px;
  background: #f0f0f0;
  color: #333;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.btn-close:hover {
  background: #e0e0e0;
  border-color: #999;
}

/* ============ 响应式 ============ */
@media (max-width: 1024px) {
  .left-sidebar {
    width: 250px;
  }

  .button-group {
    grid-template-columns: 1fr;
  }

  .btn-primary {
    grid-column: 1;
  }

  .modal-content {
    max-width: 90vw;
    max-height: 85vh;
  }
}

@media (max-width: 768px) {
  .trace-container {
    flex-direction: column;
  }

  .left-sidebar {
    width: 100%;
    max-height: 40vh;
    border-right: none;
    border-bottom: 2px solid #ddd;
  }

  .right-main {
    height: 60vh;
  }

  .toolbar {
    top: 20px;
    right: 10px;
    gap: 4px;
  }

  .tool-btn {
    width: 32px;
    height: 32px;
    font-size: 14px;
  }

  .legend {
    bottom: 10px;
    right: 10px;
    padding: 8px 12px;
  }

  .legend-item {
    font-size: 12px;
  }

  .modal-content {
    width: 95%;
    max-width: none;
    max-height: 90vh;
    border-radius: 12px;
  }

  .modal-header {
    padding: 16px 20px;
  }

  .modal-title {
    font-size: 16px;
  }

  .modal-body {
    padding: 16px 20px;
  }

  .section-title {
    font-size: 14px;
  }

  .link-text {
    padding: 8px 12px;
    font-size: 13px;
  }
}
</style>