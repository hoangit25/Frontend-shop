import { Link } from "react-router-dom";
import { Home, User as UserIcon } from "lucide-react";
import { useTranslation } from "react-i18next";
import { useAuthStore } from "../../store/auth-store";

const Header = () => {
  const { t } = useTranslation("common");
  const user = useAuthStore((state) => state.user);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between bg-white px-4 text-black shadow-sm sm:px-8">
      <div className="flex items-center gap-3">
        <h1 className="text-base font-semibold sm:text-lg">
          {t("userLayout.myAccount")}
        </h1>
      </div>

      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex items-center gap-1.5 rounded-md bg-white/10 px-3 py-1.5 text-xs font-medium text-black transition hover:bg-black/20 sm:text-sm"
        >
          <Home size={16} />
          <span>{t("userLayout.backToHome")}</span>
        </Link>

        <div className="flex items-center gap-2.5 border-l border-white/20 pl-4">
          {user?.avatar ? (
            <img
              src={user.avatar}
              alt="Avatar"
              className="h-8 w-8 rounded-full border border-white/30 object-cover"
            />
          ) : (
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black/20 text-black">
              <UserIcon size={16} />
            </div>
          )}
          <span className="hidden text-sm font-medium sm:inline max-w-[140px] truncate">
            {user?.fullName || user?.email || t("userLayout.defaultUser")}
          </span>
        </div>
      </div>
    </header>
  );
};

export default Header;
