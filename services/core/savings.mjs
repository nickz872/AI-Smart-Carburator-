// Illustrative rates, not verified savings.
export function estimateSavings({volumeCents,transactionCount,achCount,monthlyFeeCents=0}){
 if(![volumeCents,transactionCount,achCount,monthlyFeeCents].every(Number.isSafeInteger)||volumeCents<0||transactionCount<1||achCount<0||achCount>transactionCount||monthlyFeeCents<0||volumeCents%transactionCount!==0)throw Error("Use nonnegative integer cents and equal-sized transactions");
 const average=volumeCents/transactionCount,cardFee=Math.round(average*.029)+30,achFee=Math.min(Math.round(average*.008),500);
 const baseline=cardFee*transactionCount,optimized=cardFee*(transactionCount-achCount)+achFee*achCount+monthlyFeeCents;
 if(!Number.isSafeInteger(baseline)||!Number.isSafeInteger(optimized))throw Error("Amount too large");
 return {baselineCents:baseline,optimizedCents:optimized,netSavingsCents:baseline-optimized,estimated:true};
}
