import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  UserRound,
  Lock,
  FileText,
  LogOut,
  ShoppingBag,
} from "lucide-react";
import { authService } from "../../api/auth/auth-service";

const Sidebar = () => {
  const { t } = useTranslation("common");

  const handleLogout = async () => {
    try {
      await authService.logout();
    } catch {
      // Continue client logout even if server fails
    } finally {
      // Xóa localStorage trực tiếp, KHÔNG gọi clearAuth()
      // vì clearAuth() trigger Zustand set() → React re-render
      // → ProtectedRoute redirect /login trước khi navigate kịp chạy
      localStorage.removeItem("is_login");
      localStorage.removeItem("auth_user");
      localStorage.removeItem("refresh_token");
      // Hard navigate reload trang, Zustand reset tự nhiên
      window.location.replace("/login");
    }
  };

  const menuItems = [
    {
      title: t("userLayout.profile"),
      path: "/profile",
      icon: UserRound,
    },
    {
      title: t("userLayout.changePassword"),
      path: "/change-password",
      icon: Lock,
    }
  ];

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-gray-200 bg-white">
      {/* Logo */}
      <Link
        to="/"
        className="flex h-20 items-center gap-2 px-6 transition hover:opacity-85"
      >
        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-orange-600 text-white shadow-sm">
          <ShoppingBag size={20} />
        </div>

        <span className="text-2xl font-bold tracking-tight text-black">
          {t("userLayout.accountTitle")}
        </span>
      </Link>

      {/* Menu */}
      <div className="mt-2 flex-1">
        <div className="bg-gray-100 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-500">
          {t("userLayout.myAccount")}
        </div>

        <nav className="mt-1 space-y-0.5">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 border-l-4 px-6 py-3 text-sm font-medium transition-colors ${isActive
                    ? "border-green-600 bg-green-50 text-green-700"
                    : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
                  }`
                }
              >
                <Icon size={18} />
                <span>{item.title}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Orders */}
        <div className="mt-4 bg-gray-100 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-gray-500">
          {t("userLayout.myOrders")}
        </div>

        <nav className="mt-1">
          <NavLink
            to="/orders"
            className={({ isActive }) =>
              `flex items-center gap-3 border-l-4 px-6 py-3 text-sm font-medium transition-colors ${isActive
                ? "border-green-600 bg-green-50 text-green-700"
                : "border-transparent text-gray-600 hover:bg-gray-50 hover:text-gray-900"
              }`
            }
          >
            <FileText size={18} />
            <span>{t("userLayout.orderHistory")}</span>
          </NavLink>
        </nav>
      </div>

      {/* Logout */}
      <div className="border-t border-gray-100 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-gray-600 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut size={18} />
          <span>{t("userLayout.logout")}</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
