<template>
  <el-card class="profile-card">
    <template #header>
      <div class="header">
        <div class="header-left">
          <el-button link class="back-btn" @click="goBack">
            ← 返回
          </el-button>

          <span class="title">个人中心</span>
        </div>

        <el-tag type="info" effect="plain">账号信息与安全</el-tag>
      </div>
    </template>

    <div class="body">
      <!-- 左侧：头像 -->
      <div class="left">
        <el-avatar :size="96" :src="avatarUrl + '?t=' + new Date().getTime()">
          {{ avatarText }}
        </el-avatar>

        <div class="avatar-actions">
          <el-upload
            class="upload"
            :show-file-list="false"
            :before-upload="beforeUpload"
            :http-request="mockUpload"
          >
            <el-button size="small">更换头像</el-button>
          </el-upload>
          <div class="tip">支持 png/jpg，建议 1MB 内</div>
        </div>
      </div>

      <!-- 右侧：信息 -->
      <div class="right">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="用户名">
            <div class="row">
              <span class="mono">{{ profile.username }}</span>
              <el-tag size="small" type="success" effect="plain">{{ profile.role }}</el-tag>
            </div>
          </el-descriptions-item>

          <el-descriptions-item label="昵称">
            <div class="row">
              <el-input
                v-model="edit.nickname"
                placeholder="请输入昵称"
                style="max-width: 320px"
              />
              <el-button type="primary" @click="saveNickname" :loading="savingNick">
                保存
              </el-button>
            </div>
          </el-descriptions-item>

          <el-descriptions-item label="密码">
            <div class="row">
              <span>********</span>
              <el-button @click="openPwdDialog">修改密码</el-button>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </div>

    <!-- 修改密码弹窗 -->
    <el-dialog v-model="pwdDialog" title="修改密码" width="420px">
      <el-form :model="pwdForm" :rules="pwdRules" ref="pwdRef" label-position="top">
        <el-form-item label="旧密码" prop="oldPassword">
          <el-input v-model="pwdForm.oldPassword" type="password" show-password />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="pwdForm.newPassword" type="password" show-password />
        </el-form-item>

        <el-form-item label="确认新密码" prop="confirmPassword">
          <el-input v-model="pwdForm.confirmPassword" type="password" show-password />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="pwdDialog = false">取消</el-button>
        <el-button type="primary" @click="submitPassword" :loading="savingPwd">
          确认修改
        </el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { ElMessage } from "element-plus";
import { apiMe, apiUploadAvatarFile, apiUpdateMe, apiUpdatePassword } from "../api/user";
import { useRouter } from "vue-router";

const router = useRouter();

const goBack = () => {
  router.back();
};

const profile = reactive({
  id: null,
  username: "",
  nickname: "",
  role: "user",
  avatar: "" // url
});

const edit = reactive({
  nickname: ""
});

const avatarUrl = computed(() => profile.avatar || "");
const avatarText = computed(() => {
  const name = profile.nickname || profile.username || "U";
  return name.slice(0, 2).toUpperCase();
});

const savingNick = ref(false);

// 模拟加载用户信息：你后面换成 apiGetMe()
const loadProfile = async () => {
  try {
    const { data } = await apiMe();

    profile.id = data.id;
    profile.username = data.username;
    profile.nickname = data.nickname || "";
    profile.role = data.role || "user";
    profile.avatar = data.avatar || "";

    edit.nickname = profile.nickname;

    // ⭐ 同步到 localStorage（给右上角、layout 用）
    localStorage.setItem("username", profile.username);
    localStorage.setItem("nickname", profile.nickname);
    localStorage.setItem("avatar", profile.avatar);
  } catch (e) {
    ElMessage.error("加载用户信息失败，请重新登录");
  }
};

const saveNickname = async () => {
  const nick = edit.nickname.trim();
  if (!nick) return ElMessage.warning("昵称不能为空");

  savingNick.value = true;
  try {
    await apiUpdateMe({ nickname: nick }); // ✅ 真正同步到后端

    profile.nickname = nick; // ✅ 本地同步显示
    localStorage.setItem("nickname", nick);

    ElMessage.success("昵称已更新");
  } catch (e) {
    ElMessage.error("更新失败：" + (e?.response?.data?.message || "请检查后端接口"));
  } finally {
    savingNick.value = false;
  }
};

/** 头像上传 */
const beforeUpload = (file) => {
  const okType = ["image/png", "image/jpeg"].includes(file.type);
  if (!okType) ElMessage.error("仅支持 PNG/JPG");
  const okSize = file.size / 1024 / 1024 < 1;
  if (!okSize) ElMessage.error("图片大小需小于 1MB");
  return okType && okSize;
};

const mockUpload = async (req) => {
  try {
    const { data } = await apiUploadAvatarFile(req.file);

    profile.avatar = data.avatar || "";
    localStorage.setItem("avatar", profile.avatar);

    ElMessage.success("头像已更新");
  } catch (e) {
    ElMessage.error("上传失败：请检查 /api/me/avatar/file");
  }
};

/** 修改密码 */
const pwdDialog = ref(false);
const savingPwd = ref(false);
const pwdRef = ref();

const pwdForm = reactive({
  oldPassword: "",
  newPassword: "",
  confirmPassword: ""
});

const pwdRules = {
  oldPassword: [{ required: true, message: "请输入旧密码", trigger: "blur" }],
  newPassword: [
    { required: true, message: "请输入新密码", trigger: "blur" },
    { min: 3, message: "新密码至少 3 位", trigger: "blur" }
  ],
  confirmPassword: [
    { required: true, message: "请确认新密码", trigger: "blur" },
    {
      validator: (_, val, cb) => {
        if (val !== pwdForm.newPassword) cb(new Error("两次输入的新密码不一致"));
        else cb();
      },
      trigger: "blur"
    }
  ]
};

const openPwdDialog = () => {
  pwdForm.oldPassword = "";
  pwdForm.newPassword = "";
  pwdForm.confirmPassword = "";
  pwdDialog.value = true;
};

const submitPassword = async () => {
  await pwdRef.value.validate();
  savingPwd.value = true;
  try {
    const payload = {
      oldPassword: pwdForm.oldPassword,
      newPassword: pwdForm.newPassword
    };
    // 调用后端修改密码接口
    const response = await apiUpdatePassword(payload);

    ElMessage.success("密码修改成功");
    pwdDialog.value = false;
  } catch (e) {
    ElMessage.error("修改失败：" + (e?.response?.data?.message || "旧密码错误"));
  } finally {
    savingPwd.value = false;
  }
};

onMounted(loadProfile);
</script>

<style scoped>
.profile-card {
  max-width: 980px;
  margin: 0 auto;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.title {
  font-weight: 800;
  font-size: 16px;
}
.body {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 18px;
  align-items: start;
}
.left {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}
.avatar-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}
.tip {
  font-size: 12px;
  color: #666;
}
.right {
  width: 100%;
}
.row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace;
}
.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}
.back-btn {
  border: 1px solid #00e5ff;
  border-radius: 6px;
  padding: 4px 10px;
}

.back-btn:hover {
  background-color: rgba(0, 229, 255, 0.1);
}
</style>
