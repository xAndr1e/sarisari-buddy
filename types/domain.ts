export type StoreRole = 'owner' | 'admin' | 'staff';

export type Store = {
  id: string;
  name: string;
  logo_url: string | null;
  address: string | null;
  currency: string;
  timezone: string;
  default_low_stock_threshold: number;
  created_at: string;
  updated_at: string;
};

export type Profile = {
  id: string;
  full_name: string | null;
  avatar_url: string | null;
  email: string | null;
};

export type Category = {
  id: string;
  store_id: string;
  name: string;
  created_at: string;
};

export type Product = {
  id: string;
  store_id: string;
  category_id: string | null;
  name: string;
  image_url: string | null;
  purchase_price: number;
  selling_price: number;
  stock_quantity: number;
  unit: string;
  low_stock_threshold: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  category?: { id: string; name: string } | null;
};

export type InventoryLog = {
  id: string;
  store_id: string;
  product_id: string;
  movement_type: 'Initial Stock' | 'Restock' | 'Sale' | 'Manual Adjustment' | 'Sale Void' | 'Damaged Item';
  quantity_change: number;
  previous_quantity: number;
  resulting_quantity: number;
  reference_id: string | null;
  notes: string | null;
  created_by: string;
  created_at: string;
  product?: { name: string; unit: string } | null;
};

export type Sale = {
  id: string;
  store_id: string;
  created_by: string;
  transaction_number: string;
  total_amount: number;
  cash_received: number;
  change_amount: number;
  status: 'Completed' | 'Voided';
  void_reason: string | null;
  voided_by: string | null;
  voided_at: string | null;
  created_at: string;
  client_request_id: string | null;
};

export type SaleItem = {
  id: string;
  sale_id: string;
  product_id: string | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  unit_cost: number;
  subtotal: number;
};

export type DailyClosing = {
  id: string;
  store_id: string;
  business_date: string;
  total_revenue: number;
  estimated_gross_profit: number;
  total_transactions: number;
  total_items_sold: number;
  closed_by: string;
  closed_at: string;
  notes: string | null;
};

export type ActionResult<T = undefined> =
  | { ok: true; message?: string; data?: T }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };
