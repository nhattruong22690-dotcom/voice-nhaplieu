import { GoogleGenerativeAI } from '@google/generative-ai';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs'; 

export async function POST(req) {
  try {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: 'Thiếu API Key' }, { status: 500 });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash', // Model đặc biệt đã chạy thành công trước đó
    });
    
    const { text, currentInvoice } = await req.json();

    if (!text) {
      return NextResponse.json({ error: 'Không nhận được văn bản' }, { status: 400 });
    }

    const prompt = `
      Bạn là một trợ lý quản lý hóa đơn chuyên nghiệp. 
      Nhiệm vụ của bạn là lắng nghe lời nói của người dùng và cập nhật hóa đơn hiện tại.

      TRẠNG THÁI HÓA ĐƠN HIỆN TẠI:
      ${JSON.stringify(currentInvoice || { customer_name: 'Khách lẻ', items: [] }, null, 2)}

      LỜI NÓI MỚI CỦA NGƯỜI DÙNG:
      "${text}"

      NHIỆM VỤ:
      Dựa trên lời nói mới, hãy cập nhật Trạng thái hóa đơn hiện tại và trả về TOÀN BỘ hóa đơn mới (gồm tên khách và tất cả mặt hàng).

       QUY TẮC:
      1. CẬP NHẬT TÊN: "Ghi cho chị Lan" -> đổi customer_name.
      2. THÊM MỚI: Sản phẩm mới -> thêm vào danh sách items.
      3. SỬA SỐ LƯỢNG: "Sửa cái áo thành 5 cái" -> tìm sản phẩm và cập nhật quantity.
      4. XÓA SẢN PHẨM: "Xóa cái quần đi" -> loại bỏ sản phẩm.
      5. ĐƠN VỊ TIỀN TỆ: "củ" = 1tr, "lít" = 100k, "k" = 1k, "trăm" (giá) = 100k.

      Trả về duy nhất JSON: { "customer_name": "...", "items": [{ "product_name": "...", "quantity": 1, "unit_price": 50000 }] }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Dữ liệu AI trả về không đúng định dạng JSON');
    }

    const data = JSON.parse(jsonMatch[0]);

    return NextResponse.json(data);
  } catch (error) {
    console.error('Gemini restoration error:', error);
    return NextResponse.json({ 
      error: 'Lỗi AI', 
      message: error.message 
    }, { status: 500 });
  }
}
