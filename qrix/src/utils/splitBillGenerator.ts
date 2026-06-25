export function generateUPILink(upiId: string, amount: number, payeeName?: string, note?: string) {
  const params = new URLSearchParams({
    pa: upiId,
    pn: payeeName || 'Payment',
    am: amount.toFixed(2),
    cu: 'INR',
    tn: note || 'Split Bill'
  });

  return `upi://pay?${params.toString()}`;
}

export function generateSplitBillData(splitBill: any) {
  const dataPayload = {
    type: 'split_bill',
    total: splitBill.totalAmount,
    split: splitBill.numberOfPeople,
    amount: splitBill.perPersonAmount,
    upi: splitBill.upiId,
    payee: splitBill.payerName,
    note: splitBill.note
  };

  return JSON.stringify(dataPayload);
}

export function getWrappedSplitBillURL(splitBill: any) {
    const data = generateSplitBillData(splitBill);
    const encoded = btoa(unescape(encodeURIComponent(data)));
    return `https://qr-qrix.netlify.app/?data=${encoded}`;
}
