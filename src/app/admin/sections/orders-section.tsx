"use client";

import { FileText, PackageCheck, RotateCcw } from "lucide-react";
import { useState } from "react";
import type { OrderRecord } from "../types";
import { money, requestJson } from "../utils";
import { statusLabels } from "../constants";

type OrdersSectionProps = {
  orders: OrderRecord[];
  setOrders: React.Dispatch<React.SetStateAction<OrderRecord[]>>;
  setError: (message: string) => void;
};

export default function OrdersSection({ orders, setOrders, setError }: OrdersSectionProps) {
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState("");
  const pendingOrders = orders.filter((order) => order.status === "pending").length;
  const outForDelivery = orders.filter((order) => order.status === "out_for_delivery").length;

  function whatsappDeliveryIssue(status: "sent" | "not_opted_in" | "not_configured" | "failed") {
    if (status === "not_opted_in") return "The customer did not opt in to WhatsApp updates.";
    if (status === "not_configured") return "WhatsApp is not configured with the required approved template.";
    if (status === "failed") return "WhatsApp could not deliver the update.";
    return "";
  }

  async function sendInvoice(order: OrderRecord) {
    setError("");
    setActionMessage("");
    setActiveAction(`${order.id}:invoice`);
    try {
      const result = await requestJson<{
        whatsappInvoice?: { status: "sent" | "not_opted_in" | "not_configured" | "failed" };
      }>(`/api/admin/orders/${order.id}/invoice`, { method: "POST" });
      const status = result.whatsappInvoice?.status;
      if (status === "sent") {
        setActionMessage(`Invoice sent to ${order.phone} on WhatsApp.`);
      } else {
        setError(status ? whatsappDeliveryIssue(status) : "The invoice delivery status was not returned.");
      }
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : "The invoice could not be sent.");
    } finally {
      setActiveAction(null);
    }
  }

  async function refundOrder(order: OrderRecord) {
    const isPending = order.refundStatus === "pending";
    const confirmation = isPending
      ? `Send a WhatsApp update about the pending refund for order ${order.orderNumber}?`
      : `Refund the full ${money(order.total)} to the original Razorpay payment for order ${order.orderNumber}?`;
    if (!window.confirm(confirmation)) {
      return;
    }
    setError("");
    setActionMessage("");
    setActiveAction(`${order.id}:refund`);
    try {
      const result = await requestJson<{
        refundStatus?: "pending" | "processed";
        notificationOnly?: boolean;
        whatsappNotification?: { status: "sent" | "not_opted_in" | "not_configured" | "failed" };
      }>(`/api/admin/orders/${order.id}/refund`, { method: "POST" });
      if (result.refundStatus === "processed") {
        setOrders((current) =>
          current.map((entry) =>
            entry.id === order.id ? { ...entry, paymentStatus: "refunded" } : entry,
          ),
        );
      }
      const resultMessage = result.refundStatus === "processed"
        ? "Refund processed by Razorpay."
        : result.notificationOnly
          ? "Refund remains pending with Razorpay."
          : "Refund submitted; Razorpay reports it is pending.";
      const notificationStatus = result.whatsappNotification?.status;
      if (!notificationStatus) {
        setError(`${resultMessage} WhatsApp delivery status was not returned.`);
      } else if (notificationStatus !== "sent") {
        setError(`${resultMessage} ${whatsappDeliveryIssue(notificationStatus)}`);
      } else {
        setActionMessage(`${resultMessage} WhatsApp update sent to ${order.phone}.`);
      }
    } catch (refundError) {
      setError(refundError instanceof Error ? refundError.message : "The refund could not be processed.");
    } finally {
      setActiveAction(null);
    }
  }

  async function changeOrderStatus(order: OrderRecord, status: string) {
    setError("");
    setActionMessage("");
    try {
      const result = await requestJson<{
        whatsappNotification?: { status: "sent" | "not_opted_in" | "not_configured" | "failed" };
        whatsappInvoice?: { status: "sent" | "not_opted_in" | "not_configured" | "failed" };
      }>(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((current) => current.map((entry) => (entry.id === order.id ? { ...entry, status } : entry)));
      const deliveryStatuses = [
        result.whatsappNotification?.status,
        result.whatsappInvoice?.status,
      ];
      if (deliveryStatuses.includes("not_opted_in")) {
        setError("Order status updated, but this customer did not opt in to WhatsApp updates.");
      } else if (deliveryStatuses.includes("not_configured")) {
        setError("Order confirmed, but WhatsApp delivery is not configured. Set the Cloud API credentials and approved templates.");
      } else if (deliveryStatuses.includes("failed")) {
        setError("Order confirmed, but the WhatsApp confirmation or receipt could not be sent.");
      }
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Order status could not be updated.");
    }
  }

  async function changeOrderPaymentStatus(order: OrderRecord, paymentStatus: string) {
    setError("");
    setActionMessage("");
    try {
      await requestJson(`/api/admin/orders/${order.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status: order.status, paymentStatus }),
      });
      setOrders((current) => current.map((entry) => (entry.id === order.id ? { ...entry, paymentStatus } : entry)));
    } catch (updateError) {
      setError(updateError instanceof Error ? updateError.message : "Payment status could not be updated.");
    }
  }

  return (
    <>
      <div className="mb-6">
        <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#b0714f]">From your kitchen to their table</p>
        <h2 className="serif mt-2 text-3xl sm:text-4xl">The order board.</h2>
        <p className="mt-2 text-xs text-[#8b887e]">Review orders and keep each one moving.</p>
        {actionMessage && <p role="status" className="mt-3 rounded-xl bg-[#eef2e7] px-4 py-3 text-xs text-[#526343]">{actionMessage}</p>}
      </div>

      <div className="mb-5 grid gap-3 sm:grid-cols-3">
        {[["All orders", orders.length], ["Need a reply", pendingOrders], ["On their way", outForDelivery]].map(([label, count]) => (
          <div key={label} className="rounded-xl border border-[#e8e4da] bg-[#fffdf9] p-4">
            <p className="text-[10px] text-[#8b887e]">{label}</p>
            <p className="mt-2 text-2xl font-extrabold">{count}</p>
          </div>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#e8e4da] bg-[#fffdf9]">
        <table className="w-full min-w-[980px] border-collapse text-left">
          <thead>
            <tr className="bg-[#faf8f3] text-[9px] font-extrabold uppercase tracking-[0.1em] text-[#979387]">
              <th className="px-5 py-3">Order</th>
              <th className="px-5 py-3">Customer &amp; items</th>
              <th className="px-5 py-3">Requested delivery</th>
              <th className="px-5 py-3">Total</th>
              <th className="px-5 py-3">Payment</th>
              <th className="px-5 py-3">Status</th>
              <th className="px-5 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-t border-[#f0ece4] text-xs">
                <td className="px-5 py-4 font-bold">#{order.orderNumber}<p className="mt-1 text-[9px] font-normal text-[#8b887e]">{new Date(order.createdAt).toLocaleDateString("en-IN")}</p></td>
                <td className="px-5 py-4">
                  <p className="font-bold">{order.customerName}</p>
                  <p className="mt-1 text-[10px] text-[#8b887e]">{order.phone}</p>
                  <p className="mt-1 max-w-[220px] truncate text-[9px] text-[#8b887e]" title={order.deliveryAddress}>{order.deliveryAddress}</p>
                  <p className="mt-1 max-w-[220px] text-[9px] leading-4 text-[#8b887e]">{order.items.map((item) => `${item.productName} × ${item.quantity}`).join(", ")}</p>
                </td>
                <td className="px-5 py-4 text-[#69665c]">{new Date(order.requestedDeliveryAt).toLocaleString("en-IN")}</td>
                <td className="px-5 py-4 font-bold">{money(Number(order.total))}</td>
                <td className="px-5 py-4">
                  <label className="sr-only" htmlFor={`payment-${order.id}`}>Update payment status for order {order.orderNumber}</label>
                  <select id={`payment-${order.id}`} value={order.paymentStatus} onChange={(event) => changeOrderPaymentStatus(order, event.target.value)} className="rounded-lg border border-[#e6e1d7] bg-white px-2.5 py-2 text-[10px] capitalize outline-none focus:border-[#d95720]">
                    {["pending", "paid", "refunded"].map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td className="px-5 py-4">
                  <label className="sr-only" htmlFor={`order-${order.id}`}>Update status for order {order.orderNumber}</label>
                  <select id={`order-${order.id}`} value={order.status} onChange={(event) => changeOrderStatus(order, event.target.value)} className="rounded-lg border border-[#e6e1d7] bg-white px-2.5 py-2 text-[10px] outline-none focus:border-[#d95720]">
                    {Object.entries(statusLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </td>
                <td className="px-5 py-4">
                  <div className="flex flex-col items-start gap-2">
                    <button
                      type="button"
                      onClick={() => void sendInvoice(order)}
                      disabled={activeAction !== null}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e1d7] px-2.5 py-2 text-[9px] font-bold text-[#5b4b63] transition hover:border-[#712a82] hover:text-[#712a82] disabled:opacity-50"
                    >
                      <FileText size={12} />
                      {activeAction === `${order.id}:invoice` ? "Sending..." : "Send invoice"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void refundOrder(order)}
                      disabled={activeAction !== null || order.paymentMethod !== "razorpay" || (order.paymentStatus !== "paid" && order.refundStatus !== "pending")}
                      title={order.paymentMethod === "cod" ? "Cash on Delivery refunds must be handled manually." : undefined}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#e6e1d7] px-2.5 py-2 text-[9px] font-bold text-[#8a4439] transition hover:border-[#a44d36] hover:text-[#a44d36] disabled:opacity-50"
                    >
                      <RotateCcw size={12} />
                      {activeAction === `${order.id}:refund`
                        ? "Processing..."
                        : order.paymentMethod === "cod"
                          ? "Refund (manual)"
                          : order.refundStatus === "pending"
                            ? "Send refund update"
                          : order.paymentStatus === "refunded"
                            ? "Refunded"
                            : "Refund full"}
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && (
          <div className="px-5 py-14 text-center">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-[#f5efe4] text-[#b38762]"><PackageCheck size={20} /></span>
            <p className="mt-3 text-xs font-bold">No orders just yet.</p>
            <p className="mt-1 text-[10px] text-[#8b887e]">New online orders will appear here when checkout is connected.</p>
          </div>
        )}
      </div>
    </>
  );
}
