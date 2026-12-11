import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { supportService } from "../../api/support/support-service";
import { useCreateTicket, useHelpCategories } from "../../hooks/support";
import { http } from "../../utils/axios-config";
import type {
  SupportAttachment,
  SupportTicket,
} from "../../types/support.type";

interface OrderOption {
  _id: string;
  orderCode: string;
  totalAmount?: number;
}

export default function CreateSupportTicketPage() {
  const { t } = useTranslation("help");
  const navigate = useNavigate();

  const { data: categories = [] } = useHelpCategories();
  const createTicketMutation = useCreateTicket();
  const [orders, setOrders] = useState<OrderOption[]>([]);

  const [subject, setSubject] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [relatedOrderId, setRelatedOrderId] = useState("");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<SupportAttachment[]>([]);

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const isSubmitting = createTicketMutation.isPending;
  const [createdTicket, setCreatedTicket] = useState<SupportTicket | null>(null);

  useEffect(() => {
    if (!categoryId && categories.length > 0) {
      setCategoryId(categories[0]._id);
    }
  }, [categories, categoryId]);

  useEffect(() => {
    http
      .get<{ data: OrderOption[] }>("/orders", { params: { limit: 20 } })
      .then((res) => {
        const list = res.data?.data;
        if (Array.isArray(list)) setOrders(list);
      })
      .catch(() => {
        // Optional related order
      });
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (files.length === 0) return;

    const oversized = files.find((f) => f.size > 5 * 1024 * 1024);
    if (oversized) {
      setFieldErrors((prev) => ({
        ...prev,
        attachments: t("createTicket.errors.fileTooLarge", { name: oversized.name }),
      }));
      return;
    }

    try {
      setIsUploading(true);
      setFieldErrors((prev) => ({ ...prev, attachments: "" }));
      const uploaded = await supportService.uploadAttachments(files.slice(0, 5));
      setAttachments((prev) => [...prev, ...uploaded].slice(0, 5));
    } catch {
      setFieldErrors((prev) => ({
        ...prev,
        attachments: t("createTicket.errors.uploadFailed"),
      }));
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (!subject.trim() || subject.trim().length < 3) {
      errors.subject = t("createTicket.errors.subjectMin");
    }
    if (!categoryId) {
      errors.categoryId = t("createTicket.errors.categoryRequired");
    }
    if (!description.trim() || description.trim().length < 5) {
      errors.description = t("createTicket.errors.descriptionMin");
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    try {
      setSubmitError(null);
      const ticket = await createTicketMutation.mutateAsync({
        subject: subject.trim(),
        categoryId,
        relatedOrderId: relatedOrderId || null,
        description: description.trim(),
        attachments,
      });
      setCreatedTicket(ticket);
    } catch (err: any) {
      setSubmitError(
        err?.response?.data?.message || t("createTicket.errors.submitFailed")
      );
    }
  };

  if (createdTicket) {
    return (
      <div className="mx-auto max-w-xl px-4 py-12">
        <div className="rounded-2xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={48} className="mx-auto text-emerald-500" />
          <h2 className="mt-4 text-xl font-bold text-gray-900">
            {t("createTicket.successTitle")}
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            {t("createTicket.ticketCodeLabel")}{" "}
            <span className="font-bold text-brand-600">{createdTicket.ticketNumber}</span>
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={() => navigate(`/account/support/${createdTicket._id}`)}
              className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-600"
            >
              {t("createTicket.viewTicket")}
            </button>
            <Link
              to="/account/support"
              className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              {t("createTicket.mySupportList")}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <Link
        to="/help"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-brand-600"
      >
        <ArrowLeft size={16} />
        <span>{t("createTicket.backToHelp")}</span>
      </Link>

      <div className="mt-4 rounded-2xl border border-gray-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-gray-900">{t("createTicket.title")}</h1>
        <p className="mt-1 text-sm text-gray-500">
          {t("createTicket.subtitle")}
        </p>

        {submitError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {submitError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("createTicket.subjectLabel")} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder={t("createTicket.subjectPlaceholder")}
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            />
            {fieldErrors.subject && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.subject}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {t("createTicket.categoryLabel")} <span className="text-red-500">*</span>
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 bg-white"
              >
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.name}
                  </option>
                ))}
              </select>
              {fieldErrors.categoryId && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.categoryId}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                {t("createTicket.orderLabel")}
              </label>
              <select
                value={relatedOrderId}
                onChange={(e) => setRelatedOrderId(e.target.value)}
                className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500 bg-white"
              >
                <option value="">{t("createTicket.orderNone")}</option>
                {orders.map((o) => (
                  <option key={o._id} value={o._id}>
                    {o.orderCode}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1">
              {t("createTicket.descriptionLabel")} <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t("createTicket.descriptionPlaceholder")}
              className="w-full rounded-lg border border-gray-300 px-3.5 py-2.5 text-sm outline-none focus:border-brand-500"
            />
            {fieldErrors.description && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.description}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              {t("createTicket.attachmentsLabel")}
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-gray-300 bg-gray-50 px-4 py-2.5 text-xs font-medium text-gray-600 hover:border-brand-500 hover:text-brand-600">
              {isUploading ? (
                <Loader2 size={15} className="animate-spin text-brand-500" />
              ) : (
                <Paperclip size={15} />
              )}
              <span>{isUploading ? t("createTicket.uploading") : t("createTicket.pickFiles")}</span>
              <input
                type="file"
                accept="image/*,.pdf"
                multiple
                disabled={isUploading || attachments.length >= 5}
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            {fieldErrors.attachments && (
              <p className="mt-1 text-xs text-red-600">{fieldErrors.attachments}</p>
            )}
            {attachments.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {attachments.map((att, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs"
                  >
                    <span className="max-w-[180px] truncate">{att.name || t("createTicket.defaultFileName")}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttachments((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="text-gray-400 hover:text-red-500"
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-600 disabled:opacity-50"
            >
              {isSubmitting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              <span>{t("createTicket.submit")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
