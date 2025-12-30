<template>
  <div class="chat-container">
    <div class="chat-messages">
      <div v-if="messageList.length === 0" class="welcome-section">
        <div class="welcome-icon">💡</div>
        <h2>知识图谱问答助手</h2>
        <p>在下方输入您的问题，我会为您查询相关知识点并给出答案</p>
      </div>

      <div
        v-for="(message, index) in messageList"
        :key="index"
        :class="['message-item', message.type]"
      >
        <div v-if="message.type === 'user'" class="message-bubble user-bubble">
          {{ message.content }}
        </div>

        <div v-else class="message-bubble ai-bubble">
          <div class="ai-content">
            <div v-if="message.isLoading" class="thinking-state">
              <span class="thinking-dot"></span>
              <span class="thinking-dot"></span>
              <span class="thinking-dot"></span>
              <span>正在思考...</span>
            </div>

            <div v-else class="ai-text">
              {{ message.content }}
            </div>
          </div>

          <div v-if="message.source && message.source.length > 0" class="source-section">
            <div class="source-title">📚 参考来源：</div>
            <div class="source-list">
              <span
                v-for="(src, idx) in message.source"
                :key="idx"
                class="source-tag"
              >
                {{ typeof src === 'object' ? src.title : src }}
              </span>
            </div>
          </div>

          <div v-if="message.error" class="error-message">
            ⚠️ {{ message.error }}
          </div>
        </div>
      </div>

      <div ref="scrollAnchor"></div>
    </div>

    <div class="chat-input-area">
      <div class="input-wrapper">
        <textarea
          v-model="inputQuestion"
          @keydown.enter.ctrl="sendMessage"
          @keydown.enter.exact="handleEnter"
          placeholder="请输入您的问题...（Ctrl+Enter 发送）"
          class="input-field"
          rows="3"
        ></textarea>
        <button
          @click="sendMessage"
          :disabled="isLoading || !inputQuestion.trim()"
          class="send-btn"
        >
          <span v-if="!isLoading">📤 发送</span>
          <span v-else class="spinner-mini"></span>
        </button>
      </div>
      <p class="hint-text">💡 提示：Ctrl+Enter 快速发送，或点击发送按钮</p>
    </div>
  </div>
</template>

<script setup>
import { ref, nextTick, onMounted } from 'vue'

// ============ 【修改点1】API 配置 ============
// 指向 Spring Boot 的默认端口 8080 (根据你的配置调整)
// 注意：Java Controller 定义的路径是 /api/chat，所以 Base URL 设为 /api
const API_BASE_URL = 'http://localhost:8080/api'

// ============ 响应式数据 ============
const messageList = ref([])
const inputQuestion = ref('')
const isLoading = ref(false)
const scrollAnchor = ref(null)

// 存储当前用户ID (从 localStorage 获取，假设登录时存了 'user' 对象)
const currentUserId = ref(1)

onMounted(() => {
  // 尝试从本地存储获取真实用户ID
  const userStr = localStorage.getItem('user') || localStorage.getItem('userInfo')
  if (userStr) {
    try {
      const userObj = JSON.parse(userStr)
      // 根据你的登录接口返回结构，ID可能在 id 或 userId 字段
      currentUserId.value = userObj.id || userObj.userId || 1
    } catch (e) {
      console.error('解析用户信息失败', e)
    }
  }
})

// ============ 滚动到底部 ============
async function scrollToBottom() {
  await nextTick()
  scrollAnchor.value?.scrollIntoView({ behavior: 'smooth' })
}

// ============ 发送消息 ============
async function sendMessage() {
  const question = inputQuestion.value.trim()
  if (!question) return
  if (isLoading.value) return

  try {
    isLoading.value = true

    // 1. 添加用户消息
    messageList.value.push({
      type: 'user',
      content: question,
      source: null,
      error: null,
      isLoading: false
    })

    inputQuestion.value = ''
    await scrollToBottom()

    // 2. 添加"正在思考"的AI消息
    const aiMessageIndex = messageList.value.length
    messageList.value.push({
      type: 'ai',
      content: '',
      source: null,
      error: null,
      isLoading: true
    })
    await scrollToBottom()

    // 3. 调用后端API
    const response = await fetchAnswer(question)

    // 4. 更新AI消息
    if (response.error) {
      messageList.value[aiMessageIndex] = {
        type: 'ai',
        content: '',
        source: null,
        error: response.error,
        isLoading: false
      }
    } else {
      messageList.value[aiMessageIndex] = {
        type: 'ai',
        content: response.answer || '没有获取到回答',
        source: response.source && response.source.length > 0 ? response.source : null,
        error: null,
        isLoading: false
      }
    }

    await scrollToBottom()
  } catch (error) {
    console.error('发送消息失败:', error)
    messageList.value.push({
      type: 'ai',
      content: '',
      source: null,
      error: '发送失败，请检查网络连接',
      isLoading: false
    })
    await scrollToBottom()
  } finally {
    isLoading.value = false
  }
}

// ============ 回车发送处理 ============
function handleEnter(event) {
  event.preventDefault()
  sendMessage()
}

