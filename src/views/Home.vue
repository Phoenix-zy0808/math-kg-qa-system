<template>
    <el-card>
      <template #header>
        <div style="font-weight:700">欢迎使用：考研数学知识系统</div>
      </template>
  
      <div class="grid">
        <el-card class="box" shadow="hover">
          <div class="t">知识图谱概览</div>
          <div class="d">调用后端 /api/graph/init 获取节点与边，后续可接 ECharts 展示。</div>
        </el-card>
  
        <el-card class="box" shadow="hover">
          <div class="t">关键词搜索</div>
          <div class="d">调用 /api/search?keyword=xxx 返回概念、定义、公式、视频链接。</div>
        </el-card>
  
        <el-card class="box" shadow="hover">
          <div class="t">学习路径追踪</div>
          <div class="d">调用 /api/trace?concept=xxx 显示 Root → … → 概念 的路径。</div>
        </el-card>
      </div>
    </el-card>
  </template>
  
  <style scoped>
  .grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 12px;
  }
  .box .t { font-weight: 700; }
  .box .d { margin-top: 6px; color: #666; font-size: 13px; line-height: 1.5; }
  @media (max-width: 900px) {
    .grid { grid-template-columns: 1fr; }
  }
  </style>
  