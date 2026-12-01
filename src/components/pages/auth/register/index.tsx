import axios from "axios";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { http } from "../../../utils/axios-config";

const RegisterPage = () => {
  const { t } = useTranslation("auth");
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Xóa thông báo lỗi khi người dùng bắt đầu gõ lại
    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");

    const { fullName, email, password } = formData;

    // 1. Kiểm tra validation cơ bản phía client
    if (!fullName.trim() || !email.trim() || !password) {
      setErrorMessage(t("register.missingFields"));
      return;
    }

    if (fullName.trim().length < 2) {
      setErrorMessage(t("register.fullNameMin"));
      return;
    }

    // Backend regex: ít nhất 1 chữ hoa, 1 chữ thường, 1 số, 1 ký tự đặc biệt, độ dài 6-20 ký tự
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,20}$/;
    if (!passwordRegex.test(password)) {
      setErrorMessage(t("register.passwordInvalid"));
      return;
    }

    setIsSubmitting(true);

    try {
      // 2. Gọi API đăng ký user mới bên backend
      await http.post("/auth/register", {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      setSuccessMessage(t("register.success"));

      // 3. Chuyển hướng sang trang Login sau 1.5 giây (giữ lại location.state nếu có)
      setTimeout(() => {
        navigate("/login", { state: location.state, replace: true });
      }, 1500);
    } catch (error) {
      const apiMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;

      setErrorMessage(apiMessage || t("register.failed"));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex w-full min-h-screen">
      {/* Left Section - Registration Form */}
      <div className="w-full md:w-1/2 flex flex-col items-center justify-center px-6 sm:px-10 py-10">
        <div className="w-full max-w-md">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 text-center mb-8">
            {t("register.title")}
          </h1>

          {/* Thông báo lỗi */}
          {errorMessage && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-600 text-sm flex items-start gap-2 animate-shake">
              <i className="fas fa-exclamation-circle text-base mt-0.5 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Thông báo thành công */}
          {successMessage && (
            <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm flex items-start gap-2">
              <i className="fas fa-check-circle text-base mt-0.5 flex-shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="space-y-5 mb-6">
              {/* Full Name */}
              <div className="relative">
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder={t("register.fullNamePlaceholder")}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-[#E5E7EB] border-none rounded-lg py-3.5 px-5 pr-12 focus:ring-2 focus:ring-[#F15A24] outline-none text-gray-700 placeholder-gray-500 disabled:opacity-60"
                />

                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <i className="far fa-user text-gray-600 text-lg"></i>
                </div>
              </div>

              {/* Email */}
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder={t("register.emailPlaceholder")}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-[#E5E7EB] border-none rounded-lg py-3.5 px-5 pr-12 focus:ring-2 focus:ring-[#F15A24] outline-none text-gray-700 placeholder-gray-500 disabled:opacity-60"
                />

                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <i className="far fa-envelope text-gray-600 text-lg"></i>
                </div>
              </div>

              {/* Password */}
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder={t("register.passwordPlaceholder")}
                  required
                  disabled={isSubmitting}
                  className="w-full bg-[#E5E7EB] border-none rounded-lg py-3.5 px-5 pr-12 focus:ring-2 focus:ring-[#F15A24] outline-none text-gray-700 placeholder-gray-500 disabled:opacity-60"
                />

                <div className="absolute inset-y-0 right-0 pr-4 flex items-center pointer-events-none">
                  <i className="fas fa-lock text-gray-600 text-lg"></i>
                </div>
              </div>

              {/* Gợi ý mật khẩu */}
              <p className="text-[11px] text-gray-500 leading-relaxed">
                {t("register.passwordHint")}
              </p>
            </div>

            {/* Registration Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-[#F15A24] hover:bg-[#D94A1B] text-white font-medium py-3.5 rounded-lg transition-colors mb-6 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <i className="fas fa-spinner fa-spin" />
                  {t("register.submitting")}
                </>
              ) : (
                t("register.submit")
              )}
            </button>
          </form>

          {/* Social Login */}
          <div className="text-center">
            <p className="text-gray-600 text-sm mb-4">
              {t("register.socialPrompt")}
            </p>

            <div className="flex justify-center space-x-4">
              <button
                type="button"
                aria-label={t("login.facebookAria")}
                className="w-10 h-10 border border-gray-400 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <i className="fab fa-facebook-f text-gray-700"></i>
              </button>

              <button
                type="button"
                aria-label={t("login.googleAria")}
                className="w-10 h-10 border border-gray-400 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <i className="fab fa-google text-gray-700"></i>
              </button>

              <button
                type="button"
                aria-label={t("login.tiktokAria")}
                className="w-10 h-10 border border-gray-400 rounded-md flex items-center justify-center hover:bg-gray-50 transition-colors"
              >
                <i className="fab fa-tiktok text-gray-700"></i>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Section - Welcome Message */}
      <div className="hidden md:flex md:w-1/2 bg-[#F15A24] rounded-tl-[150px] rounded-bl-[150px] flex-col items-center justify-center text-white px-10">
        <div className="text-center">
          <h2 className="text-5xl font-bold mb-6">
            {t("register.welcomeTitle")}
          </h2>

          <p className="text-lg mb-8 opacity-90">
            {t("register.hasAccount")}
          </p>

          <Link
            to="/login"
            state={location.state}
            className="border-2 border-white text-white font-medium py-3 px-16 rounded-full hover:bg-white hover:text-[#F15A24] transition-all inline-block"
          >
            {t("register.loginButton")}
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
