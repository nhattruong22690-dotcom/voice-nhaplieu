'use client';

import { useState, useEffect } from 'react';
import VoiceInput from '../components/VoiceInput';
import InvoiceTable from '../components/InvoiceTable';
import PreviewModal from '../components/PreviewModal';
import { storageService } from '../lib/storage';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import { CheckCircle, AlertCircle, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [status, setStatus] = useState({ type: null, message: '' });
  
  const [customerName, setCustomerName] = useState('Khách lẻ');
  const [items, setItems] = useState([]);
  
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewType, setPreviewType] = useState('a4');

  const handleTranscriptComplete = async (transcript) => {
    setIsProcessing(true);
    setStatus({ type: null, message: '' });

    try {
      const response = await fetch('/api/extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: transcript,
          currentInvoice: {
            customer_name: customerName,
            items: items
          }
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(`${data.error}: ${data.message || ''}`);
      }
      
      if (data.customer_name) setCustomerName(data.customer_name);
      if (data.items) {
        setItems(data.items);
        setStatus({ type: 'success', message: 'Hóa đơn đã được cập nhật!' });
      }
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: `Lỗi AI: ${error.message}` });
    } finally {
      setIsProcessing(false);
    }
  };

  const saveInvoice = async () => {
    if (items.length === 0) return;
    
    setIsSaving(true);
    setStatus({ type: null, message: '' });

    try {
      const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
      
      // 1. Lưu dưới dạng Local Storage thông qua Service
      const result = await storageService.saveInvoice({
        customer_name: customerName,
        total_amount: totalAmount,
        items: items // Lưu luôn items vào chung bản ghi local cho nhanh
      });

      if (result.error) throw new Error(result.error);

      setStatus({ type: 'success', message: 'Hóa đơn đã được lưu THÀNH CÔNG vào bộ nhớ Local!' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Lỗi khi lưu: ' + (error.message || 'Unknown error') });
    } finally {
      setIsSaving(false);
    }
  };

  const exportPDF = async (type = 'a4') => {
    setStatus({ type: 'success', message: `Đang chuẩn bị ${type === 'a4' ? 'Hóa đơn A4' : 'Biên lai 80mm'}...` });
    
    try {
      // 1. Tải Font Roboto hỗ trợ tiếng Việt
      const fontUrl = "https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.66/fonts/Roboto/Roboto-Regular.ttf";
      const fontResponse = await fetch(fontUrl);
      const fontBuffer = await fontResponse.arrayBuffer();
      const fontBase64 = btoa(new Uint8Array(fontBuffer).reduce((data, byte) => data + String.fromCharCode(byte), ''));

      // 2. Khởi tạo PDF
      const doc = new jsPDF(type === 'a4' ? 'p' : {
        orientation: 'p',
        unit: 'mm',
        format: [80, 200] // Khổ 80mm, chiều dài linh hoạt
      });

      // 3. Đăng ký Font
      doc.addFileToVFS("Roboto-Regular.ttf", fontBase64);
      doc.addFont("Roboto-Regular.ttf", "Roboto", "normal");
      doc.setFont("Roboto");

      if (type === 'a4') {
        // --- LAYOUT A4 CHUẨN ---
        doc.setFontSize(24);
        doc.setTextColor(30, 41, 59); // Slate-800
        doc.text("HÓA ĐƠN BÁN HÀNG", 105, 25, { align: "center" });

        doc.setFontSize(10);
        doc.setTextColor(100, 116, 139); // Slate-500
        const invoiceNo = `Mã số: INV-${Date.now().toString().slice(-6)}`;
        doc.text(invoiceNo, 105, 32, { align: "center" });

        doc.setFontSize(12);
        doc.setTextColor(0, 0, 0);
        doc.text(`Khách hàng: ${customerName}`, 14, 50);
        doc.text(`Ngày xuất: ${new Date().toLocaleString('vi-VN')}`, 14, 58);

        const tableData = items.map((item, index) => [
          index + 1,
          item.product_name,
          item.quantity,
          new Intl.NumberFormat('vi-VN').format(item.unit_price),
          new Intl.NumberFormat('vi-VN').format(item.quantity * item.unit_price)
        ]);

        doc.autoTable({
          startY: 65,
          head: [['STT', 'Sản phẩm', 'SL', 'Đơn giá', 'Thành tiền']],
          body: tableData,
          theme: 'grid',
          styles: { font: "Roboto", fontSize: 10 },
          headStyles: { fillStyle: 'F1F5F9', textColor: [0, 0, 0], fontStyle: 'bold' },
        });

        const finalY = doc.lastAutoTable.finalY + 15;
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
        
        doc.setFontSize(14);
        doc.text(`TỔNG CỘNG:`, 140, finalY);
        doc.setFontSize(18);
        doc.text(`${new Intl.NumberFormat('vi-VN').format(totalAmount)} đ`, 196, finalY, { align: "right" });

        doc.setFontSize(10);
        doc.setTextColor(150);
        doc.text("Cảm ơn Quý khách. Hẹn gặp lại!", 105, 280, { align: "center" });
      } else {
        // --- LAYOUT IN NHIỆT 80MM ---
        doc.setFontSize(16);
        doc.text("BIÊN LAI BÁN HÀNG", 40, 15, { align: "center" });
        
        doc.setFontSize(9);
        doc.text(`KH: ${customerName}`, 5, 25);
        doc.text(`Ngày: ${new Date().toLocaleString('vi-VN')}`, 5, 30);
        doc.text("-".repeat(45), 40, 35, { align: "center" });

        let y = 42;
        items.forEach((item) => {
          doc.setFontSize(10);
          doc.text(item.product_name, 5, y);
          y += 5;
          doc.setFontSize(9);
          const subtotal = new Intl.NumberFormat('vi-VN').format(item.quantity * item.unit_price);
          doc.text(`${item.quantity} x ${new Intl.NumberFormat('vi-VN').format(item.unit_price)}`, 5, y);
          doc.text(subtotal, 75, y, { align: "right" });
          y += 7;
        });

        doc.text("-".repeat(45), 40, y, { align: "center" });
        y += 8;
        const totalAmount = items.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0);
        doc.setFontSize(12);
        doc.text("TỔNG TIỀN:", 5, y);
        doc.text(`${new Intl.NumberFormat('vi-VN').format(totalAmount)} đ`, 75, y, { align: "right" });
        
        y += 15;
        doc.setFontSize(8);
        doc.text("CẢM ƠN QUÝ KHÁCH!", 40, y, { align: "center" });
      }

      doc.save(`Hoa_don_${customerName.replace(/\s+/g, '_')}_${type.toUpperCase()}.pdf`);
      setStatus({ type: 'success', message: 'Hóa đơn đã được xuất thành công!' });
    } catch (error) {
      console.error("Lỗi xuất PDF:", error);
      setStatus({ type: 'error', message: 'Không thể tải font tiếng Việt. Hãy kiểm tra kết nối mạng.' });
    }
  };

  const handleExportClick = (type) => {
    setPreviewType(type);
    setIsPreviewOpen(true);
  };

  return (
    <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-12 md:py-24 space-y-12">
      <header className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-600 border border-blue-100">
            <Database className="w-3 h-3 mr-1" /> Database Local
          </span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900">
          Voice Invoice <span className="text-primary">Pro</span>
        </h1>
        <p className="text-lg text-slate-500 max-w-2xl mx-auto">
          Ứng dụng tạo hóa đơn thông minh bằng giọng nói. Chỉ cần nói, AI sẽ lo phần còn lại.
        </p>
      </header>

      <div className="space-y-8">
        <VoiceInput 
          onTranscriptComplete={handleTranscriptComplete} 
          isProcessing={isProcessing} 
        />

        <AnimatePresence>
          {status.message && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`max-w-4xl mx-auto px-4 py-3 rounded-xl border flex items-center gap-3 ${
                status.type === 'success' 
                  ? 'bg-emerald-50 border-emerald-100 text-emerald-700' 
                  : 'bg-rose-50 border-rose-100 text-rose-700'
              }`}
            >
              {status.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-medium">{status.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <InvoiceTable 
          customerName={customerName}
          setCustomerName={setCustomerName}
          items={items}
          setItems={setItems}
          onSave={saveInvoice}
          onExport={handleExportClick}
          isSaving={isSaving}
        />
      </div>

      <PreviewModal 
        isOpen={isPreviewOpen}
        onClose={() => setIsPreviewOpen(false)}
        onConfirm={() => exportPDF(previewType)}
        customerName={customerName}
        items={items}
        type={previewType}
      />

      <footer className="pt-12 border-t border-slate-100 text-center text-slate-400 text-sm">
        <p>© 2026 Voice Invoice Pro. Powered by Gemini 1.5 Flash.</p>
      </footer>
    </main>
  );
}
