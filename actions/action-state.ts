export type SimpleActionState = { ok: boolean; message: string };
export const initialSimpleActionState: SimpleActionState = { ok: false, message: '' };

export type SaleActionState = { ok: boolean; message: string; saleId?: string; transactionNumber?: string; change?: number; total?: number };
export const initialSaleActionState: SaleActionState = { ok: false, message: '' };

export type CloseDayState = { ok: boolean; message: string };
export const initialCloseDayState: CloseDayState = { ok: false, message: '' };

export type SettingsState = { ok: boolean; message: string };
export const initialSettingsState: SettingsState = { ok: false, message: '' };
