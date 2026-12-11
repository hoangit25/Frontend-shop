
import { useMemo, useState, useEffect, type FormEvent, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import axios from "axios";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  KeyRound,
  Info,
  Check,
  X,
} from "lucide-react";
import { useAuthStore } from "../../../store/auth-store";
import { authService } from "../../../api/auth/auth-service";

interface PasswordFieldProps {
  id: string;
  label: string;
  placeholder: string;
  value: string;
  show: boolean;
  onChange: (value: string) => void;
  onToggle: () => void;
}

const PasswordField = ({
  id,
  label,
  placeholder,
  value,
  show,
  onChange,
  onToggle,
}: PasswordFieldProps) => {
  const { t } = useTranslation("auth");
  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700"
      >
        {label}
      </label>

      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          className="w-full min-w-0 rounded-lg border border-gray-300 bg-white py-3 pl-4 pr-12 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
        />

        <button
          type="button"
          onClick={onToggle}
          aria-label={show ? t("changePassword.hidePasswordAria") : t("changePassword.showPasswordAria")}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-gray-400 transition hover:text-gray-700"
        >
          {show ? <EyeOff size={18} /> : <Eye size={18} />}
        </button>
      </div>
    </div>
  );
};

interface RequirementProps {
  met: boolean;
  children: ReactNode;
}

const Requirement = ({ met, children }: RequirementProps) => (
  <div
    className={`flex items-center gap-2 text-xs ${
      met ? "text-green-600" : "text-gray-500"
    }`}
  >
    {met ? <Check size={14} /> : <X size={14} />}
    <span>{children}</span>
  </div>
);

