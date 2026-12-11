// ramFunctions.ts
function correctRamAmount(amount: string): string {
  if (amount.includes("GB")) {
    const gbValue: number = parseInt(amount);
    if (gbValue > 512) {
      const roundedValue: number = Math.round(gbValue / 1024);
      return `${roundedValue}GB`;
    } else {
      return `${gbValue}GB`;
    }
  } else if (amount.includes("MB")) {
    const mbValue: number = parseInt(amount);
    if (mbValue > 1024) {
      const roundedValue: number = Math.round(mbValue / 1024);
      return `${roundedValue}GB`;
    } else {
      return `${mbValue}MB`;
    }
  } else {
    return amount;
  }
}

export { correctRamAmount };
