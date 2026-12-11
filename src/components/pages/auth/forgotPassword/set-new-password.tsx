import { useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import { http } from "../../../utils/axios-config";
import axios from "axios";

interface PasswordResetFormProps {
  email: string;
  resetToken: string;
  onSuccess: () => void;
  onSubmit?: (password: string) => void | Promise<void>;
}

export default function PasswordResetForm({
  email,
  resetToken,
  onSuccess,
  onSubmit,
}: PasswordResetFormProps) {
  const { t } = useTranslation("auth");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate từng điều kiện riêng lẻ để hiển thị checklist
  const hasMinLength = password.length >= 6;
  const hasMaxLength = password.length <= 20;
  const hasLowercase = /[a-z]/.test(password);
  const hasUppercase = /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSpecialChar = /[^A-Za-z\d\s]/.test(password);

  const isPasswordValid =
    hasMinLength && hasMaxLength && hasLowercase && hasUppercase && hasNumber && hasSpecialChar;

  const isPasswordMatched =
    password === confirmPassword && confirmPassword.length > 0;

  const isFormValid = isPasswordValid && isPasswordMatched;

  // Danh sách điều kiện để render checklist
  const passwordRules = [
    { label: t("setNewPassword.rules.minLength"), met: hasMinLength },
    { label: t("setNewPassword.rules.maxLength"), met: hasMaxLength },
    { label: t("setNewPassword.rules.lowercase"), met: hasLowercase },
    { label: t("setNewPassword.rules.uppercase"), met: hasUppercase },
    { label: t("setNewPassword.rules.number"), met: hasNumber },
    { label: t("setNewPassword.rules.special"), met: hasSpecialChar },
  ];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!hasMinLength) {
      setError(t("setNewPassword.errors.minLength"));
      return;
    }

    if (!hasMaxLength) {
      setError(t("setNewPassword.errors.maxLength"));
      return;
    }

    if (!isPasswordValid) {
      setError(t("setNewPassword.errors.complexity"));
      return;
    }

    if (password !== confirmPassword) {
      setError(t("setNewPassword.errors.mismatch"));
      return;
    }

    try {
      setIsSubmitting(true);

      // Nếu có onSubmit custom thì gọi
      if (onSubmit) {
        await onSubmit(password);
      } else {
        // Mặc định gọi API reset-password backend
        await http.post("/auth/reset-password", {
          email,
          resetToken,
          password,
        });
      }

      onSuccess();
    } catch (err: unknown) {
      const msg = axios.isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      setError(msg || t("setNewPassword.errors.failed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen w-full bg-[#f9f4f4] flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-[460px] mx-auto">
        {/* Lock Icon */}
        <div className="flex justify-center mb-8 sm:mb-10">
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-orange-50 flex items-center justify-center">
            <div className="w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-[#ee4d2d] flex items-center justify-center shadow-sm">
              <LockKeyhole
                className="w-6 h-6 sm:w-7 sm:h-7 text-white"
                strokeWidth={2.5}
              />
            </div>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8 sm:mb-10 space-y-2 sm:space-y-3">
          <h1 className="text-2xl sm:text-[28px] lg:text-3xl font-bold text-[#1a1a1a] tracking-tight">
            {t("setNewPassword.title")}
          </h1>

          <p className="text-sm sm:text-base text-[#8c8c8c] leading-relaxed max-w-sm mx-auto">
            {t("setNewPassword.subtitle")}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* New Password */}
          <div>
            <label
              htmlFor="new-password"
              className="block text-sm sm:text-base font-semibold text-[#1a1a1a] mb-2"
            >
              {t("setNewPassword.newPasswordLabel")}
            </label>

            <div className="relative">
              <input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder={t("setNewPassword.newPasswordPlaceholder")}
                autoComplete="new-password"
                required
                className="
                  w-full
                  px-4 sm:px-5
                  py-3.5 sm:py-4
                  pr-12
                  border border-gray-200
                  rounded-xl sm:rounded-[16px]
                  text-sm sm:text-base
                  text-gray-900
                  placeholder:text-gray-400
                  outline-none
                  transition-all duration-200
                  focus:border-[#ee4d2d]
                  focus:ring-2 focus:ring-[#ee4d2d]/10
                "
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="
                  absolute right-4 top-1/2 -translate-y-1/2
                  text-gray-400 hover:text-[#ee4d2d]
                  transition-colors cursor-pointer
                "
              >
                {showPassword ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Password Requirements Checklist */}
            {password.length > 0 && (
              <ul className="mt-3 space-y-1">
                {passwordRules.map((rule) => (
                  <li
                    key={rule.label}
                    className={`flex items-center gap-2 text-xs transition-colors duration-200 ${
                      rule.met ? "text-green-600" : "text-gray-400"
                    }`}
                  >
                    <span className="flex-shrink-0 text-sm leading-none">
                      {rule.met ? "✅" : "○"}
                    </span>
                    {rule.label}
                  </li>
                ))}
              </ul>
            )}

            {password.length === 0 && (
              <p className="text-xs text-gray-500 mt-2">
                {t("setNewPassword.hint")}
              </p>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label
              htmlFor="confirm-password"
              className="block text-sm sm:text-base font-semibold text-[#1a1a1a] mb-2"
            >
              {t("setNewPassword.confirmPasswordLabel")}
            </label>

            <div className="relative">
              <input
                id="confirm-password"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setError("");
                }}
                placeholder={t("setNewPassword.confirmPasswordPlaceholder")}
                autoComplete="new-password"
                required
                className="
                  w-full
                  px-4 sm:px-5
                  py-3.5 sm:py-4
                  pr-12
                  border border-gray-200
                  rounded-xl sm:rounded-[16px]
                  text-sm sm:text-base
                  text-gray-900
                  placeholder:text-gray-400
                  outline-none
                  transition-all duration-200
                  focus:border-[#ee4d2d]
                  focus:ring-2 focus:ring-[#ee4d2d]/10
                "
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="
                  absolute right-4 top-1/2 -translate-y-1/2
                  text-gray-400 hover:text-[#ee4d2d]
                  transition-colors cursor-pointer
                "
              >
                {showConfirmPassword ? (
                  <Eye className="w-5 h-5" />
                ) : (
                  <EyeOff className="w-5 h-5" />
                )}
              </button>
            </div>

            {/* Password Match Indicator */}
            {confirmPassword && (
              <p
                className={`text-xs mt-2 ${
                  isPasswordMatched ? "text-green-600" : "text-red-500"
                }`}
              >
                {isPasswordMatched
                  ? t("setNewPassword.passwordsMatch")
                  : t("setNewPassword.passwordsMismatch")}
              </p>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <p
              role="alert"
              className="text-sm text-red-500 bg-red-50 border border-red-200 rounded-lg px-4 py-3"
            >
              {error}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className={`
              w-full
              py-3.5 sm:py-4
              px-6
              rounded-xl sm:rounded-[16px]
              text-base sm:text-lg
              font-bold
              text-white
              transition-all duration-200
              ${
                isFormValid && !isSubmitting
                  ? "bg-[#ee4d2d] hover:bg-[#d73211] active:scale-[0.99] shadow-md shadow-orange-500/20 cursor-pointer"
                  : "bg-gray-200 text-gray-400 cursor-not-allowed"
              }
            `}
          >
            {isSubmitting ? t("setNewPassword.submitting") : t("setNewPassword.submit")}
          </button>
        </form>
      </div>
    </main>
  );
}
