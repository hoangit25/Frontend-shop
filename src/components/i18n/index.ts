import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import viCommon from "./locales/vi/common.json";
import enCommon from "./locales/en/common.json";

import viAuth from "./locales/vi/auth.json";
import enAuth from "./locales/en/auth.json";

import viProducts from "./locales/vi/products.json";
import enProducts from "./locales/en/products.json";

import viCart from "./locales/vi/cart.json";
import enCart from "./locales/en/cart.json";

import viOrders from "./locales/vi/orders.json";
import enOrders from "./locales/en/orders.json";

import viHelp from "./locales/vi/help.json";
import enHelp from "./locales/en/help.json";

import viUser from "./locales/vi/user.json";
import enUser from "./locales/en/user.json";

const savedLanguage = localStorage.getItem("language") || "vi";

i18n.use(initReactI18next).init({
  resources: {
    vi: {
      common: viCommon,
      auth: viAuth,
      products: viProducts,
      cart: viCart,
      orders: viOrders,
      help: viHelp,
      user: viUser,
    },
    en: {
      common: enCommon,
      auth: enAuth,
      products: enProducts,
      cart: enCart,
      orders: enOrders,
      help: enHelp,
      user: enUser,
    },
  },
  lng: savedLanguage,
  fallbackLng: "vi",
  defaultNS: "common",
  ns: ["common", "auth", "products", "cart", "orders", "help", "user"],
  interpolation: {
    escapeValue: false,
  },
});

if (typeof document !== "undefined") {
  document.documentElement.lang = savedLanguage;
  i18n.on("languageChanged", (lng) => {
    document.documentElement.lang = lng;
  });
}

export default i18n;