// ============ 【修改点2】调用后端API ============
async function fetchAnswer(question) {
  try {
    // 这里的路径对应 Java Controller 的 @RequestMapping("/api/chat") + @PostMapping("/send")
    const response = await fetch(`${API_BASE_URL}/chat/send`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
        // 如果后端有拦截器需要token，这里要加上: 'Authorization': localStorage.getItem('token')
      },
      // 【关键修改】构造符合 Java ChatSendRequest 的参数
      body: JSON.stringify({
        userId: currentUserId.value, // 传入用户ID，用于数据库记录
        question: question
      })
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const data = await response.json()

    // 【关键修改】解析 Java ChatSendResponse
    // Java返回字段是 sources (复数)，前端之前用 source (单数)，这里做映射
    // 另外如果你的 Java Controller 包装了 Result<T>，这里可能需要 data.data.answer
    // 假设你直接返回了 ChatSendResponse 对象：
    return {
      answer: data.answer || '',
      source: data.sources || [], // 注意这里映射 sources -> source
      error: null
    }
  } catch (error) {
    console.error('API调用失败:', error)
    return {
      answer: '',
      source: [],
      error: `API调用失败: ${error.message}`
    }
  }
}

// ============ 清除聊天历史 ============
function clearChat() {
  if (confirm('确定要清除所有聊天记录吗？')) {
    messageList.value = []
    inputQuestion.value = ''
  }
}
</script>

<style scoped>
/* 样式保持不变，直接使用原文件样式即可 */
.chat-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  overflow: hidden;
}
/* ... (省略中间样式，保持原样) ... */
.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 24px 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.welcome-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  text-align: center;
}
.welcome-icon {
  font-size: 48px;
  margin-bottom: 16px;
}
.welcome-section h2 {
  font-size: 28px;
  color: #333;
  margin: 0 0 12px 0;
  font-weight: 600;
}
.welcome-section p {
  font-size: 16px;
  color: #666;
  margin: 0;
}
.message-item {
  display: flex;
  animation: messageSlideIn 0.3s ease;
}
@keyframes messageSlideIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}
.message-item.user { justify-content: flex-end; }
.message-item.ai { justify-content: flex-start; }
.message-bubble {
  max-width: 70%;
  word-wrap: break-word;
  word-break: break-word;
  border-radius: 12px;
  padding: 12px 16px;
  line-height: 1.6;
  font-size: 14px;
}
.user-bubble {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-bottom-right-radius: 4px;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}
.ai-bubble {
  background: white;
  color: #333;
  border-bottom-left-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}
.ai-content { margin-bottom: 8px; }
.thinking-state {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #999;
  font-size: 13px;
}
.thinking-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #667eea;
  animation: thinkingDot 1.4s infinite;
}
.thinking-dot:nth-child(2) { animation-delay: 0.2s; }
.thinking-dot:nth-child(3) { animation-delay: 0.4s; }
@keyframes thinkingDot {
  0%, 60%, 100% { opacity: 0.3; transform: translateY(0); }
  30% { opacity: 1; transform: translateY(-6px); }
}
.ai-text { white-space: pre-wrap; word-break: break-word; }
.source-section {
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
.source-title {
  font-size: 12px;
  font-weight: 600;
  color: #667eea;
  margin-bottom: 8px;
}
.source-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.source-tag {
  display: inline-block;
  background: #f0f4ff;
  color: #667eea;
  padding: 4px 10px;
  border-radius: 12px;
  font-size: 12px;
  border: 1px solid #d0d9ff;
}
.error-message {
  margin-top: 8px;
  padding: 8px 12px;
  background: #ffebee;
  color: #c62828;
  border-radius: 6px;
  font-size: 13px;
  border-left: 3px solid #c62828;
}
.chat-input-area {
  background: white;
  padding: 20px;
  border-top: 1px solid #ddd;
  flex-shrink: 0;
}
.input-wrapper {
  display: flex;
  gap: 12px;
  margin-bottom: 8px;
}
.input-field {
  flex: 1;
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
  resize: none;
  outline: none;
  transition: all 0.3s ease;
  max-height: 120px;
}
.input-field:focus {
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
}
.input-field::placeholder { color: #999; }
.send-btn {
  padding: 12px 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  font-size: 14px;
  transition: all 0.3s ease;
  min-width: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.send-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
}
.send-btn:disabled { opacity: 0.6; cursor: not-allowed; }
.spinner-mini {
  width: 14px;
  height: 14px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.hint-text {
  font-size: 12px;
  color: #999;
  margin: 0;
  text-align: center;
}
@media (max-width: 768px) {
  .message-bubble { max-width: 85%; }
  .chat-messages { padding: 16px 12px; gap: 12px; }
  .chat-input-area { padding: 16px; }
  .input-wrapper { gap: 8px; }
  .send-btn { min-width: 80px; padding: 10px 16px; font-size: 13px; }
  .input-field { padding: 10px 12px; font-size: 13px; }
  .welcome-section h2 { font-size: 22px; }
  .welcome-icon { font-size: 36px; }
}
.chat-messages::-webkit-scrollbar { width: 6px; }
.chat-messages::-webkit-scrollbar-track { background: transparent; }
.chat-messages::-webkit-scrollbar-thumb { background: #ddd; border-radius: 3px; }
.chat-messages::-webkit-scrollbar-thumb:hover { background: #bbb; }
</style>