
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/auth-store";
import { http } from "../utils/axios-config";
import { useCart } from "../hooks/cart";
import LanguageSwitcher from "../utils/LanguageSwitcher";

export default function Navbar() {
  const navigate = useNavigate();
  const { t } = useTranslation("common");


  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const clearAuth = useAuthStore((state) => state.clearAuth);
  const { totalQuantity } = useCart();

  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const isLoggedIn = Boolean(accessToken && user);

  const handleProfileNavigation = () => {
    if (isLoggedIn) {
      navigate("/profile");
    } else {
      navigate("/login", { state: { from: { pathname: "/profile" } } });
    }
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);

    try {
      const refreshToken = localStorage.getItem("refresh_token");
      await http.post(
        "/auth/logout",
        refreshToken ? { refreshToken } : undefined
      );
    } catch {
      // End local session even if server logout fails.
    } finally {
      clearAuth();
      setIsLoggingOut(false);
      navigate("/login", { replace: true });
    }
  };

  return (
    <header className="shop-orange text-white">
      <div className="container mx-auto px-3 sm:px-4">

        {/* Top navigation - Desktop */}
        <div className="hidden md:flex justify-between items-center py-2 text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <span>{t("followUsOn")}</span>
              <i className="fab fa-facebook" />
              <i className="fab fa-instagram" />
            </div>
          </div>

          <div className="flex items-center gap-4">
            <NavLink to="/help">
              <i className="far fa-question-circle mr-1" />
              {t("help")}
            </NavLink>

            {/* Language Switcher */}
            <LanguageSwitcher />

            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={handleProfileNavigation}
                  className="font-bold truncate max-w-36 hover:underline flex items-center bg-transparent border-none text-white cursor-pointer p-0 text-xs"
                  title={t("navbar.profileTitle")}
                >
                  <i className="far fa-user mr-1" />
                  <span className="truncate">
                    {user?.fullName || t("account")}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={isLoggingOut}
                  className="font-bold hover:opacity-80"
                >
                  {isLoggingOut ? t("loggingOut") : t("logout")}
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={handleProfileNavigation}
                  className="font-bold hover:underline flex items-center gap-1 bg-transparent border-none text-white cursor-pointer p-0 text-xs opacity-90 hover:opacity-100"
                  title={t("navbar.loginTitle")}
                >
                  <i className="far fa-user mr-1" />
                  <span>{t("account")}</span>
                </button>
                <span className="opacity-30">|</span>
                <NavLink to="/register" className="font-bold">
                  {t("signUp")}
                </NavLink>
                <NavLink to="/login" className="font-bold">
                  {t("login")}
                </NavLink>
              </>
            )}
          </div>
        </div>

        {/* Main navigation */}
        <div className="flex flex-wrap items-center gap-3 py-3 sm:py-4">

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
          >
            <i className="fas fa-shopping-bag text-2xl sm:text-3xl lg:text-4xl" />
            <span className="text-2xl sm:text-3xl font-bold tracking-tight">
              Shop
            </span>
          </Link>

          {/* Search */}
          <div className="order-3 sm:order-none w-full sm:flex-1 min-w-0">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const input = e.currentTarget.elements.namedItem(
                  "keyword"
                ) as HTMLInputElement;
                navigate(`/products?keyword=${encodeURIComponent(input.value)}`);
              }}
              className="bg-white p-1 rounded-md flex items-center shadow-sm"
            >
              <input
                name="keyword"
                type="search"
                placeholder={t("navbar.searchPlaceholder")}
                className="flex-1 min-w-0 px-3 py-2 text-black outline-none text-xs sm:text-sm"
              />

              <button
                type="submit"
                aria-label={t("navbar.searchAria")}
                className="shop-orange px-4 sm:px-6 py-2 rounded-sm"
              >
                <i className="fas fa-search" />
              </button>
            </form>
          </div>

          {/* Cart with live Badge */}
          <Link
            to="/cart"
            aria-label={t("navbar.cartAria")}
            className="relative ml-auto sm:ml-0 px-2 sm:px-4 flex items-center hover:opacity-90 transition-opacity"
          >
            <i className="fas fa-shopping-cart text-xl sm:text-2xl" />
            {totalQuantity > 0 && (
              <span className="absolute -top-1.5 right-0 sm:right-1 bg-white text-orange-600 font-bold text-[10px] sm:text-xs rounded-full h-4 sm:h-5 min-w-[16px] sm:min-w-[20px] px-1 flex items-center justify-center shadow-md border border-orange-200">
                {totalQuantity > 99 ? "99+" : totalQuantity}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile account navigation */}
        <div className="md:hidden flex items-center justify-between pb-3 text-xs">
          {isLoggedIn ? (
            <>
              <button
                type="button"
                onClick={handleProfileNavigation}
                className="truncate max-w-[60%] hover:underline flex items-center gap-1 text-white bg-transparent border-none p-0 text-xs font-medium cursor-pointer"
              >
                <i className="far fa-user mr-1" />
                <span className="truncate">{user?.fullName || t("account")}</span>
              </button>

              <button
                onClick={handleLogout}
                disabled={isLoggingOut}
                className="font-bold"
              >
                {isLoggingOut ? t("loggingOut") : t("logout")}
              </button>
            </>
          ) : (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handleProfileNavigation}
                className="hover:underline flex items-center gap-1 text-white bg-transparent border-none p-0 text-xs font-medium cursor-pointer"
              >
                <i className="far fa-user mr-1" />
                <span>{t("account")}</span>
              </button>
              <NavLink to="/register">{t("signUp")}</NavLink>
              <NavLink to="/login">{t("login")}</NavLink>
            </div>
          )}
        </div>

      </div>
    </header>
  );
}
