import { VendorType } from '../models/vendor.model';
import { EntryType } from '../models/transaction.model';
import { TransactionItem } from '../models/transaction-item.model';

export function detectVendorType(
  entryType: EntryType,
  items: TransactionItem[]
): VendorType {

  const contractorKeywords = [
    'labour',
    'labor',
    'mason',
    'contract',
    'installation',
    'work',
    'service charge',
    'supervision'
  ];

  const materialKeywords = [
    'cement',
    'sand',
    'steel',
    'brick',
    'pipe',
    'paint',
    'tiles',
    'wire',
    'board'
  ];

  const allItemText = items
    .map(i => i.itemName?.toLowerCase() ?? '')
    .join(' ');

  // 1️⃣ Entry type override
  if (entryType === 'Service') {
    return 'Service';
  }

  // 2️⃣ Contractor detection
  if (contractorKeywords.some(k => allItemText.includes(k))) {
    return 'Contractor';
  }

  // 3️⃣ Material detection
  if (materialKeywords.some(k => allItemText.includes(k))) {
    return 'Material';
  }

  // 4️⃣ Default fallback
  return 'Material';
}
