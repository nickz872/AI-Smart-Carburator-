// Trusted server evidence only; never accept client-supplied results.
export function evaluateReadiness({mode,checks}){
 const required=["identity","repository","manifest","deployment","stripe","checkout","eventDelivery"];
 if(mode!=="sandbox")return {status:"blocked",reason:"Only sandbox operation is supported"};
 const missing=required.filter(k=>checks?.[k]?.status!=="passed"||checks[k].evidence!=="verified");
 return {status:missing.length?"blocked":"running",missing};
}
