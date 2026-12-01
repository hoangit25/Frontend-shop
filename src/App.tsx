// src/App.tsx
import { useEffect, useRef } from "react";
import { RouterProvider } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { readStoredUser, useAuthStore } from "./components/store/auth-store";
import { http } from "./components/utils/axios-config";
import { router } from "./components/routes/index"; // Router của bạn
import { refreshAccessToken } from "./components/utils/request-promise"
import { useVisitorTracker } from "./components/hooks/user/useVisitorTracker";
import "../src/components/i18n"
export default function App() {
  const { t } = useTranslation("common");
  useVisitorTracker();
  const isInitialized = useAuthStore((state) => state.isInitialized);
  const setAccessToken = useAuthStore((state) => state.setAccessToken);
  const setUser = useAuthStore((state) => state.setUser);
  const setInitialized = useAuthStore((state) => state.setInitialized);
  const clearAuth = useAuthStore((state) => state.clearAuth);

  const hasInitializedRef = useRef(false);
  useEffect(() => {
    if (hasInitializedRef.current) return;
    hasInitializedRef.current = true;

    const initAuth = async () => {
      try {
        const isLogin = localStorage.getItem('is_login')
        if (!isLogin) {
          return;
        }
        // Gọi API ngầm đến backend lấy accessToken mới từ refreshToken trong cookie
        const accessToken = await refreshAccessToken();
        setAccessToken(accessToken);

        const storedUser = readStoredUser();
        if (storedUser) {
          setUser(storedUser);
        }

        try {
          const profile = await http
            .get<{
              data: {
                _id?: string;
                id?: string;
                fullName?: string;
                email?: string;
                phone?: string;
                avatar?: string;
              };
            }>("/auth/profile")
            .catch(() =>
              http.get<{
                data: {
                  _id?: string;
                  id?: string;
                  fullName?: string;
                  email?: string;
                  phone?: string;
                  avatar?: string;
                };
              }>("/user/me")
            );

          const profileUser = profile?.data?.data;
          if (profileUser) {
            const email = profileUser.email?.trim() || storedUser?.email || "";
            const fullName = profileUser.fullName?.trim() || email;
            if (fullName || email) {
              setUser({
                _id: profileUser._id || profileUser.id || storedUser?._id || "",
                id: profileUser._id || profileUser.id || storedUser?.id || "",
                fullName,
                email,
                phone: profileUser.phone || storedUser?.phone || "",
                avatar: profileUser.avatar || storedUser?.avatar || "",
              });
            }
          }
        } catch {
          if (!storedUser) {
            setUser({ fullName: "User", email: "" });
          }
        }
      } catch (err: any) {
        // Chỉ xóa phiên đăng nhập khi server xác nhận token không hợp lệ / hết hạn (401/403)
        // Tránh xóa mất localStorage khi lỗi mạng tạm thời hoặc 5xx sau khi redirect
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          clearAuth();
        } else {
          const storedUser = readStoredUser();
          if (storedUser) {
            setUser(storedUser);
          }
        }
      } finally {
        // Dù thành công hay thất bại, đánh dấu đã kiểm tra xong
        setInitialized(true);
      }
    };

    initAuth();
  }, [setAccessToken, setUser, setInitialized, clearAuth]);

  // 1. Khi đang kiểm tra cookie ngầm: Hiện màn hình chờ (tránh chớp nháy giao diện)
  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-50">
        <div className="text-sm font-medium text-gray-500 animate-pulse">
          {t("appLoading")}
        </div>
      </div>
    );
  }

  // 2. Sau khi đã kiểm tra xong: Render toàn bộ hệ thống Routes
  return <RouterProvider router={router} />;
}