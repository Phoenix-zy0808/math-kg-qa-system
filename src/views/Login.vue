<template>
  <div class="bg">
    <div class="books-stage" aria-hidden="true">
      <div class="book-surface book-left">
        <img class="book-img" :src="bookImg" alt="" />
        <span class="book-gloss"></span>
      </div>
    <div class="card">
      <div class="title">
        <div class="sys">考研数学知识图谱系统</div>
        <div class="sub">{{ isRegister ? '注册账号' : '登录账号' }}</div>
      </div>

      <el-form :model="form" :rules="rules" ref="formRef" label-position="top">
        <el-form-item label="账号" prop="username" required>
          <el-input v-model="form.username" placeholder="请输入账号" class="input-large" />
        </el-form-item>

        <el-form-item v-if="isRegister" label="昵称" prop="nickname">
          <el-input v-model="form.nickname" placeholder="可选：请输入昵称" class="input-large" />
        </el-form-item>

        <el-form-item label="密码" prop="password" required>
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
            class="input-large"
          />
        </el-form-item>

        <el-form-item v-if="isRegister" label="确认密码" prop="password2">
          <el-input
            v-model="form.password2"
            type="password"
            show-password
            placeholder="请再次输入密码"
            class="input-large"
          />
        </el-form-item>

        <div class="btn-row">
          <el-button class="btn-primary ripple" type="primary" @click="onSubmit" :loading="loading">
            {{ isRegister ? '注册' : '登录' }}
          </el-button>
        </div>

        <div class="hint">
          <span v-if="!isRegister">
            没有账号？
            <a href="javascript:;" @click="switchMode(true)">去注册</a>
          </span>
          <span v-else>
            已有账号？
            <a href="javascript:;" @click="switchMode(false)">去登录</a>
          </span>
        </div>
      </el-form>
          <!-- ✅ 只保留“上下浮动”，去掉翻页透明矩形，并左右各放一份 -->
  </div>
  <div class="book-surface book-right">
        <img class="book-img" :src="bookImg" alt="" />
        <span class="book-gloss"></span>
      </div>
    </div>
    </div>

</template>

