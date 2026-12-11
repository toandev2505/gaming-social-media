"use client";

import {
  Plus,
  ArrowUpRight,
  Download,
  Wallet as WalletIcon,
  Coins,
  Building2,
  Heart,
  Gift,
  Banknote,
  X,
} from "lucide-react";
import { Header } from "@/shared/components/layout/Header";
import { Sidebar } from "@/shared/components/layout/Sidebar";
import { Footer } from "@/shared/components/layout/Footer";
import {
  DateRangeFilter,
  TransactionFilterType,
  formatCoins,
  formatMoney,
  formatTxDate,
  getStatusLabel,
  getTransactionTitle,
  useWalletViewModel,
} from "../viewmodels/useWalletViewModel";

function renderTxIcon(type: string) {
  switch (type) {
    case "TOP_UP":
      return <Plus className="w-4 h-4 text-[#b8f53b]" />;
    case "DONATION_SENT":
    case "DONATION_RECEIVED":
      return <Heart className="w-4 h-4 text-zinc-300" />;
    case "WITHDRAWAL":
      return <ArrowUpRight className="w-4 h-4 text-zinc-300" />;
    case "ADJUSTMENT":
      return <Gift className="w-4 h-4 text-zinc-300" />;
    default:
      return <Banknote className="w-4 h-4 text-zinc-300" />;
  }
}

