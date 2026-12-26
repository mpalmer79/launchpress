// A stand-in for Paddle's sandbox with only the calls Launchpress makes. Field names follow Paddle's own Node package, 3.13.
export function fakePaddle(){
 const pay={transactions:new Map(),subscriptions:new Map(),calls:[],down:false,n:0,stamp:Date.now(),
 // What Paddle does after someone pays: the transaction completes and gets a subscription.
 paid(id,late=false){const t=pay.transactions.get(id);t.status=late?'paid':'completed';if(late)return;const s='sub_'+(++pay.n);t.subscription_id=s;pay.subscriptions.set(s,{id:s,status:'active',customer_id:'ctm_'+pay.n,current_billing_period:{starts_at:'2027-01-01T00:00:00Z',ends_at:'2027-02-01T12:00:00Z'},scheduled_change:null,updated_at:''});pay.change(s);return s},
 change(id,more={}){Object.assign(pay.subscriptions.get(id),more,{updated_at:new Date(pay.stamp+=1000).toISOString()})},
 answer(method,path,auth,body){
 const ok=(data,status=200)=>({status,body:{data:structuredClone(data)}}),no=status=>({status,body:{error:{}}}),[,kind,id,action]=path.split('/');
 // Two calls that only the tests make.
 if(kind==='_paid')return ok(pay.paid(id));if(kind==='_change'){pay.change(id,body);return ok({})}
 pay.calls.push({method,path,body});if(pay.down)return no(500);if(auth!=='Bearer pdl_sdbx_key')return no(403);
 if(method==='GET'&&kind==='prices')return id==='pri_plan'?ok({id,status:'active',unit_price:{amount:'1200',currency_code:'USD'},billing_cycle:{interval:'month',frequency:1}}):no(404);
 if(method==='POST'&&path==='/transactions'){const t={id:'txn_'+(++pay.n),status:'draft',items:body.items,subscription_id:null};pay.transactions.set(t.id,t);return ok(t,201)}
 if(method==='POST'&&kind==='customers'&&action==='portal-sessions')return ok({urls:{general:{overview:'https://sandbox-customer-portal.paddle.com/'+id}}},201);
 const row=pay[kind]?.get?.(id);if(!row)return no(404);
 if(method==='GET')return ok(row);
 if(kind==='subscriptions'&&action==='cancel'&&row.status!=='canceled'){pay.change(id,{status:'canceled'});return ok(row)}
 return no(400)
 }};
 return pay
}
