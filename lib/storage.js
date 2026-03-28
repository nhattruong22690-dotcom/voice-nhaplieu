'use client';

/**
 * Dịch vụ lưu trữ hóa đơn. 
 * Hiện tại sử dụng Browser LocalStorage. 
 * Sau này chuyển sang Supabase chỉ cần thay đổi nội dung hàm này.
 */
export const storageService = {
  // Lưu hóa đơn mới
  async saveInvoice(invoiceData) {
    try {
      // Giả lập độ trễ mạng nếu muốn trải nghiệm "thật" hơn
      await new Promise(resolve => setTimeout(resolve, 500));

      const invoices = this.getInvoices();
      const newInvoice = {
        id: crypto.randomUUID(),
        created_at: new Date().toISOString(),
        ...invoiceData,
        // Chuyển đổi ID để đồng nhất cấu trúc với Supabase nếu cần
      };

      invoices.unshift(newInvoice); // Đưa lên đầu danh sách
      localStorage.setItem('voice_invoices', JSON.stringify(invoices));
      
      return { data: newInvoice, error: null };
    } catch (error) {
      console.error('Local Storage Error:', error);
      return { data: null, error: error.message };
    }
  },

  // Lấy danh sách hóa đơn
  getInvoices() {
    if (typeof window === 'undefined') return [];
    const data = localStorage.getItem('voice_invoices');
    return data ? JSON.parse(data) : [];
  },

  // Xóa hóa đơn (nếu cần)
  deleteInvoice(id) {
    const invoices = this.getInvoices().filter(inv => inv.id !== id);
    localStorage.setItem('voice_invoices', JSON.stringify(invoices));
    return { error: null };
  }
};