export function WalletView() {
  const vm = useWalletViewModel();

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col">
      <Header
        searchValue={vm.searchKeyword}
        onSearchChange={vm.setSearchKeyword}
      />

      <div className="flex-1 flex">
        <Sidebar />

        <main className="flex-1 px-5 py-6 lg:px-8 space-y-6 max-w-[1440px] mx-auto w-full">
          {/* Page Header */}
          <div>
            <h1 className="text-2xl lg:text-[26px] font-bold tracking-tight text-white">
              Ví / Tài chính
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Tổng quan số dư xu, thu nhập nhà sáng tạo và lịch sử thanh toán của bạn.
            </p>
          </div>

          {/* Alerts */}
          {vm.errorMessage && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-800/70 text-xs text-red-300 flex items-center justify-between">
              <span>{vm.errorMessage}</span>
              <button
                type="button"
                onClick={vm.refresh}
                className="px-2.5 py-1 rounded bg-red-900/70 text-white cursor-pointer"
              >
                Thử lại
              </button>
            </div>
          )}

          {vm.feedbackMessage && (
            <div className="p-3.5 rounded-xl bg-[#b8f53b]/10 border border-[#b8f53b]/30 text-xs text-[#b8f53b]">
              {vm.feedbackMessage}
            </div>
          )}

          {/* Top Balance Cards (2 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Coin Balance Card */}
            <section className="rounded-2xl border border-[#b8f53b]/30 bg-gradient-to-br from-[#161b10] via-[#111312] to-[#0e0f10] p-5 flex flex-col justify-between min-h-[146px]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  Tổng số dư xu
                </span>
                <Coins className="w-4 h-4 text-[#b8f53b]" />
              </div>

              <div className="my-3 flex items-center justify-between gap-3">
                <div className="text-3xl font-bold tracking-tight text-[#b8f53b]">
                  {vm.loading ? "..." : formatCoins(vm.coinBalance)}
                </div>

                <button
                  type="button"
                  onClick={() => vm.setTopUpModalOpen(true)}
                  className="h-9 px-3.5 rounded-lg bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center gap-1.5 transition cursor-pointer shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nạp xu</span>
                </button>
              </div>

              <p className="text-[11px] text-zinc-400">
                Xu LeeMed · Dùng xu để ủng hộ các nhà sáng tạo nội dung yêu thích.
              </p>
            </section>

            {/* Cash Balance Card */}
            <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] p-5 flex flex-col justify-between min-h-[146px]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-zinc-300">
                  Số dư tiền mặt
                </span>
                <WalletIcon className="w-4 h-4 text-zinc-400" />
              </div>

              <div className="my-3 flex items-center justify-between gap-3">
                <div className="text-3xl font-bold tracking-tight text-white">
                  {vm.loading ? "..." : formatMoney(vm.cashBalance)}
                </div>

                <a
                  href="#request-withdrawal-card"
                  className="h-9 px-3.5 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 font-medium text-xs inline-flex items-center gap-1.5 transition shrink-0"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-[#b8f53b]" />
                  <span>Yêu cầu rút tiền</span>
                </a>
              </div>

              <p className="text-[11px] text-zinc-500">
                USD · Thu nhập khả dụng của nhà sáng tạo, sẵn sàng rút về ngân hàng.
              </p>
            </section>
          </div>

          {/* Main Grid: Left (8 cols) Transaction History + Explained | Right (4 cols) Withdrawal + Payout Account */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            {/* Left Column (8 cols) */}
            <div className="xl:col-span-8 space-y-5">
              {/* Transaction History Box */}
              <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-base font-bold text-white">
                      Lịch sử giao dịch
                    </h2>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Toàn bộ hoạt động ví · Hiển thị {vm.transactions.length} giao dịch
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={vm.exportTransactionsCsv}
                    className="h-8 px-3 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Xuất CSV</span>
                  </button>
                </div>

                {/* Filter Dropdowns */}
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    aria-label="Lọc loại giao dịch"
                    value={vm.txTypeFilter}
                    onChange={(e) =>
                      vm.setTxTypeFilter(e.target.value as TransactionFilterType)
                    }
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 outline-none focus:border-[#b8f53b] cursor-pointer"
                  >
                    <option value="ALL">Tất cả giao dịch</option>
                    <option value="TOP_UP">Nạp xu</option>
                    <option value="DONATION_SENT">Ủng hộ streamer</option>
                    <option value="DONATION_RECEIVED">Nhận donate</option>
                    <option value="WITHDRAWAL">Rút tiền</option>
                    <option value="ADJUSTMENT">Điều chỉnh</option>
                  </select>

                  <select
                    aria-label="Lọc khoảng thời gian"
                    value={vm.dateFilter}
                    onChange={(e) =>
                      vm.setDateFilter(e.target.value as DateRangeFilter)
                    }
                    className="h-8 px-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 outline-none focus:border-[#b8f53b] cursor-pointer"
                  >
                    <option value="all">Tất cả thời gian</option>
                    <option value="7d">7 ngày qua</option>
                    <option value="30d">30 ngày qua</option>
                  </select>
                </div>

                {/* Transactions Table */}
                {vm.loading ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 4 }).map((_, idx) => (
                      <div
                        key={idx}
                        className="h-14 rounded-xl bg-zinc-900/60 animate-pulse"
                      />
                    ))}
                  </div>
                ) : vm.transactions.length === 0 ? (
                  <div className="py-10 text-center text-xs text-zinc-400">
                    Chưa có giao dịch nào phù hợp với bộ lọc hiện tại.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-zinc-800/80 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                          <th className="py-2.5 pr-3">Giao dịch</th>
                          <th className="py-2.5 px-3">Ngày giờ</th>
                          <th className="py-2.5 px-3 text-right">Giá trị</th>
                          <th className="py-2.5 pl-3 text-right">Trạng thái</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800/50 text-xs">
                        {vm.transactions.map((tx) => {
                          const { dateText, timeText } = formatTxDate(
                            tx.createdAt
                          );
                          const coinsNum = Number(tx.coins ?? 0);
                          const amountNum = Number(tx.amount ?? 0);
                          const isPositive =
                            tx.type === "TOP_UP" ||
                            tx.type === "DONATION_RECEIVED" ||
                            coinsNum > 0;

                          return (
                            <tr
                              key={tx.id}
                              className="hover:bg-zinc-900/40 transition"
                            >
                              <td className="py-3 pr-3">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0">
                                    {renderTxIcon(tx.type)}
                                  </div>
                                  <div>
                                    <p className="font-semibold text-white">
                                      {getTransactionTitle(tx.type)}
                                    </p>
                                    <p className="text-[11px] text-zinc-500">
                                      {tx.description || `Mã GD #${tx.id}`}
                                    </p>
                                  </div>
                                </div>
                              </td>

                              <td className="py-3 px-3 text-[11px]">
                                <div className="text-zinc-300">{dateText}</div>
                                {timeText && (
                                  <div className="text-zinc-500">{timeText}</div>
                                )}
                              </td>

                              <td className="py-3 px-3 text-right font-semibold">
                                {coinsNum !== 0 ? (
                                  <span
                                    className={
                                      coinsNum > 0
                                        ? "text-[#b8f53b]"
                                        : "text-zinc-200"
                                    }
                                  >
                                    {coinsNum > 0 ? "+" : ""}
                                    {formatCoins(coinsNum)} xu
                                  </span>
                                ) : (
                                  <span
                                    className={
                                      isPositive
                                        ? "text-[#b8f53b]"
                                        : "text-zinc-200"
                                    }
                                  >
                                    {amountNum > 0 ? "+" : ""}
                                    {formatMoney(amountNum)}
                                  </span>
                                )}
                              </td>

                              <td className="py-3 pl-3 text-right">
                                <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] text-zinc-300 bg-zinc-900 border border-zinc-800">
                                  {getStatusLabel(tx.status)}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                <div className="pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>Hiển thị {vm.transactions.length} giao dịch</span>
                  <span>Múi giờ hệ thống</span>
                </div>
              </section>

              {/* Balances Explained Box */}
              <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] p-5 space-y-2">
                <h3 className="text-sm font-bold text-white">
                  Giải thích về số dư ví của bạn
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  • <strong className="text-zinc-200">Số dư xu</strong> dùng để tặng quà, ủng hộ nhà sáng tạo và tham gia các hoạt động tương tác trên LeeMed. Xu không thể quy đổi trực tiếp ngược lại thành tiền mặt.
                </p>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  • <strong className="text-zinc-200">Số dư tiền mặt</strong> ghi nhận thu nhập khả dụng của bạn. Khi gửi yêu cầu rút tiền, hệ thống sẽ chuyển khoản về tài khoản ngân hàng đã liên kết.
                </p>
              </section>
            </div>

            {/* Right Column (4 cols): Request Withdrawal + Payout Account */}
            <div className="xl:col-span-4 space-y-5">
              {/* Request Withdrawal Card */}
              <section
                id="request-withdrawal-card"
                className="rounded-2xl border border-zinc-800/80 bg-[#121215] p-5 space-y-4"
              >
                <div>
                  <h2 className="text-base font-bold text-white">
                    Yêu cầu rút tiền
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Chuyển thu nhập tiền mặt khả dụng về tài khoản ngân hàng đã liên kết.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <label
                      htmlFor="withdraw-amount"
                      className="text-zinc-400"
                    >
                      Số tiền rút (USD)
                    </label>
                    <button
                      type="button"
                      onClick={vm.setMaxWithdrawAmount}
                      className="text-[#b8f53b] hover:underline text-[11px] font-medium cursor-pointer"
                    >
                      Dùng tối đa
                    </button>
                  </div>

                  <div className="relative flex items-center rounded-xl border border-zinc-800 bg-zinc-950 px-3.5 h-12 focus-within:border-[#b8f53b]">
                    <span className="text-zinc-400 font-semibold mr-1.5">$</span>
                    <input
                      id="withdraw-amount"
                      type="number"
                      step="0.01"
                      min="0"
                      value={vm.withdrawAmountInput}
                      onChange={(e) => vm.setWithdrawAmountInput(e.target.value)}
                      className="w-full bg-transparent text-lg font-bold text-white outline-none"
                    />
                    <span className="text-[11px] font-semibold text-zinc-500 ml-2">
                      USD
                    </span>
                  </div>

                  <p className="text-[11px] text-zinc-500">
                    Khả dụng: {formatMoney(vm.cashBalance)}
                  </p>
                </div>

                {/* Calculation Breakdown */}
                <div className="space-y-2 pt-2 border-t border-zinc-800/70 text-xs">
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Phí chuyển khoản</span>
                    <span className="text-zinc-200">
                      {formatMoney(vm.transferFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Thực nhận</span>
                    <span className="font-semibold text-white">
                      {formatMoney(vm.youWillReceive)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-400">
                    <span>Số dư sau khi rút</span>
                    <span className="text-zinc-200">
                      {formatMoney(vm.balanceAfterWithdraw)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={vm.submitWithdrawal}
                  disabled={vm.withdrawSubmitting}
                  className="w-full h-10 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-50 transition cursor-pointer"
                >
                  <ArrowUpRight className="w-4 h-4" />
                  <span>
                    {vm.withdrawSubmitting
                      ? "Đang gửi yêu cầu..."
                      : `Yêu cầu rút ${formatMoney(vm.withdrawAmount)}`}
                  </span>
                </button>

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Yêu cầu rút tiền sẽ được xử lý sau khi được duyệt. Vui lòng kiểm tra kỹ thông tin tài khoản nhận tiền.
                </p>
              </section>

              {/* Payout Account Card */}
              <section className="rounded-2xl border border-zinc-800/80 bg-[#121215] p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">
                    Tài khoản nhận tiền
                  </h3>
                  <Building2 className="w-4 h-4 text-zinc-400" />
                </div>

                {vm.activeBankAccount ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-white">
                      {vm.activeBankAccount.bankName} ·{" "}
                      <span className="text-zinc-300 font-normal">
                        {vm.activeBankAccount.accountNumber}
                      </span>
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      Chủ tài khoản: {vm.activeBankAccount.accountHolderName}
                    </p>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#b8f53b]/15 border border-[#b8f53b]/30 text-[10px] font-bold uppercase tracking-wider text-[#b8f53b]">
                      Đã liên kết · Sẵn sàng chi trả
                    </span>
                  </div>
                ) : (
                  <p className="text-xs text-zinc-400">
                    Bạn chưa liên kết tài khoản ngân hàng nào.
                  </p>
                )}

                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => vm.setBankModalOpen(true)}
                    className="text-xs font-medium text-zinc-200 hover:text-[#b8f53b] underline underline-offset-4 transition cursor-pointer"
                  >
                    {vm.activeBankAccount
                      ? "Tài khoản ngân hàng đã liên kết - Thêm / Quản lý"
                      : "+ Liên kết tài khoản ngân hàng"}
                  </button>
                </div>

                <p className="text-[11px] text-zinc-500 leading-relaxed">
                  Thông tin tài khoản ngân hàng của bạn được lưu trữ an toàn cho các đợt thanh toán.
                </p>
              </section>
            </div>
          </div>

          <p className="text-center text-[11px] text-zinc-500 pt-1">
            • Dữ liệu số dư và lịch sử giao dịch đồng bộ trực tiếp từ hệ thống ví LeeMed.
          </p>
        </main>
      </div>

      <Footer />

      {/* Modal Nạp Xu (/api/v1/wallets/me/top-up) */}
      {vm.topUpModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">Nạp xu vào ví</h2>
              <button
                type="button"
                onClick={() => vm.setTopUpModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Số tiền nạp (USD) *
                </label>
                <input
                  type="number"
                  min="1"
                  step="1"
                  value={vm.topUpAmountInput}
                  onChange={(e) => vm.setTopUpAmountInput(e.target.value)}
                  className="w-full h-10 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-sm text-white outline-none focus:border-[#b8f53b]"
                />
                <p className="text-[11px] text-[#b8f53b] mt-1.5">
                  Ước tính nhận:{" "}
                  {formatCoins(Math.max(0, Number(vm.topUpAmountInput || 0) * 100))}{" "}
                  xu
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => vm.setTopUpModalOpen(false)}
                disabled={vm.topUpSubmitting}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={vm.submitTopUp}
                disabled={vm.topUpSubmitting}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs disabled:opacity-50 cursor-pointer"
              >
                {vm.topUpSubmitting ? "Đang nạp..." : "Xác nhận nạp xu"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Thêm Tài Khoản Ngân Hàng (/api/v1/wallets/me/bank-accounts) */}
      {vm.bankModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-950 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white">
                Liên kết tài khoản ngân hàng
              </h2>
              <button
                type="button"
                onClick={() => vm.setBankModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {vm.bankAccounts.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-[11px] text-zinc-400">
                  Tài khoản đã liên kết:
                </p>
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {vm.bankAccounts.map((acc) => (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => {
                        vm.setSelectedBankId(acc.id);
                        vm.setBankModalOpen(false);
                      }}
                      className={`w-full p-2.5 rounded-xl border text-left text-xs flex items-center justify-between cursor-pointer ${
                        vm.activeBankAccount?.id === acc.id
                          ? "border-[#b8f53b] bg-[#b8f53b]/10 text-white"
                          : "border-zinc-800 bg-zinc-900 text-zinc-300"
                      }`}
                    >
                      <span>
                        <strong>{acc.bankName}</strong> · {acc.accountNumber}
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        {acc.accountHolderName}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 pt-1">
              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Tên ngân hàng *
                </label>
                <input
                  type="text"
                  value={vm.bankNameInput}
                  onChange={(e) => vm.setBankNameInput(e.target.value)}
                  placeholder="Ví dụ: VPBank, Vietcombank, MB Bank..."
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Số tài khoản *
                </label>
                <input
                  type="text"
                  value={vm.accountNumberInput}
                  onChange={(e) => vm.setAccountNumberInput(e.target.value)}
                  placeholder="Nhập số tài khoản"
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>

              <div>
                <label className="block text-xs text-zinc-400 mb-1">
                  Tên chủ tài khoản *
                </label>
                <input
                  type="text"
                  value={vm.accountHolderInput}
                  onChange={(e) => vm.setAccountHolderInput(e.target.value)}
                  placeholder="IN HOA KHÔNG DẤU"
                  className="w-full h-9 rounded-lg border border-zinc-800 bg-zinc-900 px-3 text-xs text-white outline-none focus:border-[#b8f53b]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => vm.setBankModalOpen(false)}
                disabled={vm.bankSubmitting}
                className="h-9 px-4 rounded-xl border border-zinc-800 bg-zinc-900 text-xs font-medium text-zinc-300 hover:text-white cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={vm.submitAddBankAccount}
                disabled={vm.bankSubmitting}
                className="h-9 px-4 rounded-xl bg-[#b8f53b] hover:bg-[#c6ff4d] text-zinc-950 font-semibold text-xs disabled:opacity-50 cursor-pointer"
              >
                {vm.bankSubmitting ? "Đang lưu..." : "Lưu tài khoản"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}