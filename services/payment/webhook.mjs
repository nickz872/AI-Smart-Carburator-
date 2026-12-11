// Server-only. Store must provide atomic, scoped, idempotent persistence.
export async function processSandboxWebhook({stripe,rawBody,signature,signingSecret,store}){
 if(!signingSecret||!signature||!rawBody)throw Error("WEBHOOK_NOT_VERIFIABLE");
 const event=stripe.webhooks.constructEvent(rawBody,signature,signingSecret);
 if(event.livemode!==false||!/^acct_[A-Za-z0-9]+$/.test(event.account??"")||!/^evt_[A-Za-z0-9]+$/.test(event.id??""))throw Error("INVALID_SANDBOX_EVENT");
 if(!["checkout.session.completed","checkout.session.async_payment_succeeded"].includes(event.type))return {status:"ignored"};
 const s=event.data?.object;
 if(s?.livemode!==false||s.object!=="checkout.session"||s.mode!=="payment"||s.payment_status!=="paid"||s.status!=="complete")return {status:"ignored"};
 if(!/^cs_test_[A-Za-z0-9_]+$/.test(s.id??"")||!s.metadata?.order_id||s.client_reference_id!==s.metadata.order_id||!Number.isSafeInteger(s.amount_total)||s.currency!=="usd")throw Error("UNBOUND_SESSION");
 return store.applyVerifiedPaidEvent({eventId:event.id,accountId:event.account,sessionId:s.id,orderId:s.metadata.order_id,amountCents:s.amount_total,currency:s.currency,mode:"sandbox"});
}
