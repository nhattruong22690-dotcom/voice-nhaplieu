'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, Download, FileText, ShoppingCart } from 'lucide-react';

export default function PreviewModal({ isOpen, onClose, onConfirm, customerName, items, type }) {
  if (!isOpen) return null;

  const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          className="relative w-full max-w-2xl bg-slate-50 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 bg-white border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-slate-800">
              {type === 'a4' ? <FileText className="w-5 h-5 text-blue-500" /> : <ShoppingCart className="w-5 h-5 text-emerald-500" />}
              Xem trước: {type === 'a4' ? 'Hóa đơn A4' : 'Biên lai 80mm'}
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          {/* Preview Area */}
          <div className="flex-1 overflow-y-auto p-6 md:p-12 flex justify-center bg-slate-200/50">
            <div 
              className={`bg-white shadow-lg p-8 transition-all duration-500 ${
                type === 'a4' ? 'w-full max-w-[210mm] min-h-[297mm]' : 'w-[80mm] min-h-[150mm]'
              }`}
              style={{ fontFamily: 'var(--font-inter), sans-serif' }}
            >
              {/* Paper Content */}
              <div className="text-center mb-8">
                <h1 className={`font-bold text-slate-900 ${type === 'a4' ? 'text-3xl' : 'text-xl'}`}>
                  {type === 'a4' ? 'HÓA ĐƠN BÁN HÀNG' : 'BIÊN LAI BÁN HÀNG'}
                </h1>
                <p className="text-slate-500 text-xs mt-1">Mã số: INV-PREVIEW</p>
              </div>

              <div className="mb-6 space-y-1 text-sm text-slate-700">
                <div className="flex justify-between">
                  <span className="font-semibold">Khách hàng:</span>
                  <span>{customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-semibold">Ngày xuất:</span>
                  <span>{new Date().toLocaleDateString('vi-VN')}</span>
                </div>
              </div>

              {type === 'a4' ? (
                <table className="w-full text-sm mb-8 border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2 text-left font-semibold">SP</th>
                      <th className="py-2 text-center font-semibold">SL</th>
                      <th className="py-2 text-right font-semibold">Thành tiền</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {items.map((item, i) => (
                      <tr key={i}>
                        <td className="py-3 text-slate-800">{item.product_name}</td>
                        <td className="py-3 text-center text-slate-600">{item.quantity}</td>
                        <td className="py-3 text-right font-medium">
                          {new Intl.NumberFormat('vi-VN').format(item.quantity * item.unit_price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="space-y-4 mb-6 border-t border-dashed border-slate-300 pt-4">
                  {items.map((item, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-bold uppercase text-slate-800">{item.product_name}</div>
                      <div className="flex justify-between text-slate-600">
                        <span>{item.quantity} x {new Intl.NumberFormat('vi-VN').format(item.unit_price)}</span>
                        <span>{new Intl.NumberFormat('vi-VN').format(item.quantity * item.unit_price)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className={`border-t border-slate-200 pt-4 flex justify-between items-end ${type === 'a4' ? '' : 'border-dashed'}`}>
                <span className="font-bold text-slate-900">TỔNG CỘNG:</span>
                <span className={`font-black text-slate-900 ${type === 'a4' ? 'text-2xl' : 'text-lg'}`}>
                  {new Intl.NumberFormat('vi-VN').format(totalAmount)} đ
                </span>
              </div>

              <div className="mt-12 text-center text-[10px] text-slate-400 italic">
                Cảm ơn Quý khách. Hẹn gặp lại!
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="px-6 py-6 bg-white border-t border-slate-200 flex flex-col md:flex-row gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-6 py-3 bg-slate-100 text-slate-600 rounded-2xl font-bold hover:bg-slate-200 transition-colors"
            >
              Quay lại chỉnh sửa
            </button>
            <button
              onClick={() => {
                onConfirm();
                onClose();
              }}
              className="flex-1 px-8 py-3 bg-primary text-white rounded-2xl font-bold hover:bg-primary-hover shadow-lg shadow-blue-100 flex items-center justify-center gap-2 transform active:scale-95 transition-all"
            >
              {type === 'thermal' ? <Printer className="w-5 h-5" /> : <Download className="w-5 h-5" />}
              Xác nhận & {type === 'thermal' ? 'In biên lai' : 'Tải PDF A4'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
