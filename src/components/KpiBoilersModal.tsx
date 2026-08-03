import { useEffect, useMemo } from "react";
import type { Boiler, KpiFilterKey } from "../types";
import {
  getBoilerStatus,
  getScheduleInfo,
  inspectionDurationMs,
  STATUS_META,
} from "../lib/derive";
import { filterBoilersByKpi, KPI_FILTER_LABELS } from "../lib/kpi";
import { formatAverageDuration, formatDuration } from "../lib/helpers";
import {
  AlertIcon,
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  CloseIcon,
  LayersIcon,
  MapPinIcon,
  WrenchIcon,
} from "./icons";

function lastCompletedInspection(boiler: Boiler) {
  const completed = [...boiler.history];
  if (boiler.activeInspection?.status === "completed") {
    completed.push(boiler.activeInspection);
  }
  return (
    completed
      .filter((i) => inspectionDurationMs(i) !== null && i.completedAt)
      .sort(
        (a, b) =>
          new Date(b.completedAt!).getTime() - new Date(a.completedAt!).getTime()
      )[0] ?? null
  );
}

function kpiBadge(boiler: Boiler, kpi: KpiFilterKey) {
  const status = getBoilerStatus(boiler);
  const schedule = getScheduleInfo(boiler);

  switch (kpi) {
    case "overdue":
      return {
        label: `${schedule.daysOverdue}d overdue`,
        className: "bg-rose-100 text-rose-700",
        icon: <AlertIcon className="h-3 w-3" />,
      };
    case "dueSoon":
      return {
        label: `${schedule.daysUntilDue}d remaining`,
        className: "bg-amber-100 text-amber-700",
        icon: <ClockIcon className="h-3 w-3" />,
      };
    case "failed": {
      const repairs = boiler.activeInspection?.repairs.length ?? 0;
      return {
        label: `${repairs} ${repairs === 1 ? "repair" : "repairs"}`,
        className: "bg-rose-100 text-rose-700",
        icon: <WrenchIcon className="h-3 w-3" />,
      };
    }
    case "compliant":
      return {
        label: `${schedule.daysUntilDue}d remaining`,
        className: "bg-emerald-100 text-emerald-700",
        icon: <CheckIcon className="h-3 w-3" />,
      };
    case "withDowntime": {
      const insp = lastCompletedInspection(boiler);
      const ms = insp ? inspectionDurationMs(insp) : null;
      return {
        label: ms !== null ? formatAverageDuration([ms]) : "—",
        className: "bg-sky-100 text-sky-700",
        icon: <ClockIcon className="h-3 w-3" />,
      };
    }
    case "all":
    default: {
      if (schedule.isOverdue) {
        return {
          label: `${schedule.daysOverdue}d overdue`,
          className: "bg-rose-100 text-rose-700",
          icon: <AlertIcon className="h-3 w-3" />,
        };
      }
      if (status === "failed") {
        return {
          label: STATUS_META.failed.label,
          className: "bg-rose-100 text-rose-700",
          icon: <WrenchIcon className="h-3 w-3" />,
        };
      }
      return {
        label: `${schedule.daysUntilDue}d remaining`,
        className: schedule.isDueSoon
          ? "bg-amber-100 text-amber-700"
          : "bg-slate-100 text-slate-600",
        icon: <ClockIcon className="h-3 w-3" />,
      };
    }
  }
}

function detailLine(boiler: Boiler, kpi: KpiFilterKey): string | null {
  const status = getBoilerStatus(boiler);
  const schedule = getScheduleInfo(boiler);

  switch (kpi) {
    case "failed":
      return `Status: ${STATUS_META[status].label}`;
    case "compliant":
      return `Status: ${STATUS_META.passed.label} · Next due ${schedule.nextDueLabel}`;
    case "withDowntime": {
      const insp = lastCompletedInspection(boiler);
      if (!insp?.completedAt) return "No measurable downtime";
      return `Last downtime: ${formatDuration(insp.startedAt, insp.completedAt)}`;
    }
    case "overdue":
      return `Next due was ${schedule.nextDueLabel}`;
    case "dueSoon":
      return `Next due ${schedule.nextDueLabel}`;
    case "all":
      return `Status: ${STATUS_META[status].label}`;
    default:
      return null;
  }
}

