import { NextResponse } from 'next/server';
import { requireStore } from '@/lib/server/auth';

export async function POST(request: Request) {
  try {
    const { supabase, store } = await requireStore();
    const body = await request.json().catch(() => ({}));
    const saleId = String(body?.saleId || '');
    const reason = String(body?.reason || '').trim();

    if (!saleId) return NextResponse.json({ ok: false, message: 'Missing sale.' }, { status: 400 });
    if (!reason) return NextResponse.json({ ok: false, message: 'Reason is required.' }, { status: 400 });

    // Ensure sale belongs to current store before RPC (RPC also checks membership, but be explicit).
    const { data: sale } = await supabase.from('sales').select('id,store_id').eq('id', saleId).maybeSingle();
    if (!sale || sale.store_id !== store.id) {
      return NextResponse.json({ ok: false, message: 'Transaction not found.' }, { status: 404 });
    }

    const { data, error } = await supabase.rpc('void_sale_transaction', {
      p_sale_id: saleId,
      p_reason: reason,
    });

    if (error) return NextResponse.json({ ok: false, message: error.message || 'Could not void transaction.' }, { status: 400 });
    return NextResponse.json({ ok: true, data });
  } catch (e: unknown) {
    const message = e instanceof Error && e.message === 'NEXT_REDIRECT' ? 'Unauthorized' : 'Could not void transaction.';
    return NextResponse.json({ ok: false, message }, { status: 500 });
  }
}

