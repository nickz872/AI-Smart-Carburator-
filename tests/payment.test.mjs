import test from "node:test";
import assert from "node:assert/strict";
import {createSandboxCheckout} from "../services/payment/checkout.mjs";
import {processSandboxWebhook} from "../services/payment/webhook.mjs";
async function runFixtures(createSandboxCheckout,processSandboxWebhook,connection,order,event){
 let passed=0,calls=0,processed=0;
 const eq=(a,b)=>{if(a!==b)throw Error("Assertion failed");passed++};
 const rejects=async f=>{try{await f()}catch{passed++;return}throw Error("Expected rejection")};
 const stripe={checkout:{sessions:{create:async(p,o)=>{calls++;eq(o.stripeAccount,order.accountId);eq(o.idempotencyKey,"carburetor-sandbox-order-"+order.id);eq(p.line_items[0].price_data.unit_amount,500);eq(p.application_fee_amount,undefined);return {id:"cs_test_demo",url:"https://checkout.stripe.com/c/pay/demo",livemode:false}}}}};
 eq((await createSandboxCheckout({stripe,connection,order})).sessionId,"cs_test_demo");
 await rejects(()=>createSandboxCheckout({stripe,connection:{...connection,mode:"live"},order}));
 await rejects(()=>createSandboxCheckout({stripe,connection,order:{...order,tenantId:"t2"}}));eq(calls,1);
 const fixture=(e,sig="valid")=>({rawBody:"fixture",signature:sig,signingSecret:"fixture",stripe:{webhooks:{constructEvent:(_,signature)=>{if(signature!=="valid")throw Error("bad signature");return e}}},store:{applyVerifiedPaidEvent:async x=>{eq(x.accountId,order.accountId);eq(x.amountCents,500);return {status:++processed===1?"paid":"duplicate"}}}});
 eq((await processSandboxWebhook(fixture(event))).status,"paid");
 eq((await processSandboxWebhook(fixture(event))).status,"duplicate");
 await rejects(()=>processSandboxWebhook(fixture(event,"bad")));
 await rejects(()=>processSandboxWebhook(fixture({...event,livemode:true})));
 const unpaid={...event,data:{object:{...event.data.object,payment_status:"unpaid"}}};
 eq((await processSandboxWebhook(fixture(unpaid))).status,"ignored");eq(processed,2);
 return passed;
}
test("payment and webhook mock fixtures",async()=>assert.equal(await runFixtures(createSandboxCheckout,processSandboxWebhook,{"mode":"sandbox","verified":true,"accountId":"acct_demo","tenantId":"t1","applicationId":"a1","verifiedOrigin":"https://example.com"},{"id":"11111111-1111-4111-8111-111111111111","tenantId":"t1","applicationId":"a1","accountId":"acct_demo","mode":"sandbox","status":"pending","amountCents":500,"currency":"usd","productName":"Sandbox product"},{"id":"evt_demo","account":"acct_demo","livemode":false,"type":"checkout.session.completed","data":{"object":{"id":"cs_test_demo","object":"checkout.session","mode":"payment","livemode":false,"payment_status":"paid","status":"complete","client_reference_id":"11111111-1111-4111-8111-111111111111","metadata":{"order_id":"11111111-1111-4111-8111-111111111111"},"amount_total":500,"currency":"usd"}}}),18));
