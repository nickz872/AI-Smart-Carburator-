// Server-only. Use a test-key SDK instance and trusted server records. Not an HTTP route.
export async function createSandboxCheckout({stripe,connection,order}){
 if(connection?.mode!=="sandbox"||connection.verified!==true||!/^acct_[A-Za-z0-9]+$/.test(connection.accountId??""))throw Error("SANDBOX_CONNECTION_REQUIRED");
 if(order?.tenantId!==connection.tenantId||order?.applicationId!==connection.applicationId||order?.accountId!==connection.accountId||order?.mode!=="sandbox"||order?.status!=="pending")throw Error("ORDER_SCOPE_MISMATCH");
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(order.id??"")||!Number.isSafeInteger(order.amountCents)||order.amountCents<50||order.amountCents>99999999||order.currency!=="usd"||typeof order.productName!=="string"||!order.productName.trim()||order.productName.length>120)throw Error("INVALID_ORDER");
 const origin=connection.verifiedOrigin;
 if(typeof origin!=="string"||!/^https:\/\/[A-Za-z0-9.-]+$/.test(origin))throw Error("INVALID_VERIFIED_ORIGIN");
 const session=await stripe.checkout.sessions.create({mode:"payment",payment_method_types:["card"],line_items:[{price_data:{currency:order.currency,unit_amount:order.amountCents,product_data:{name:order.productName}},quantity:1}],client_reference_id:order.id,metadata:{order_id:order.id},success_url:origin+"/payment/success?session_id={CHECKOUT_SESSION_ID}",cancel_url:origin+"/payment/cancel"},{stripeAccount:connection.accountId,idempotencyKey:"carburetor-sandbox-order-"+order.id});
 if(session.livemode!==false||!/^cs_test_[A-Za-z0-9_]+$/.test(session.id??"")||typeof session.url!=="string"||!session.url.startsWith("https://checkout.stripe.com/"))throw Error("INVALID_SANDBOX_SESSION");
 return {sessionId:session.id,checkoutUrl:session.url};
}
