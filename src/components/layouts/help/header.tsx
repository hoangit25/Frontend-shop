
import { Headset } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

export default function Header() {
  const { t } = useTranslation("help");
  return (
    <header className="flex items-center justify-between bg-white px-4 py-4 sm:px-6 md:px-12 lg:px-20">

      {/* Help & Support Logo */}
      <Link
        to="/account/support"
        className="group flex shrink-0 items-center gap-3"
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-500 transition-all duration-200 group-hover:bg-brand-500 group-hover:text-white">
          <Headset size={25} strokeWidth={2} />
        </div>

        <div className="flex flex-col">
          <span className="text-base font-bold leading-tight text-gray-900 transition-colors group-hover:text-brand-600 sm:text-lg">
            {t("layout.title")}
          </span>

          <span className="mt-0.5 hidden text-xs text-gray-500 sm:block">
            {t("layout.subtitle")}
          </span>
        </div>
      </Link>

      {/* Navigation */}
      <nav className="hidden items-center space-x-5 text-sm font-medium text-gray-700 md:flex lg:space-x-8">
        <Link
          to="/"
          className="transition-colors hover:text-brand-600"
        >
          {t("layout.home")}
        </Link>

        <Link
          to="/orders"
          className="transition-colors hover:text-brand-600"
        >
          {t("layout.myOrder")}
        </Link>
        
        <Link
          to="/contact-information"
          className="transition-colors hover:text-brand-600"
        >
          {t("layout.contact")}
        </Link>
      </nav>

    </header>
  );
}
