-- Bảng hóa đơn chính
create table if not exists public.invoices (
  id uuid default gen_random_uuid() primary key,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  customer_name text not null,
  total_amount numeric not null default 0
);

-- Bảng chi tiết sản phẩm trong hóa đơn
create table if not exists public.invoice_items (
  id uuid default gen_random_uuid() primary key,
  invoice_id uuid references public.invoices(id) on delete cascade not null,
  product_name text not null,
  quantity numeric not null,
  unit_price numeric not null,
  total_price numeric not null
);

-- Bật RLS (Row Level Security) - Ở đây cho phép đọc/ghi công khai để test nhanh, thực tế nên giới hạn theo User
alter table public.invoices enable row level security;
alter table public.invoice_items enable row level security;

create policy "Allow all access to invoices" on public.invoices for all using (true) with check (true);
create policy "Allow all access to invoice_items" on public.invoice_items for all using (true) with check (true);
