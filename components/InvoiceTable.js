'use client';

import { useState } from 'react';
import { Trash2, Plus, User, ShoppingBag, CreditCard, Box } from 'lucide-react';

export default function InvoiceTable({ 
  customerName, 
  setCustomerName, 
  items, 
  setItems, 
  onSave, 
  onExport,
  isSaving 
}) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount);
  };

  const updateItem = (index, field, value) => {
    const newItems = [...items];
    if (field === 'product_name') {
      newItems[index][field] = value;
    } else {
      newItems[index][field] = parseFloat(value) || 0;
    }
    setItems(newItems);
  };

  const removeItem = (index) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const addItem = () => {
    setItems([...items, { product_name: '', quantity: 1, unit_price: 0 }]);
  };

  const total = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 mb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header Card - Customer Info */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 p-4 md:p-6">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2 text-slate-500 text-sm font-semibold uppercase tracking-wider">
            <User className="w-4 h-4" />
            <span>Thông tin khách hàng</span>
          </div>
          <div className="relative group">
            <input
              type="text"
              placeholder="Ví dụ: Anh Hùng, Chị Lan..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full pl-0 pr-4 py-2 bg-transparent border-b-2 border-slate-100 focus:border-primary text-xl font-bold text-slate-900 transition-all outline-none placeholder:text-slate-300"
            />
          </div>
        </div>
      </div>

      {/* Product List Card */}
      <div className="bg-white rounded-2xl shadow-soft border border-slate-100 overflow-hidden">
        {/* Desktop Header (Hidden on Mobile) */}
        <div className="hidden md:grid grid-cols-12 gap-4 px-6 py-4 bg-slate-50 border-b border-slate-100 text-slate-500 text-xs font-bold uppercase tracking-wider">
          <div className="col-span-5 flex items-center gap-2"><Box className="w-3 h-3"/> Sản phẩm</div>
          <div className="col-span-2 text-center">Số lượng</div>
          <div className="col-span-2 text-right">Đơn giá</div>
          <div className="col-span-2 text-right">Thành tiền</div>
          <div className="col-span-1"></div>
        </div>

        {/* Content Body */}
        <div className="divide-y divide-slate-100">
          {items.length === 0 ? (
            <div className="py-12 text-center text-slate-400 italic">
              <ShoppingBag className="w-12 h-12 mx-auto mb-3 opacity-20" />
              Chưa có sản phẩm nào. Hãy bấm để nói hoặc thêm mới.
            </div>
          ) : (
            items.map((item, index) => (
              <div key={index} className="px-4 py-4 md:px-6 md:py-4 hover:bg-slate-50/50 transition-colors group">
                {/* Responsive Layout Grid */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                  
                  {/* Tên sản phẩm */}
                  <div className="col-span-1 md:col-span-5 space-y-1">
                    <label className="text-[10px] md:hidden font-bold text-slate-400 uppercase">Sản phẩm</label>
                    <input
                      type="text"
                      placeholder="Tên sản phẩm..."
                      value={item.product_name}
                      onChange={(e) => updateItem(index, 'product_name', e.target.value)}
                      className="w-full bg-slate-50/50 md:bg-transparent px-3 py-2 md:p-0 rounded-lg border border-transparent focus:border-blue-100 focus:bg-blue-50/30 text-slate-800 font-medium outline-none transition-all placeholder:text-slate-300"
                    />
                  </div>

                  {/* Số lượng */}
                  <div className="col-span-1 md:col-span-2 flex md:justify-center items-center gap-4 md:gap-0">
                    <div className="flex-1 md:flex-none">
                      <label className="text-[10px] md:hidden font-bold text-slate-400 uppercase block mb-1">SL</label>
                      <input
                        type="number"
                        min="1"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                        className="w-full md:text-center bg-slate-50/50 md:bg-transparent px-3 py-2 md:p-0 rounded-lg border border-transparent focus:border-blue-100 text-slate-800 outline-none"
                      />
                    </div>

                    {/* Nút xóa Mobile (hiện bên cạnh SL) */}
                    <button
                      onClick={() => removeItem(index)}
                      className="md:hidden p-2 text-red-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Đơn giá */}
                  <div className="col-span-1 md:col-span-2 space-y-1">
                    <label className="text-[10px] md:hidden font-bold text-slate-400 uppercase">Đơn giá</label>
                    <div className="relative">
                      <input
                        type="number"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', e.target.value)}
                        className="w-full md:text-right bg-slate-50/50 md:bg-transparent px-3 py-2 md:p-0 rounded-lg border border-transparent focus:border-blue-100 text-slate-900 font-mono outline-none"
                      />
                    </div>
                  </div>

                  {/* Thành tiền */}
                  <div className="col-span-1 md:col-span-2 space-y-1">
                    <label className="text-[10px] md:hidden font-bold text-slate-400 uppercase">Thành tiền</label>
                    <div className="md:text-right font-bold text-blue-600 font-mono py-1">
                      {formatCurrency(item.quantity * item.unit_price)}
                    </div>
                  </div>

                  {/* Nút xóa Desktop */}
                   <div className="hidden md:block col-span-1 text-right">
                    <button
                      onClick={() => removeItem(index)}
                      className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer actions */}
        <div className="px-6 py-6 bg-slate-50/80 border-t border-slate-100">
           <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <button
              onClick={addItem}
              className="w-full md:w-auto flex justify-center items-center gap-2 px-4 py-2 text-sm font-bold text-primary hover:bg-primary/10 rounded-xl transition-all"
            >
              <Plus className="w-4 h-4" /> Thêm thủ công
            </button>

            <div className="flex flex-col md:flex-row items-center gap-6 w-full md:w-auto">
              <div className="flex items-center gap-4 bg-white px-6 py-3 rounded-2xl border border-slate-200 shadow-sm w-full md:w-auto">
                <CreditCard className="w-5 h-5 text-slate-400" />
                <div className="flex flex-col">
                  <span className="text-[10px] uppercase font-bold text-slate-400 leading-none mb-1">Tổng tiền thanh toán</span>
                  <span className="text-2xl font-black text-slate-900 font-mono leading-none">
                    {formatCurrency(total)}
                  </span>
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 w-full md:w-auto">
                 <button
                  onClick={onSave}
                  disabled={isSaving || items.length === 0}
                  className="flex-1 md:flex-none px-6 py-3 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-all shadow-xl active:scale-95 disabled:opacity-30 disabled:grayscale"
                >
                  {isSaving ? 'Đang lưu...' : 'Lưu'}
                </button>
                <button
                  onClick={() => onExport('a4')}
                  disabled={items.length === 0}
                  className="flex-1 md:flex-none px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95 text-sm"
                >
                  Xuất A4
                </button>
                <button
                  onClick={() => onExport('thermal')}
                  disabled={items.length === 0}
                  className="flex-1 md:flex-none px-4 py-3 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-all shadow-sm active:scale-95 text-sm"
                >
                  In 80mm
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
