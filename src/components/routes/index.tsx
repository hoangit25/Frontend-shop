// src/components/routes/index.tsx
import { createBrowserRouter } from "react-router-dom";
import { useTranslation } from "react-i18next";
import GuestRoute from "./guestRoute";
import ProtectedRoute from "./protectedRoute";
import LayoutDefault from "../layouts/layout-default";

// Import các trang
import LoginPage from "../pages/auth/login";
import HomePage from "../pages/home/index";
import RegisterPage from "../pages/auth/register";
import ForgotPassword from "../pages/auth/forgotPassword/index";
import ProductsPage from "../pages/products/ProductsPage";
import ProductDetail from "../pages/products/item";
import CartPage from "../pages/cart/index";
import CheckoutPage from "../pages/cart/checkout";
import PaymentReturnPage from "../pages/checkout/payment-return";
import OrderDetailPage from "../pages/order/order-detail";
import InformationUserLayoutDefault from "../layouts/information-user-default";
import ProfilePage from "../pages/user/index";
import OrderListUserId from "../pages/order/order-list-userId";
import ChangePassword from "../pages/auth/change-password/index"
import HelpLayoutDefault from "../layouts/help";
import SupportSection from "../pages/help/index"
import  ChatDashboard  from "../pages/help/chat-help";
import CreateSupportTicketPage from "../pages/help/create-ticket";
import MySupportPage from "../pages/help/my-support";
import TicketDetailPage from "../pages/help/ticket-detail";
import ContactPage from "../pages/help/contact"

export const router = createBrowserRouter([
  // -------------------------------------------------------------
  // 1. PUBLIC ROUTES: Ai cũng xem được (không cần guard)
  // -------------------------------------------------------------
  {
    path: "/",
    element: <LayoutDefault />,
    children: [
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "products",
        element: <ProductsPage />,
      },
      {
        path: "category/:slug",
        element: <ProductsPage />,
      },
      {
        path: "/product-detail/:id",
        element: <ProductDetail />,
      },
      {
        path: "/cart",
        element: <CartPage />,
      },
      {
        path: "/checkout/payment-return",
        element: <PaymentReturnPage />,
      },
    ],
  },

  // -------------------------------------------------------------
  // 2. GUEST ONLY ROUTES: Chỉ người CHƯA đăng nhập mới vào được
  // -------------------------------------------------------------
  {
    element: <GuestRoute />,
    children: [
      {
        path: "/login",
        element: <LoginPage />,
      },
      {
        path: "/register",
        element: <RegisterPage />,
      },
      {
        path: "/forgot-password",
        element: <ForgotPassword />,
      },
    ],
  },

  // -------------------------------------------------------------
  // 3. PROTECTED ROUTES: Cần đăng nhập
  // -------------------------------------------------------------
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "/checkout",
        element: <CheckoutPage />,
      },
      {
        element: <InformationUserLayoutDefault />,
        children: [
          {
            path: "/profile",
            element: <ProfilePage />,
          },
          {
            path: "/orders",
            element: <OrderListUserId />,
          },
          {
            path: "/change-password",
            element: <ChangePassword />
          },
          {
            path: "/orders/:id",
            element: <OrderDetailPage />,
          }
        ],
      },
      {
        path:"/help",
        element: <HelpLayoutDefault />,
        children: [
          {
            index: true,
            element: <SupportSection/>
          },
          {
            path: "contact",
            element: <CreateSupportTicketPage />
          }
        ]
      },
      {
        path:"/contact-information",
        element:<ContactPage/>
      },
      {
        path: "/account/support",
        element: <MySupportPage />
      },
      {
        path: "/account/support/:id",
        element: <TicketDetailPage />
      },
      {
        path:"/chat",
        element:<ChatDashboard/>
      }
    ],
  },

  // -------------------------------------------------------------
  // 4. ROUTE 404 (Nếu không khớp trang nào)
  // -------------------------------------------------------------
  {
    path: "*",
    element: <NotFoundFallback />,
  },
]);

function NotFoundFallback() {
  const { t } = useTranslation("common");
  return <div>{t("notFound")}</div>;
}
