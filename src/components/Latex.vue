<template>
    <span v-html="html"></span>
  </template>
  
  <script setup>
  import { computed } from 'vue'
  import katex from 'katex'
  import 'katex/dist/katex.min.css'
  
  const props = defineProps({
    tex: { type: String, default: '' },
    block: { type: Boolean, default: false }
  })
  
  const html = computed(() => {
    const s = (props.tex || '').trim()
    if (!s) return ''
    try {
      return katex.renderToString(s, {
        displayMode: props.block,   // block=true 显示为独立公式
        throwOnError: false
      })
    } catch (e) {
      // 渲染失败就原样输出
      return s
    }
  })
  </script>
  