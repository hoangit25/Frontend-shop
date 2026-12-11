import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

interface SupportCardProps {
  icon: React.ReactNode;
  title: string;
  children: React.ReactNode;
  to: string;
}

const SupportCard = ({
  icon,
  title,
  children,
  to,
}: SupportCardProps) => {
  const { t } = useTranslation("help");
  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden flex flex-col shadow-sm hover:shadow-md transition-all duration-300 h-full">

      {/* Header */}
      <div className="flex items-center justify-between gap-3 p-4 border-b border-gray-100 group">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-brand-500 shrink-0">
            {icon}
          </span>

          <span className="font-semibold text-base lg:text-lg">
            {title}
          </span>
        </div>

        <Link
          to={to}
          aria-label={t("section.goToAria", { title })}
          className="p-2 -mr-2 rounded-full hover:bg-gray-100 transition-colors shrink-0"
        >
          <ChevronRight
            size={18}
            className="text-gray-400 transition-transform group-hover:translate-x-1"
          />
        </Link>
      </div>

      {/* Content */}
      <div className="p-4 lg:p-5 text-gray-700 flex-grow text-sm leading-relaxed flex flex-col">
        <div className="flex-grow">
          {children}
        </div>
      </div>

    </div>
  );
};

export default SupportCard;