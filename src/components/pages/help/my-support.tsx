
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Loader2, Plus, Search, Ticket as TicketIcon, ArrowLeft } from "lucide-react";
import { useMyTickets } from "../../hooks/support";
import type { TicketStatus } from "../../types/support.type";

const STATUS_STYLE: Record<TicketStatus, string> = {
  IN_PROGRESS: "bg-amber-50 text-amber-700 border-amber-200",
  WAITING_USER: "bg-purple-50 text-purple-700 border-purple-200",
  RESOLVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  CLOSED: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function MySupportPage() {
  const { t, i18n } = useTranslation("help");
  const dateLocale = i18n.resolvedLanguage?.startsWith("en") ? "en-US" : "vi-VN";
  const navigate = useNavigate();

  const [statusFilter, setStatusFilter] = useState<TicketStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 250);
    return () => clearTimeout(t);
  }, [search]);

  const {
    data,
    isLoading,
    error: queryError,
  } = useMyTickets({
    status: statusFilter,
    search: debouncedSearch || undefined,
    page,
    limit: 10,
  });

  const tickets = data?.tickets || [];
  const totalPages = data?.meta?.totalPages || 1;
  const totalItems = data?.meta?.totalItems || 0;
  const error = queryError
    ? (queryError as any)?.response?.data?.message || t("mySupport.loadError")
    : null;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {t("mySupport.title")}
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            {t("mySupport.totalCount")} <b>{totalItems}</b>
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Nút quay lại */}
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:bg-gray-100"
          >
            <ArrowLeft size={16} />
            <span>{t("mySupport.back")}</span>
          </button>

          <Link
            to="/chat"
            className="rounded-lg border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-600 hover:bg-brand-100"
          >
            {t("mySupport.liveChat")}
          </Link>

          <Link
            to="/help/contact"
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-600"
          >
            <Plus size={16} />
            <span>{t("mySupport.createNew")}</span>
          </Link>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-wrap gap-1.5">
          {(["ALL", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setStatusFilter(st);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? "bg-brand-500 text-white"
                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
              }`}
            >
              {st === "ALL" ? t("mySupport.all") : t(`mySupport.status.${st}`)}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={t("mySupport.searchPlaceholder")}
            className="w-full rounded-lg border border-gray-300 pl-9 pr-3 py-1.5 text-sm outline-none focus:border-brand-500"
          />
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 size={28} className="animate-spin text-brand-500" />
        </div>
      ) : tickets.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-12 text-center text-gray-500">
          <TicketIcon size={36} className="mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-medium">{t("mySupport.emptyTitle")}</p>
          <Link
            to="/help/contact"
            className="mt-3 inline-block text-sm font-semibold text-brand-600 hover:underline"
          >
            {t("mySupport.emptyAction")}
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white shadow-xs">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">{t("mySupport.table.code")}</th>
                <th className="px-4 py-3">{t("mySupport.table.subject")}</th>
                <th className="px-4 py-3">{t("mySupport.table.category")}</th>
                <th className="px-4 py-3">{t("mySupport.table.priority")}</th>
                <th className="px-4 py-3">{t("mySupport.table.status")}</th>
                <th className="px-4 py-3">{t("mySupport.table.updated")}</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {tickets.map((ticketItem) => {
                const badgeCls = STATUS_STYLE[ticketItem.status];
                const catName = typeof ticketItem.category === "object" ? ticketItem.category.name : "-";

                return (
                  <tr key={ticketItem._id} className="hover:bg-gray-50/70">
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-brand-600">
                      <Link to={`/account/support/${ticketItem._id}`} className="hover:underline">
                        {ticketItem.ticketNumber}
                      </Link>
                    </td>

                    <td className="px-4 py-3 font-medium text-gray-900">
                      <Link to={`/account/support/${ticketItem._id}`} className="hover:text-brand-600">
                        {ticketItem.subject}
                      </Link>
                    </td>

                    <td className="px-4 py-3 text-gray-600">{catName}</td>

                    <td className="px-4 py-3 text-xs font-medium text-gray-700">
                      {t(`mySupport.priority.${ticketItem.priority}`, { defaultValue: ticketItem.priority })}
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badgeCls}`}
                      >
                        {t(`mySupport.status.${ticketItem.status}`)}
                      </span>
                    </td>

                    <td className="px-4 py-3 text-xs text-gray-500">
                      {new Date(ticketItem.updatedAt).toLocaleDateString(dateLocale)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
          >
            {t("mySupport.prev")}
          </button>

          <span className="px-3 py-1.5 text-xs text-gray-600">
            {t("mySupport.pageInfo", { page, totalPages })}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-semibold disabled:opacity-50"
          >
            {t("mySupport.next")}
          </button>
        </div>
      )}
    </div>
  );
}
