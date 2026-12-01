import { useTranslation } from "react-i18next";

export default function LanguageSwitcher() {
  const { t, i18n } = useTranslation("common");

  const changeLanguage = (lang: "vi" | "en") => {
    i18n.changeLanguage(lang);
    localStorage.setItem("language", lang);
  };

  const isVi = i18n.resolvedLanguage?.startsWith("vi");

  return (
    <div className="relative group py-2">
      <span className="flex items-center gap-1 cursor-pointer">
        <i className="fas fa-globe" />
        {isVi ? t("navbar.vietnamese") : t("navbar.english")}
        <i className="fas fa-chevron-down text-[10px] ml-1" />
      </span>

      {/* Dropdown */}
      <div className="absolute right-0 top-full pt-1 hidden group-hover:block z-50">
        <div className="bg-white text-gray-700 rounded-md shadow-lg border border-gray-200 min-w-[160px] overflow-hidden">
          <button
            type="button"
            onClick={() => changeLanguage("vi")}
            className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors ${
              isVi ? "bg-gray-50 font-semibold" : ""
            }`}
          >
            🇻🇳 {t("navbar.vietnamese")}
          </button>

          <button
            type="button"
            onClick={() => changeLanguage("en")}
            className={`w-full text-left px-4 py-2.5 hover:bg-gray-100 transition-colors ${
              !isVi ? "bg-gray-50 font-semibold" : ""
            }`}
          >
          
          🇬🇧 {t("navbar.english")}
          </button>
        </div>
      </div>
    </div>
  );
}
