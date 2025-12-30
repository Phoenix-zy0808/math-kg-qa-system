import request from "./request";

/** 获取当前登录用户信息 */
export const apiMe = () => request.get("/api/me");

/** 更新个人信息（改昵称） */
export const apiUpdateMe = (payload) => request.put("/api/me", payload);

/** 上传头像文件（multipart/form-data） */
export const apiUploadAvatarFile = (file) => {
  const formData = new FormData();
  formData.append("file", file);
  return request.put("/api/me/avatar/file", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      "Authorization": `Bearer ${localStorage.getItem("token")}`  // 添加授权头
    }
  });
};

/** 修改密码 */
export const apiUpdatePassword = (payload) => request.put("/api/me/password", payload);

/** 直接设置头像URL */
export const apiUpdateAvatarUrl = (payload) => request.put("/api/me/avatar", payload);
