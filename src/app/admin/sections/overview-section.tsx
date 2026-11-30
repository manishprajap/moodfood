
"use client";

import { useMemo } from "react";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Boxes,
  CalendarDays,
  CheckCircle2,
  Clock3,
  IndianRupee,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";

import type {
  OrderRecord,
  ProductRecord,
  PromotionRecord,
} from "../types";

type TransactionRecord = {
  id: number | string;
  transactionId?: string | null;
  transactionName?: string | null;
  amount?: number | string | null;
  currency?: string | null;
  status?: string | null;
  type?: string | null;
  provider?: string | null;
  paymentGateway?: string | null;
  createdAt?: string | Date | null;
  paidAt?: string | Date | null;
  customerName?: string | null;
  orderId?: number | string | null;
};

type Props = {
  products: ProductRecord[];
  orders: OrderRecord[];
  promotions: PromotionRecord[];
  loading: boolean;
  onRefresh: () => void;
  onNavigate: (section: any) => void;
  onAddProduct: () => void;
  transactions?: TransactionRecord[];
};

const money = (value: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const compactMoney = (value: number) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(1)}k`;
  return `₹${Math.round(value)}`;
};

const normalizeStatus = (status?: string | null) =>
  String(status || "unknown").toLowerCase().replace(/[_-]/g, " ");

const isSuccessful = (status?: string | null) => {
  const value = normalizeStatus(status);
  return ["completed", "delivered", "paid", "success", "successful"].some(
    (s) => value.includes(s)
  );
};

const isPending = (status?: string | null) =>
  normalizeStatus(status).includes("pending");

const isCancelled = (status?: string | null) =>
  normalizeStatus(status).includes("cancel");

const dateValue = (value?: string | Date | null) => {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

const shortDate = (value?: string | Date | null) => {
  const date = dateValue(value);
  if (!date) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
};

const shortDateTime = (value?: string | Date | null) => {
  const date = dateValue(value);
  if (!date) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  trend,
}: {
  title: string;
  value: string;
  subtitle: string;
  icon: any;
  color: string;
  trend?: string;
}) {
  return (
    <div className="rounded-2xl border border-[#e9e6dd] bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-[#777468]">{title}</p>
          <h3 className="mt-3 text-2xl font-bold tracking-tight text-[#28271f] sm:text-3xl">
            {value}
          </h3>
        </div>

        <div
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${color}`}
        >
          <Icon size={21} />
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between gap-2">
        <p className="text-xs text-[#898579]">{subtitle}</p>

        {trend && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#e9f6ec] px-2 py-1 text-xs font-semibold text-[#278044]">
            <ArrowUpRight size={13} />
            {trend}
          </span>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status?: string | null }) {
  const normalized = normalizeStatus(status);

  let color = "bg-gray-100 text-gray-600";

  if (normalized.includes("pending")) {
    color = "bg-amber-50 text-amber-700";
  } else if (
    normalized.includes("completed") ||
    normalized.includes("paid") ||
    normalized.includes("success") ||
    normalized.includes("delivered")
  ) {
    color = "bg-emerald-50 text-emerald-700";
  } else if (normalized.includes("cancel") || normalized.includes("fail")) {
    color = "bg-red-50 text-red-700";
  } else if (
    normalized.includes("processing") ||
    normalized.includes("confirmed")
  ) {
    color = "bg-blue-50 text-blue-700";
  }

  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium capitalize ${color}`}>
      {normalized}
    </span>
  );
}

function RevenueChart({
  data,
}: {
  data: { label: string; revenue: number; orders: number }[];
}) {
  const maxRevenue = Math.max(...data.map((d) => d.revenue), 1);

  const width = 700;
  const height = 240;
  const left = 55;
  const right = 15;
  const top = 20;
  const bottom = 35;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const points = data.map((d, i) => {
    const x = left + (data.length <= 1 ? 0 : (i / (data.length - 1)) * chartWidth);
    const y = top + chartHeight - (d.revenue / maxRevenue) * chartHeight;
    return { x, y, ...d };
  });

  const line = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
    .join(" ");

  const area = `${line} L ${points[points.length - 1]?.x ?? left} ${top + chartHeight} L ${points[0]?.x ?? left} ${top + chartHeight} Z`;

  return (
    <div className="w-full overflow-hidden">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full"
        role="img"
        aria-label="Revenue trend chart"
      >
        {[0, 1, 2, 3].map((i) => {
          const y = top + (chartHeight / 3) * i;
          const value = maxRevenue - (maxRevenue / 3) * i;

          return (
            <g key={i}>
              <line
                x1={left}
                y1={y}
                x2={width - right}
                y2={y}
                stroke="#eae8e1"
                strokeDasharray="4 5"
              />
              <text
                x={left - 8}
                y={y + 4}
                textAnchor="end"
                fill="#8b887e"
                fontSize="11"
              >
                {compactMoney(value)}
              </text>
            </g>
          );
        })}

        <defs>
          <linearGradient id="revenueArea" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#c58b42" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#c58b42" stopOpacity="0.01" />
          </linearGradient>
        </defs>

        <path d={area} fill="url(#revenueArea)" />

        <path
          d={line}
          fill="none"
          stroke="#bd873d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {points.map((point, index) => (
          <g key={index}>
            <circle
              cx={point.x}
              cy={point.y}
              r="4"
              fill="#ffffff"
              stroke="#bd873d"
              strokeWidth="2.5"
            />

            <text
              x={point.x}
              y={height - 8}
              textAnchor="middle"
              fill="#888579"
              fontSize="11"
            >
              {point.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function OrderStatusChart({
  pending,
  completed,
  cancelled,
  processing,
  total,
}: {
  pending: number;
  completed: number;
  cancelled: number;
  processing: number;
  total: number;
}) {
  const items = [
    { label: "Completed", value: completed, color: "#4c9b67" },
    { label: "Pending", value: pending, color: "#d9a24c" },
    { label: "Processing", value: processing, color: "#6999d4" },
    { label: "Cancelled", value: cancelled, color: "#dc7777" },
  ];

  return (
    <div className="space-y-5">
      {items.map((item) => {
        const percent = total ? (item.value / total) * 100 : 0;

        return (
          <div key={item.label}>
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm text-[#69665c]">{item.label}</span>
              </div>

              <span className="text-sm font-semibold text-[#302e26]">
                {item.value}
                <span className="ml-1 text-xs font-normal text-[#99958a]">
                  ({Math.round(percent)}%)
                </span>
              </span>
            </div>

            <div className="h-2 overflow-hidden rounded-full bg-[#f0eee8]">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${percent}%`,
                  backgroundColor: item.color,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function OverviewSection({
  products,
  orders,
  promotions,
  loading,
  onRefresh,
  onNavigate,
  onAddProduct,
  transactions = [],
}: Props) {
  const analytics = useMemo(() => {
    const successfulOrders = orders.filter(
      (order) =>
        isSuccessful(order.status) || isSuccessful(order.paymentStatus)
    );

    const revenue = successfulOrders.reduce(
      (sum, order) => sum + Number(order.total || 0),
      0
    );

    const pendingOrders = orders.filter((order) =>
      isPending(order.status)
    ).length;

    const cancelledOrders = orders.filter((order) =>
      isCancelled(order.status)
    ).length;

    const processingOrders = orders.filter((order) => {
      const status = normalizeStatus(order.status);
      return (
        status.includes("processing") ||
        status.includes("confirmed") ||
        status.includes("shipped")
      );
    }).length;

    const activeProducts = products.filter(
      (product) => product.isActive
    ).length;

    const averageOrderValue =
      successfulOrders.length > 0
        ? revenue / successfulOrders.length
        : 0;

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const date = new Date();
      date.setDate(date.getDate() - (6 - i));
      date.setHours(0, 0, 0, 0);

      return {
        date,
        label: date.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        revenue: 0,
        orders: 0,
      };
    });

    orders.forEach((order) => {
      const date = dateValue(order.createdAt);
      if (!date) return;

      const index = last7Days.findIndex(
        (day) => day.date.toDateString() === date.toDateString()
      );

      if (index !== -1) {
        last7Days[index].orders += 1;

        if (
          isSuccessful(order.status) ||
          isSuccessful(order.paymentStatus)
        ) {
          last7Days[index].revenue += Number(order.total || 0);
        }
      }
    });

    const productSales: Record<string, number> = {};

    orders.forEach((order) => {
      if (
        !isSuccessful(order.status) &&
        !isSuccessful(order.paymentStatus)
      ) {
        return;
      }

      (order.items || []).forEach((item) => {
        const name = item.productName || "Unknown product";
        productSales[name] =
          (productSales[name] || 0) + Number(item.quantity || 0);
      });
    });

    const topProducts = Object.entries(productSales)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const sortedOrders = [...orders].sort((a, b) => {
      const dateA = dateValue(a.createdAt)?.getTime() || 0;
      const dateB = dateValue(b.createdAt)?.getTime() || 0;
      return dateB - dateA;
    });

    const sortedTransactions = [...transactions].sort((a, b) => {
      const dateA = dateValue(a.createdAt)?.getTime() || 0;
      const dateB = dateValue(b.createdAt)?.getTime() || 0;
      return dateB - dateA;
    });

    return {
      revenue,
      successfulOrders: successfulOrders.length,
      pendingOrders,
      cancelledOrders,
      processingOrders,
      activeProducts,
      averageOrderValue,
      last7Days,
      topProducts,
      sortedOrders,
      sortedTransactions,
    };
  }, [products, orders, transactions]);

  const totalOrders = orders.length;
  const maxProductSales = Math.max(
    ...analytics.topProducts.map((item) => item[1]),
    1
  );

  return (
    <div className="space-y-7">
      {/* Dashboard title */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-[#898579]">Welcome back to your workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#28271f] sm:text-3xl">
            Dashboard Overview
          </h1>
          <p className="mt-2 text-sm text-[#777468]">
            Monitor your sales, orders, products and business performance.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-[#e5e1d7] bg-white px-4 py-2.5 text-sm font-medium text-[#454238] transition hover:bg-[#f8f7f3] disabled:opacity-50"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>

        
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Revenue"
          value={money(analytics.revenue)}
          subtitle="From successful orders"
          icon={IndianRupee}
          color="bg-[#f8eddd] text-[#b47b30]"
        />

        <StatCard
          title="Total Orders"
          value={totalOrders.toLocaleString("en-IN")}
          subtitle={`${analytics.pendingOrders} orders awaiting action`}
          icon={ShoppingBag}
          color="bg-[#e9f0ff] text-[#5478c8]"
        />

        <StatCard
          title="Active Products"
          value={analytics.activeProducts.toLocaleString("en-IN")}
          subtitle={`${products.length} products in catalog`}
          icon={Package}
          color="bg-[#e5f4e9] text-[#44845a]"
        />

        <StatCard
          title="Average Order Value"
          value={money(analytics.averageOrderValue)}
          subtitle="Per successful order"
          icon={Wallet}
          color="bg-[#f1e9f8] text-[#8a64ad]"
        />
      </div>

      {/* Main charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Revenue trend */}
        <section className="rounded-2xl border border-[#e9e6dd] bg-white p-5 shadow-sm xl:col-span-2 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-[#302e26]">
                Revenue Overview
              </h2>
              <p className="mt-1 text-sm text-[#898579]">
                Revenue from successful orders over the last 7 days
              </p>
            </div>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f1e8] px-3 py-1.5 text-xs font-medium text-[#a77737]">
              <CalendarDays size={14} />
              Last 7 days
            </span>
          </div>

          <div className="mt-5">
            <RevenueChart data={analytics.last7Days} />
          </div>

          <div className="mt-3 grid grid-cols-2 gap-4 border-t border-[#efede7] pt-4">
            <div>
              <p className="text-xs text-[#898579]">Revenue</p>
              <p className="mt-1 text-xl font-bold text-[#302e26]">
                {money(analytics.revenue)}
              </p>
            </div>

            <div>
              <p className="text-xs text-[#898579]">Successful orders</p>
              <p className="mt-1 text-xl font-bold text-[#302e26]">
                {analytics.successfulOrders}
              </p>
            </div>
          </div>
        </section>

        {/* Order analytics */}
        <section className="rounded-2xl border border-[#e9e6dd] bg-white p-5 shadow-sm sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#302e26]">
              Order Analytics
            </h2>
            <p className="mt-1 text-sm text-[#898579]">
              Breakdown by order status
            </p>
          </div>

          <div className="mt-7">
            <OrderStatusChart
              total={totalOrders}
              completed={analytics.successfulOrders}
              pending={analytics.pendingOrders}
              cancelled={analytics.cancelledOrders}
              processing={analytics.processingOrders}
            />
          </div>

          <button
            onClick={() => onNavigate("Orders")}
            className="mt-7 flex w-full items-center justify-between border-t border-[#efede7] pt-4 text-sm font-semibold text-[#b17b37] hover:text-[#8e6029]"
          >
            View all orders
            <ArrowRight size={16} />
          </button>
        </section>
      </div>

      {/* Products and quick analytics */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Top selling products */}
        <section className="rounded-2xl border border-[#e9e6dd] bg-white p-5 shadow-sm sm:p-6 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#302e26]">
                Top Selling Products
              </h2>
              <p className="mt-1 text-sm text-[#898579]">
                Best-performing items by quantity sold
              </p>
            </div>

            <button
              onClick={() => onNavigate("Products")}
              className="text-sm font-semibold text-[#b17b37] hover:underline"
            >
              Products
            </button>
          </div>

          {analytics.topProducts.length === 0 ? (
            <div className="mt-8 rounded-xl bg-[#faf9f6] p-8 text-center">
              <Boxes className="mx-auto text-[#aaa59a]" size={32} />
              <p className="mt-3 text-sm font-medium text-[#69665c]">
                No product sales data yet
              </p>
              <p className="mt-1 text-xs text-[#898579]">
                Successful orders will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-5">
              {analytics.topProducts.map(([name, quantity], index) => (
                <div key={name}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#f4f1ea] text-xs font-bold text-[#8d7959]">
                        {index + 1}
                      </span>

                      <span className="truncate text-sm font-medium text-[#36342b]">
                        {name}
                      </span>
                    </div>

                    <span className="shrink-0 text-sm font-semibold text-[#69665c]">
                      {quantity} sold
                    </span>
                  </div>

                  <div className="ml-11 h-2 overflow-hidden rounded-full bg-[#f0eee8]">
                    <div
                      className="h-full rounded-full bg-[#bd873d]"
                      style={{
                        width: `${(quantity / maxProductSales) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Business snapshot */}
        <section className="rounded-2xl border border-[#e9e6dd] bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-lg font-bold text-[#302e26]">
            Business Snapshot
          </h2>
          <p className="mt-1 text-sm text-[#898579]">
            Current business statistics
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center justify-between rounded-xl bg-[#faf9f6] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#e9f0ff] text-[#5478c8]">
                  <ShoppingBag size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#46443a]">
                    Total Orders
                  </p>
                  <p className="text-xs text-[#898579]">All-time orders</p>
                </div>
              </div>
              <p className="text-lg font-bold text-[#302e26]">{totalOrders}</p>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#faf9f6] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#fff2db] text-[#b47b30]">
                  <Clock3 size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#46443a]">
                    Pending Orders
                  </p>
                  <p className="text-xs text-[#898579]">Needs attention</p>
                </div>
              </div>
              <p className="text-lg font-bold text-[#302e26]">
                {analytics.pendingOrders}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#faf9f6] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#e5f4e9] text-[#44845a]">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#46443a]">
                    Completed Orders
                  </p>
                  <p className="text-xs text-[#898579]">Successful orders</p>
                </div>
              </div>
              <p className="text-lg font-bold text-[#302e26]">
                {analytics.successfulOrders}
              </p>
            </div>

            <div className="flex items-center justify-between rounded-xl bg-[#faf9f6] p-4">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-lg bg-[#f1e9f8] text-[#8a64ad]">
                  <TrendingUp size={18} />
                </div>
                <div>
                  <p className="text-sm font-medium text-[#46443a]">
                    Promotions
                  </p>
                  <p className="text-xs text-[#898579]">Available promotions</p>
                </div>
              </div>
              <p className="text-lg font-bold text-[#302e26]">
                {promotions.length}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Recent Orders */}
      <section className="overflow-hidden rounded-2xl border border-[#e9e6dd] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
          <div>
            <h2 className="text-lg font-bold text-[#302e26]">
              Recent Orders
            </h2>
            <p className="mt-1 text-sm text-[#898579]">
              Latest customer orders
            </p>
          </div>

          <button
            onClick={() => onNavigate("Orders")}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#b17b37] hover:underline"
          >
            View all
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px]">
            <thead>
              <tr className="border-y border-[#efede7] bg-[#faf9f6] text-left">
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                  Order
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                  Customer
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                  Date
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                  Amount
                </th>
                <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                  Status
                </th>
              </tr>
            </thead>

            <tbody>
              {analytics.sortedOrders.slice(0, 5).map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-[#efede7] last:border-0 hover:bg-[#fcfbf8]"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-[#38362d]">
                      #{order.orderNumber || order.id}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <span className="text-sm text-[#575449]">
                      {order.customerName || "Customer"}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-sm text-[#777468]">
                    {shortDateTime(order.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-sm font-semibold text-[#38362d]">
                    {money(Number(order.total || 0))}
                  </td>

                  <td className="px-5 py-4">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))}

              {analytics.sortedOrders.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center">
                    <ShoppingBag
                      size={30}
                      className="mx-auto text-[#aaa59a]"
                    />
                    <p className="mt-3 text-sm text-[#777468]">
                      No orders found yet.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recent Transactions */}
      {transactions.length > 0 && (
        <section className="overflow-hidden rounded-2xl border border-[#e9e6dd] bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-[#302e26]">
                Recent Transactions
              </h2>
              <p className="mt-1 text-sm text-[#898579]">
                Latest payment activity
              </p>
            </div>

            <button
              onClick={() => onNavigate("Transactions")}
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#b17b37] hover:underline"
            >
              View transactions
              <ArrowRight size={16} />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px]">
              <thead>
                <tr className="border-y border-[#efede7] bg-[#faf9f6] text-left">
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                    Transaction
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                    Payment Method
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                    Date
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                    Amount
                  </th>
                  <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-[#898579]">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody>
                {analytics.sortedTransactions.slice(0, 5).map((transaction) => (
                  <tr
                    key={transaction.id}
                    className="border-b border-[#efede7] last:border-0 hover:bg-[#fcfbf8]"
                  >
                    <td className="px-5 py-4">
                      <span className="text-sm font-semibold text-[#38362d]">
                        {transaction.transactionId ||
                          transaction.transactionName ||
                          `TXN-${transaction.id}`}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777468]">
                      {transaction.paymentGateway ||
                        transaction.provider ||
                        transaction.type ||
                        "Online"}
                    </td>

                    <td className="px-5 py-4 text-sm text-[#777468]">
                      {shortDate(transaction.createdAt)}
                    </td>

                    <td className="px-5 py-4 text-sm font-semibold text-[#38362d]">
                      {money(Number(transaction.amount || 0))}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={transaction.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Quick shortcuts */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          onClick={() => onNavigate("Products")}
          className="group flex items-center justify-between rounded-2xl border border-[#e9e6dd] bg-white p-5 text-left transition hover:border-[#bd873d] hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#f8eddd] text-[#b47b30]">
              <Package size={20} />
            </div>
            <div>
              <p className="font-semibold text-[#302e26]">Manage Products</p>
              <p className="mt-1 text-xs text-[#898579]">
                Update your catalog
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-[#aaa59a] transition group-hover:translate-x-1 group-hover:text-[#bd873d]"
          />
        </button>

        <button
          onClick={() => onNavigate("Orders")}
          className="group flex items-center justify-between rounded-2xl border border-[#e9e6dd] bg-white p-5 text-left transition hover:border-[#bd873d] hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#e9f0ff] text-[#5478c8]">
              <ShoppingBag size={20} />
            </div>
            <div>
              <p className="font-semibold text-[#302e26]">Manage Orders</p>
              <p className="mt-1 text-xs text-[#898579]">
                Review and process orders
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-[#aaa59a] transition group-hover:translate-x-1 group-hover:text-[#bd873d]"
          />
        </button>

        <button
          onClick={() => onNavigate("Transactions")}
          className="group flex items-center justify-between rounded-2xl border border-[#e9e6dd] bg-white p-5 text-left transition hover:border-[#bd873d] hover:shadow-sm"
        >
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#e5f4e9] text-[#44845a]">
              <Wallet size={20} />
            </div>
            <div>
              <p className="font-semibold text-[#302e26]">Transactions</p>
              <p className="mt-1 text-xs text-[#898579]">
                Track payment activity
              </p>
            </div>
          </div>
          <ArrowRight
            size={18}
            className="text-[#aaa59a] transition group-hover:translate-x-1 group-hover:text-[#bd873d]"
          />
        </button>
      </div>
    </div>
  );
}