const ChangePassword = () => {
  const { t } = useTranslation("auth");
  const navigate = useNavigate();
  const accessToken = useAuthStore((state) => state.accessToken);
  const user = useAuthStore((state) => state.user);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Redirect nếu chưa đăng nhập
  useEffect(() => {
    if (!accessToken || !user) {
      navigate("/login", {
        replace: true,
        state: { from: { pathname: "/change-password" } },
      });
    }
  }, [accessToken, user, navigate]);

  // Validation khớp backend: 6-20 ký tự, chữ hoa, chữ thường, số, ký tự đặc biệt
  const requirements = useMemo(
    () => [
      {
        label: t("changePassword.rules.minLength"),
        met: newPassword.length >= 6,
      },
      {
        label: t("changePassword.rules.maxLength"),
        met: newPassword.length > 0 && newPassword.length <= 20,
      },
      {
        label: t("changePassword.rules.uppercase"),
        met: /[A-Z]/.test(newPassword),
      },
      {
        label: t("changePassword.rules.lowercase"),
        met: /[a-z]/.test(newPassword),
      },
      {
        label: t("changePassword.rules.number"),
        met: /\d/.test(newPassword),
      },
      {
        label: t("changePassword.rules.special"),
        met: /[@$!%*?&]/.test(newPassword),
      },
    ],
    [newPassword, t]
  );

  const strength = requirements.filter((item) => item.met).length;

  const strengthLabel = t(`changePassword.strengthLevels.${strength}`);

  const passwordsMatch =
    confirmPassword.length > 0 && newPassword === confirmPassword;

  const isValid =
    currentPassword.length > 0 &&
    strength === requirements.length &&
    passwordsMatch &&
    currentPassword !== newPassword;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatusMessage(null);

    if (!currentPassword) {
      setStatusMessage({
        type: "error",
        text: t("changePassword.errors.currentRequired"),
      });
      return;
    }

    if (strength < requirements.length) {
      setStatusMessage({
        type: "error",
        text: t("changePassword.errors.requirements"),
      });
      return;
    }

    if (currentPassword === newPassword) {
      setStatusMessage({
        type: "error",
        text: t("changePassword.errors.samePassword"),
      });
      return;
    }

    if (!passwordsMatch) {
      setStatusMessage({
        type: "error",
        text: t("changePassword.errors.mismatch"),
      });
      return;
    }

    setIsSaving(true);

    try {
      await authService.changePassword({
        currentPassword,
        newPassword,
      });

      setStatusMessage({
        type: "success",
        text: t("changePassword.success"),
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error) {
      const apiMessage = axios.isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;

      setStatusMessage({
        type: "error",
        text:
          apiMessage ||
          t("changePassword.errors.failed"),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="mx-auto w-full min-w-0 max-w-5xl space-y-5 sm:space-y-6">
      {/* Page heading */}
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
            <LockKeyhole size={21} />
          </div>

          <div className="min-w-0">
            <h1 className="text-lg font-bold text-gray-800 sm:text-xl">
              {t("changePassword.pageTitle")}
            </h1>
            <p className="mt-1 text-xs text-gray-500 sm:text-sm">
              {t("changePassword.pageSubtitle")}
            </p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="grid w-full min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-6">
        {/* Password form */}
        <section className="min-w-0 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
          <div className="flex items-center gap-3 border-b border-gray-100 bg-gray-50/70 px-4 py-4 sm:px-6">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-100 text-brand-600">
              <KeyRound size={18} />
            </div>

            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-gray-800 sm:text-base">
                {t("changePassword.sectionTitle")}
              </h2>
              <p className="mt-0.5 text-xs text-gray-500">
                {t("changePassword.sectionSubtitle")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 p-4 sm:p-6">
            {/* Current password */}
            <PasswordField
              id="currentPassword"
              label={t("changePassword.currentLabel")}
              placeholder={t("changePassword.currentPlaceholder")}
              value={currentPassword}
              show={showCurrent}
              onChange={setCurrentPassword}
              onToggle={() => setShowCurrent(!showCurrent)}
            />

            <div className="border-t border-gray-100" />

            {/* New password */}
            <PasswordField
              id="newPassword"
              label={t("changePassword.newLabel")}
              placeholder={t("changePassword.newPlaceholder")}
              value={newPassword}
              show={showNew}
              onChange={setNewPassword}
              onToggle={() => setShowNew(!showNew)}
            />

            {/* Password strength */}
            {newPassword.length > 0 && (
              <div className="space-y-3 rounded-lg bg-gray-50 p-3 sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-gray-600">
                    {t("changePassword.strengthTitle")}
                  </span>

                  <span
                    className={`text-xs font-semibold ${
                      strength >= 4 ? "text-green-600" : "text-orange-500"
                    }`}
                  >
                    {strengthLabel}
                  </span>
                </div>

                <div className="flex gap-1.5">
                  {requirements.map((item, index) => (
                    <div
                      key={index}
                      className={`h-1.5 flex-1 rounded-full ${
                        item.met ? "bg-green-500" : "bg-gray-200"
                      }`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {requirements.map((item) => (
                    <Requirement key={item.label} met={item.met}>
                      {item.label}
                    </Requirement>
                  ))}
                </div>
              </div>
            )}

            {/* Confirm password */}
            <PasswordField
              id="confirmPassword"
              label={t("changePassword.confirmLabel")}
              placeholder={t("changePassword.confirmPlaceholder")}
              value={confirmPassword}
              show={showConfirm}
              onChange={setConfirmPassword}
              onToggle={() => setShowConfirm(!showConfirm)}
            />

            {confirmPassword.length > 0 && (
              <div
                className={`flex items-center gap-2 text-xs ${
                  passwordsMatch ? "text-green-600" : "text-red-500"
                }`}
              >
                {passwordsMatch ? (
                  <CheckCircle2 size={15} />
                ) : (
                  <AlertCircle size={15} />
                )}

                {passwordsMatch
                  ? t("changePassword.passwordsMatch")
                  : t("changePassword.passwordsMismatch")}
              </div>
            )}

            {/* Status message */}
            {statusMessage && (
              <div
                role="alert"
                className={`flex items-start gap-2 rounded-lg border p-3 text-sm ${
                  statusMessage.type === "success"
                    ? "border-green-200 bg-green-50 text-green-700"
                    : "border-red-200 bg-red-50 text-red-700"
                }`}
              >
                {statusMessage.type === "success" ? (
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                )}

                <span className="min-w-0 break-words">
                  {statusMessage.text}
                </span>
              </div>
            )}

            {/* Submit */}
            <div className="border-t border-gray-100 pt-5">
              <button
                type="submit"
                disabled={isSaving || !isValid}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
              >
                {isSaving ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    {t("changePassword.submitting")}
                  </>
                ) : (
                  <>
                    <ShieldCheck size={17} />
                    {t("changePassword.submit")}
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Security tips */}
        <aside className="min-w-0 space-y-4">
          <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck size={19} className="shrink-0 text-brand-500" />
              <h3 className="text-sm font-semibold text-gray-800">
                {t("changePassword.tips.title")}
              </h3>
            </div>

            <div className="mt-4 space-y-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                  <LockKeyhole size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-700">
                    {t("changePassword.tips.strongTitle")}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {t("changePassword.tips.strongDesc")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                  <KeyRound size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-700">
                    {t("changePassword.tips.reuseTitle")}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {t("changePassword.tips.reuseDesc")}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-500">
                  <ShieldCheck size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-gray-700">
                    {t("changePassword.tips.periodicTitle")}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-gray-500">
                    {t("changePassword.tips.periodicDesc")}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4">
            <Info size={18} className="mt-0.5 shrink-0 text-brand-500" />
            <p className="text-xs leading-5 text-brand-600">
              {t("changePassword.tips.notice")}
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default ChangePassword;
