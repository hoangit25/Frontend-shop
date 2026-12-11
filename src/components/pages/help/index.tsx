import {
  Mail,
  MessageCircle,
  AlertTriangle,
} from "lucide-react";
import { useTranslation } from "react-i18next";

import SupportCard from "./cart-help";

const SupportSection = () => {
  const { t } = useTranslation("help");
  return (
    <section className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12">

      <h2 className="text-xl sm:text-2xl font-bold mb-6 lg:mb-8">
        {t("section.title")}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">

        {/* Contact Us */}
        <SupportCard
          icon={<Mail size={22} />}
          title={t("section.ticketTitle")}
          to="/help/contact"
        >
          <p className="mb-3">
            {t("section.ticketDesc")}
          </p>

          <span className="text-brand-600 font-medium">
            {t("section.ticketAction")}
          </span>
        </SupportCard>

        {/* Live Chat */}
        <SupportCard
          icon={<MessageCircle size={22} />}
          title={t("section.chatTitle")}
          to="/chat"
        >
          <p className="mb-3">
            {t("section.chatDesc")}
          </p>

          <span className="text-brand-600 font-medium">
            {t("section.chatAction")}
          </span>
        </SupportCard>

        {/* My Support */}
        <SupportCard
          icon={<AlertTriangle size={22} />}
          title={t("section.mySupportTitle")}
          to="/account/support"
        >
          <p className="mb-3">
            {t("section.mySupportDesc")}
          </p>

          <span className="text-brand-600 font-medium">
            {t("section.mySupportAction")}
          </span>
        </SupportCard>

      </div>
    </section>
  );
};

export default SupportSection;