function BoilerRow({
  boiler,
  kpi,
  onSelect,
}: {
  boiler: Boiler;
  kpi: KpiFilterKey;
  onSelect: (id: string) => void;
}) {
  const schedule = getScheduleInfo(boiler);
  const badge = kpiBadge(boiler, kpi);
  const detail = detailLine(boiler, kpi);

  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(boiler.id)}
        className="group flex w-full items-start gap-3 rounded-xl border border-slate-200 bg-white px-3 py-3 text-left transition hover:border-maroon-200 hover:bg-maroon-50/40"
      >
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-slate-900">
              {boiler.name}
            </p>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${badge.className}`}
            >
              {badge.icon}
              {badge.label}
            </span>
          </div>

          <p className="mt-1 text-xs text-slate-600">
            <span className="font-medium text-slate-500">Texas Boiler #:</span>{" "}
            {boiler.texasBoilerNumber || "—"}
          </p>

          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1 min-w-0">
              <LayersIcon className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{boiler.type || "—"}</span>
            </span>
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPinIcon className="h-3 w-3 shrink-0 text-slate-400" />
              <span className="truncate">{boiler.location || "—"}</span>
            </span>
            {kpi !== "overdue" && kpi !== "dueSoon" && kpi !== "compliant" && (
              <span className="inline-flex items-center gap-1">
                <ClockIcon className="h-3 w-3 shrink-0 text-slate-400" />
                Next due {schedule.nextDueLabel}
              </span>
            )}
          </div>

          {detail ? (
            <p className="mt-1 text-[11px] text-slate-400">{detail}</p>
          ) : null}
        </div>
        <ArrowRightIcon className="mt-1 h-4 w-4 shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-maroon-700" />
      </button>
    </li>
  );
}

function BoilerList({
  boilers,
  kpi,
  emptyMessage,
  onSelect,
}: {
  boilers: Boiler[];
  kpi: KpiFilterKey;
  emptyMessage: string;
  onSelect: (id: string) => void;
}) {
  if (boilers.length === 0) {
    return (
      <p className="rounded-lg bg-slate-50 px-3 py-4 text-center text-sm text-slate-500">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="space-y-2">
      {boilers.map((boiler) => (
        <BoilerRow
          key={boiler.id}
          boiler={boiler}
          kpi={kpi}
          onSelect={onSelect}
        />
      ))}
    </ul>
  );
}

function sortBySchedule(boilers: Boiler[]): Boiler[] {
  return [...boilers].sort(
    (a, b) => getScheduleInfo(a).daysUntilDue - getScheduleInfo(b).daysUntilDue
  );
}

function sortByName(boilers: Boiler[]): Boiler[] {
  return [...boilers].sort((a, b) => a.name.localeCompare(b.name));
}

export function KpiBoilersModal({
  boilers,
  kpi,
  onClose,
  onSelect,
}: {
  boilers: Boiler[];
  kpi: KpiFilterKey;
  onClose: () => void;
  onSelect: (id: string) => void;
}) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const overdue = useMemo(
    () => sortBySchedule(filterBoilersByKpi(boilers, "overdue")),
    [boilers]
  );
  const dueSoon = useMemo(
    () => sortBySchedule(filterBoilersByKpi(boilers, "dueSoon")),
    [boilers]
  );
  const filtered = useMemo(() => {
    const list = filterBoilersByKpi(boilers, kpi);
    if (kpi === "overdue" || kpi === "dueSoon") return sortBySchedule(list);
    return sortByName(list);
  }, [boilers, kpi]);

  const showScheduleSections = kpi === "overdue";
  const title = showScheduleSections
    ? "Due & overdue inspections"
    : KPI_FILTER_LABELS[kpi];
  const subtitle = showScheduleSections
    ? `${overdue.length} overdue · ${dueSoon.length} due within 30 days`
    : `${filtered.length} ${filtered.length === 1 ? "boiler" : "boilers"}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0"
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="kpi-boilers-title"
        className="relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="min-w-0">
            <h2
              id="kpi-boilers-title"
              className="text-lg font-bold text-slate-900"
            >
              {title}
            </h2>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">
          {showScheduleSections ? (
            <div className="space-y-5">
              <section>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-rose-500">
                  Overdue ({overdue.length})
                </h3>
                <BoilerList
                  boilers={overdue}
                  kpi="overdue"
                  emptyMessage="No overdue inspections."
                  onSelect={onSelect}
                />
              </section>
              <section>
                <h3 className="mb-2 text-[11px] font-bold uppercase tracking-wide text-amber-500">
                  Due within 30 days ({dueSoon.length})
                </h3>
                <BoilerList
                  boilers={dueSoon}
                  kpi="dueSoon"
                  emptyMessage="No boilers due within 30 days."
                  onSelect={onSelect}
                />
              </section>
            </div>
          ) : (
            <BoilerList
              boilers={filtered}
              kpi={kpi}
              emptyMessage="No boilers match this KPI."
              onSelect={onSelect}
            />
          )}
        </div>
      </div>
    </div>
  );
}
