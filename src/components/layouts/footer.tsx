import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const Footer: React.FC = () => {
  const { t } = useTranslation('common');
  return (
    <footer className="w-full bg-[#e64a19] text-white py-12 px-6 md:px-16 mt-auto border-t border-orange-700">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 pl-0 md:pl-32">
        {/* Column 1: Customer Services */}
        <div className="flex flex-col space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {t('footer.customerServices')}
            </h3>
            <div className="w-8 h-[2px] bg-orange-300 mb-4"></div>
          </div>

          <p className="text-sm text-orange-100 leading-relaxed max-w-xs">
            {t('footer.description')}
          </p>

          <div className="pt-2">
            <span className="text-xs font-semibold tracking-wider text-orange-200 uppercase block mb-1">
              {t('footer.location')}
            </span>
            <p className="text-sm text-white">
              {t('footer.address')}
            </p>
          </div>
        </div>

        {/* Column 2: Our Shop */}
        <div className="flex flex-col space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {t('footer.ourShop')}
            </h3>
            <div className="w-8 h-[2px] bg-orange-300 mb-4"></div>
          </div>

          <ul className="space-y-2.5 text-sm text-orange-100">
            <li>
              <Link
                to="/shop/wooden-chair"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.woodenChair')}
              </Link>
            </li>
            <li>
              <Link
                to="/shop/plastic-table"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.plasticTable')}
              </Link>
            </li>
            <li>
              <Link
                to="/shop/pendent-light"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.pendentLight')}
              </Link>
            </li>
            <li>
              <Link
                to="/shop/bottel"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.bottle')}
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Useful Link */}
        <div className="flex flex-col space-y-4">
          <div>
            <h3 className="text-lg font-semibold text-white mb-2">
              {t('footer.usefulLinks')}
            </h3>
            <div className="w-8 h-[2px] bg-orange-300 mb-4"></div>
          </div>

          <ul className="space-y-2.5 text-sm text-orange-100">
            <li>
              <Link
                to="/contact-information"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.aboutUs')}
              </Link>
            </li>
            <li>
              <Link
                to="/terms"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.termOfService')}
              </Link>
            </li>
            <li>
              <Link
                to="/privacy"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.privacyPolicy')}
              </Link>
            </li>
            <li>
              <Link
                to="/shipping"
                className="hover:text-white hover:underline transition-colors"
              >
                {t('footer.shipping')}
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
};

export default Footer;