
import {
  Phone,
  Mail,
  MapPin,
  ChevronRight,
  ArrowLeft,
} from "lucide-react";

import { useNavigate, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const ContactPage = () => {
  const { t } = useTranslation("help");
  const navigate = useNavigate();

  const contactInfo = {
    phone: "1-800-FOXTURE",
    email: "contact@foxture.com",
    address: "123 Main Street, Los Angeles, CA 90001",
  };

  const mapUrl =
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3725.811200014898!2d105.84573277371355!3d20.960095790136297!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3135adb9218c6b6f%3A0xfce27a8093bf909!2zVG_DoCBBNi1LVFggU2luaCBWacOqbiBQaMOhcCBWw6Ju!5e0!3m2!1svi!2s!4v1796038397163!5m2!1svi!2s";

  const directionUrl =
    "https://www.google.com/maps/dir/?api=1&destination=123+Main+Street,+Los+Angeles,+CA+90001";

  return (
    <div className="min-h-screen bg-white">
      {/* Page Header */}
      <section className="relative flex min-h-[140px] flex-col items-center justify-center bg-[#f9f4f4] px-4 py-8">

        {/* Back Button */}
        <button
          type="button"
          onClick={() => navigate(-1)}
          aria-label={t("contact.backAria")}
          className="
            absolute left-4 top-1/2
            flex size-10 -translate-y-1/2
            items-center justify-center
            rounded-full
            border border-gray-200
            bg-white
            text-gray-700
            shadow-sm
            transition-all duration-200
            hover:border-brand-500
            hover:bg-brand-500
            hover:text-white
            hover:shadow-md
            active:scale-95
            sm:left-8
            md:left-12
            lg:left-16
          "
        >
          <ArrowLeft size={19} strokeWidth={1.8} />
        </button>

        {/* Title */}
        <h1 className="text-2xl font-medium uppercase tracking-wide text-gray-800 sm:text-3xl">
          {t("contact.title")}
        </h1>

        {/* Breadcrumb */}
        <div className="mt-3 flex items-center gap-2 text-xs text-gray-500">
          <Link
            to="/"
            className="transition-colors hover:text-brand-600"
          >
            {t("contact.home")}
          </Link>

          <ChevronRight size={13} />

          <span className="text-gray-700">
            {t("contact.breadcrumb")}
          </span>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">

        {/* Information Introduction */}
        <section className="mb-7 border-b border-gray-100 pb-6">
          <h2 className="mb-5 text-base font-semibold italic text-gray-800">
            {t("contact.infoTitle")}
          </h2>

          <p className="max-w-4xl text-sm leading-6 text-gray-500">
            {t("contact.infoDesc")}
          </p>
        </section>

        {/* Contact Content */}
        <section className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6 lg:gap-8">

          {/* Google Maps */}
          <div className="w-full overflow-hidden rounded-sm border border-gray-100 bg-gray-50">
            <div className="aspect-square w-full">
              <iframe
                title={t("contact.mapTitle")}
                src={mapUrl}
                className="h-full w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {/* Contact Information */}
          <div className="flex flex-col justify-between">

            <div>
              <h2 className="mb-7 text-2xl font-medium text-gray-800 sm:text-3xl">
                {t("contact.reachUs")}
              </h2>

              <div className="space-y-6">

                {/* Hotline */}
                <div className="flex items-start gap-3">
                  <Phone
                    size={26}
                    strokeWidth={1.7}
                    className="mt-0.5 shrink-0 text-gray-900"
                  />

                  <div>
                    <h3 className="mb-1 text-lg font-medium text-gray-900">
                      {t("contact.hotline")}
                    </h3>

                    <a
                      href="tel:18003698287"
                      className="text-base text-gray-800 underline underline-offset-2 transition-colors hover:text-brand-600"
                    >
                      {contactInfo.phone}
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start gap-3">
                  <Mail
                    size={26}
                    strokeWidth={1.7}
                    className="mt-0.5 shrink-0 text-gray-900"
                  />

                  <div>
                    <h3 className="mb-1 text-lg font-medium text-gray-900">
                      {t("contact.email")}
                    </h3>

                    <a
                      href={`mailto:${contactInfo.email}`}
                      className="break-all text-base text-gray-800 underline underline-offset-2 transition-colors hover:text-brand-600"
                    >
                      {contactInfo.email}
                    </a>
                  </div>
                </div>

                {/* Address */}
                <div className="flex items-start gap-3">
                  <MapPin
                    size={27}
                    strokeWidth={1.7}
                    className="mt-0.5 shrink-0 text-gray-900"
                  />

                  <div>
                    <h3 className="mb-1 text-lg font-medium text-gray-900">
                      {t("contact.address")}
                    </h3>

                    <a
                      href={directionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-base leading-6 text-gray-800 transition-colors hover:text-brand-600"
                    >
                      {contactInfo.address}
                    </a>
                  </div>
                </div>

              </div>
            </div>

            {/* Bottom Action */}
            <div className="mt-10">

              <label className="mb-5 flex cursor-pointer items-start gap-2 text-xs leading-5 text-gray-500">
                <input
                  type="checkbox"
                  className="mt-0.5 size-3.5 shrink-0 accent-brand-500"
                />

                <span>
                  {t("contact.agreeTerms")}
                </span>
              </label>

              <a
                href={directionUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  inline-flex min-h-11
                  items-center justify-center
                  bg-brand-500 px-8 py-3
                  text-xs font-medium uppercase tracking-wide
                  text-white
                  transition-colors duration-200
                  hover:bg-brand-600
                "
              >
                {t("contact.getDirections")}
              </a>

            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default ContactPage;