<script setup>
import { ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import { apiRegister, apiLogin } from "../api/auth";
import bookImg from "../assets/book-open.jpg";

const router = useRouter();
const formRef = ref();
const isRegister = ref(false);
const loading = ref(false);

const form = ref({
  username: "",
  password: "",
  nickname: "",
  password2: ""
});

const rules = {
  username: [{ required: true, message: "请输入账号", trigger: "blur" }],
  password: [{ required: true, message: "请输入密码", trigger: "blur" }],
  password2: [
    {
      validator: (_, val, cb) => {
        if (!isRegister.value) return cb();
        if (!val) return cb(new Error("请确认密码"));
        if (val !== form.value.password) return cb(new Error("两次密码不一致"));
        cb();
      },
      trigger: "blur"
    }
  ]
};

const switchMode = (v) => {
  isRegister.value = v;
  form.value.password = "";
  form.value.password2 = "";
};

// ✅ 统一保存登录态信息
const saveAuthToLocalStorage = (data) => {
  if (!data?.token) {
    throw new Error("后端未返回 token（请检查登录/注册接口返回值）");
  }
  localStorage.setItem("token", data.token);
  localStorage.setItem("username", data.username || "");
  localStorage.setItem("role", data.role || "user");
  if (data.id != null) localStorage.setItem("userId", String(data.id));
  if (data.nickname !== undefined) localStorage.setItem("nickname", data.nickname || "");
  if (data.avatar !== undefined) localStorage.setItem("avatar", data.avatar || "");
};

const onSubmit = async () => {
  await formRef.value.validate();
  loading.value = true;

  try {
    const payload = {
      username: form.value.username.trim(),
      password: form.value.password
    };

    if (isRegister.value) {
      payload.nickname = form.value.nickname?.trim() || null;
      const res = await apiRegister(payload);
      saveAuthToLocalStorage(res.data);
      ElMessage.success("注册成功，已自动登录");
      router.push("/app/home");
      return;
    }

    const res = await apiLogin(payload);
    saveAuthToLocalStorage(res.data);
    ElMessage.success("登录成功");
    router.push("/app/home");
  } catch (e) {
    ElMessage.error(e?.response?.data?.message || e.message || "请求失败");
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
/* 背景 */
.bg {
  min-height: 100vh;
  display: grid;
  place-items: center;
  gap: 18px;
  padding: 40px 12px;
  background: radial-gradient(circle at 30% 30%, #f7f3ea, #f1ece1 55%, #ece5d7);
  overflow: hidden;
}

/* 卡片整体更大 */
.card {
  width: min(1040px, 94vw);
  padding: 64px 68px 44px;
  border-radius: 24px;
  background: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(120, 100, 70, 0.18);
  box-shadow: 0 26px 90px rgba(0, 0, 0, 0.12);
  transition: transform 160ms ease, box-shadow 160ms ease;
}
.card:hover {
  transform: translateY(-2px);
  box-shadow: 0 32px 110px rgba(0, 0, 0, 0.16);
}

/* 标题居中 + 更大 */
.title {
  margin-bottom: 34px;
  text-align: center;
}
.sys {
  font-size: 38px;
  font-weight: 900;
  letter-spacing: 1px;
  color: #2f2a24;
}
.sub {
  margin-top: 14px;
  font-size: 15px;
  color: #6c6359;
}

/* 表单间距 */
:deep(.el-form-item) {
  margin-bottom: 22px;
}

/* ✅ 去掉必填红色星号 */
:deep(.el-form-item__label .el-form-item__required),
:deep(.el-form-item__label .el-form-item__asterisk),
:deep(.el-form-item.is-required .el-form-item__label:before) {
  display: none !important;
  content: none !important;
}

/* ✅ 输入框更高 */
.input-large :deep(.el-input__wrapper) {
  min-height: 56px;
  padding: 0 18px;
  border-radius: 14px;
  font-size: 15px;
  transition: box-shadow 140ms ease;
}

/* focus 高亮更明显 */
:deep(.el-input.is-focus .el-input__wrapper),
:deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 4px rgba(59, 110, 168, 0.32) !important;
}

/* 按钮：居中 + ripple */
.btn-row {
  display: flex;
  justify-content: center;
  margin-top: 18px;
}
.btn-primary {
  width: 320px;
  height: 44px;
  border-radius: 14px;
  font-weight: 800;
  letter-spacing: 1px;
  position: relative;
  overflow: hidden;
  transition: transform 120ms ease, box-shadow 120ms ease, filter 120ms ease;
}
.btn-primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 30px rgba(59, 110, 168, 0.45);
  filter: saturate(1.06);
}
.btn-primary:active {
  transform: translateY(1px) scale(0.99);
  box-shadow: 0 8px 20px rgba(59, 110, 168, 0.35);
}

/* ✅ 更明显的“中心扩散”波纹（CSS-only） */
.ripple::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 12px;
  height: 12px;
  background: rgba(255, 255, 255, 0.85);
  border-radius: 999px;
  transform: translate(-50%, -50%) scale(0);
  opacity: 0;
  pointer-events: none;
}
.ripple:active::after {
  animation: ripple-strong 560ms ease-out;
}
@keyframes ripple-strong {
  0% {
    transform: translate(-50%, -50%) scale(0);
    opacity: 0.95;
  }
  70% {
    transform: translate(-50%, -50%) scale(22);
    opacity: 0.32;
  }
  100% {
    transform: translate(-50%, -50%) scale(26);
    opacity: 0;
  }
}

/* hint 居中 */
.hint {
  margin-top: 20px;
  font-size: 13px;
  color: #6c6359;
  text-align: center;
}
.hint a {
  color: #3b6ea8;
  text-decoration: none;
  margin-left: 6px;
}
.hint a:hover {
  text-decoration: underline;
}

/* ===================== */
/* ✅ 书：保留上下浮动，左右各放一份，适当调整大小 */
/* ===================== */

.books-stage {
  width: min(1040px, 94vw);
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 40px; /* 两本书的间距 */
  padding-bottom: 6px;
}

/* ✅ 调整书大小：更接近你截图，稍微大一点也不抢主视觉 */
.book-surface {
  position: relative;
  width: min(380px, 42vw);
  aspect-ratio: 16 / 9;
  border-radius: 18px;
  overflow: hidden;
  filter: drop-shadow(0 16px 26px rgba(0,0,0,0.14));
  transform-style: preserve-3d;
  animation: book-float 3.2s ease-in-out infinite;
}

/* 左右轻微错峰，让画面更自然 */
.book-left { animation-delay: 0s; }
.book-right { animation-delay: 0.35s; }

/* 上下浮动 */
@keyframes book-float {
  0%, 100% { transform: translateY(0px) rotateX(0deg); }
  50%      { transform: translateY(-8px) rotateX(1.2deg); }
}

.book-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

/* 轻微光泽，让书更“有材质” */
.book-gloss {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 30% 20%, rgba(255,255,255,0.30), transparent 55%);
  mix-blend-mode: screen;
  opacity: 0.55;
}

/* 小屏适配：上下排 */
@media (max-width: 860px) {
  .books-stage {
    flex-direction: column;
    gap: 18px;
  }
  .book-surface {
    width: min(520px, 86vw);
  }
}

/* 更小屏适配 */
@media (max-width: 520px) {
  .card {
    width: 92vw;
    padding: 34px 22px 26px;
    border-radius: 18px;
  }
  .sys {
    font-size: 26px;
  }
  .btn-primary {
    width: min(320px, 90%);
  }
}
</style>
