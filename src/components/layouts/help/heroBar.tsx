import { useTranslation } from "react-i18next";

export default function Hero() {
  const { t } = useTranslation("help");
  return (
    <section className="h-[260px] md:h-[320px] bg-gradient-to-br from-brand-600 via-brand-500 to-brand-400 flex flex-col items-center justify-center text-white px-4">
      <h1 className="text-3xl md:text-4xl font-bold text-center">
        {t("layout.heroTitle")}
      </h1>

      <p className="mt-4 text-sm md:text-base text-white/85 text-center max-w-xl">
        {t("layout.heroSubtitle")}
      </p>
    </section>
  );
};
