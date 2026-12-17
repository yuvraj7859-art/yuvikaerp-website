(()=>{"use strict";
const cfg=window.YUVIKA_ADMIN_CONFIG||{},url=(cfg.SUPABASE_URL||"").replace(/\/$/,"")+"/functions/v1/admin-api",key=cfg.SUPABASE_ANON_KEY||"",sk="yuvika_admin_session_v1",$=id=>document.getElementById(id);
let session=null,owners=[],licenses=[],installs=[],selectedRecordUnit="ALL",selectedRecordTable="",recordOffset=0,ownerRecordsCache={key:"",rows:[],total:0},farmerNameCache={key:"",map:{}},showInactiveCenters=false,reportSort={key:"",dir:1},reportFilters={from:"",to:"",search:""},lang=localStorage.getItem("yuvika_admin_language")||"en",theme=localStorage.getItem("yuvika_admin_theme_v1")||"light";
const T={
en:{darkMode:"🌙 Dark",lightMode:"☀ Light",adminPanel:"Admin Panel",loginSubtitle:"Sign in to manage Owner accounts.",adminId:"Admin ID",password:"Password",signIn:"Sign in →",adminConsole:"ADMIN CONSOLE",dashboard:"Dashboard",secureSession:"Secure admin session",signOut:"↪ Sign out",ownerOverview:"Owner overview",overviewSubtitle:"Monitor registered dairies, licenses and installations.",totalOwners:"Total Owners",registeredAccounts:"Registered accounts",activeOwners:"Active Owners",ownerAccountStatus:"Owner account status",activeLicenses:"Active Licenses",licenseRecords:"License records",activeInstallations:"Active Installations",deviceRecords:"Device records",ownerAccounts:"Owner accounts",selectOwner:"Select an Owner to open account details.",searchPlaceholder:"Search ID, dairy, owner, mobile, email…",allStatuses:"All statuses",active:"Active",inactive:"Inactive",customerId:"Customer ID",dairyOwner:"Dairy / Owner",mobile:"Mobile",email:"Email",plan:"Plan",status:"Status",created:"Created",loading:"Loading…",backOwners:"← Back to Owners",owners:"owners",of:"of",view:"View →",noMatches:"No matching Owner accounts.",updated:"Updated",loginSuccess:"Admin login successful.",signedOut:"Signed out.",notLinked:"Not linked",ownerDetail:"Owner Detail",accountSnapshot:"Account snapshot",activeCenters:"Active centers",masterRecords:"Master records",payments:"Payments",licenseStatus:"License status",expiry:"Expiry",businessUnits:"Business Units / Centers",licenseHistory:"License History",type:"Type",start:"Start",remainingDays:"Remaining days",deviceInstallations:"Device Installations",version:"Version",deviceId:"Device ID",installed:"Installed",lastSeen:"Last seen",notReported:"Not reported",noInstallations:"No installation records.",noLicenses:"No license records.",noPayments:"No payment records.",amount:"Amount",paymentStatus:"Payment status",method:"Method",transaction:"Transaction ID",recordSummary:"Server Record Summary",truncated:"TRUNCATED",module:"Module",center:"Center",recordStatus:"Record status",count:"Count",lastUpdated:"Last updated",historicalCenter:"Historical / Deleted Center",unassigned:"Unassigned",noRecords:"No master records found.",totalReported:"Total records reported",summaryGrouped:"Summary counts are grouped by module, status and unit.",invalidCredentials:"Admin ID or password is incorrect.",rateLimited:"Too many failed attempts. Try again after 15 minutes.",sessionExpired:"Admin session expired or invalid. Please sign in again.",adminInactive:"Admin account is inactive.",passwordChange:"Password change is required before continuing.",configMissing:"Supabase legacy anon key is missing in config.js.",unknownError:"Unexpected error. Please try again.",loginWait:"Signing in…"},
hi:{darkMode:"🌙 डार्क",lightMode:"☀ लाइट",adminPanel:"एडमिन पैनल",loginSubtitle:"ओनर अकाउंट प्रबंधित करने के लिए लॉगिन करें।",adminId:"एडमिन आईडी",password:"पासवर्ड",signIn:"लॉगिन करें →",adminConsole:"एडमिन कंसोल",dashboard:"डैशबोर्ड",secureSession:"सुरक्षित एडमिन सेशन",signOut:"↪ लॉगआउट",ownerOverview:"ओनर का अवलोकन",overviewSubtitle:"रजिस्टर्ड डेयरी, लाइसेंस और डिवाइस देखें।",totalOwners:"कुल ओनर",registeredAccounts:"रजिस्टर्ड अकाउंट",activeOwners:"सक्रिय ओनर",ownerAccountStatus:"ओनर अकाउंट की स्थिति",activeLicenses:"सक्रिय लाइसेंस",licenseRecords:"लाइसेंस रिकॉर्ड",activeInstallations:"सक्रिय इंस्टॉलेशन",deviceRecords:"डिवाइस रिकॉर्ड",ownerAccounts:"ओनर अकाउंट",selectOwner:"अकाउंट की जानकारी देखने के लिए ओनर चुनें।",searchPlaceholder:"आईडी, डेयरी, ओनर, मोबाइल या ईमेल खोजें…",allStatuses:"सभी स्थितियाँ",active:"सक्रिय",inactive:"निष्क्रिय",customerId:"कस्टमर आईडी",dairyOwner:"डेयरी / ओनर",mobile:"मोबाइल",email:"ईमेल",plan:"प्लान",status:"स्थिति",created:"बनाने की तारीख",loading:"लोड हो रहा है…",backOwners:"← ओनर सूची पर जाएँ",owners:"ओनर",of:"में से",view:"देखें →",noMatches:"कोई ओनर अकाउंट नहीं मिला।",updated:"अपडेट",loginSuccess:"एडमिन लॉगिन सफल हुआ।",signedOut:"लॉगआउट हो गया।",notLinked:"लिंक नहीं है",ownerDetail:"ओनर विवरण",accountSnapshot:"अकाउंट सारांश",activeCenters:"सक्रिय सेंटर",masterRecords:"कुल मास्टर रिकॉर्ड",payments:"पेमेंट",licenseStatus:"लाइसेंस स्थिति",expiry:"समाप्ति",businessUnits:"बिजनेस यूनिट / सेंटर",licenseHistory:"लाइसेंस इतिहास",type:"प्रकार",start:"शुरुआत",remainingDays:"बाकी दिन",deviceInstallations:"डिवाइस इंस्टॉलेशन",version:"वर्जन",deviceId:"डिवाइस आईडी",installed:"इंस्टॉल तारीख",lastSeen:"आखिरी बार देखा",notReported:"जानकारी उपलब्ध नहीं",noInstallations:"कोई इंस्टॉलेशन रिकॉर्ड नहीं।",noLicenses:"कोई लाइसेंस रिकॉर्ड नहीं।",noPayments:"कोई पेमेंट रिकॉर्ड नहीं।",amount:"राशि",paymentStatus:"पेमेंट स्थिति",method:"तरीका",transaction:"ट्रांजैक्शन आईडी",recordSummary:"सर्वर रिकॉर्ड सारांश",truncated:"अधूरा डेटा",module:"मॉड्यूल",center:"सेंटर",recordStatus:"रिकॉर्ड स्थिति",count:"संख्या",lastUpdated:"आखिरी अपडेट",historicalCenter:"पुराना / हटाया गया सेंटर",unassigned:"असाइन नहीं",noRecords:"कोई मास्टर रिकॉर्ड नहीं मिला।",totalReported:"कुल रिकॉर्ड",summaryGrouped:"सारांश मॉड्यूल, स्थिति और यूनिट के अनुसार है।",invalidCredentials:"एडमिन आईडी या पासवर्ड गलत है।",rateLimited:"कई गलत प्रयास हुए। 15 मिनट बाद कोशिश करें।",sessionExpired:"एडमिन सेशन समाप्त या अमान्य है। फिर लॉगिन करें।",adminInactive:"एडमिन अकाउंट निष्क्रिय है।",passwordChange:"आगे बढ़ने से पहले पासवर्ड बदलना जरूरी है।",configMissing:"config.js में Supabase Legacy anon key नहीं मिली।",unknownError:"अनपेक्षित त्रुटि। दोबारा कोशिश करें।",loginWait:"लॉगिन हो रहा है…"},
mr:{darkMode:"🌙 डार्क",lightMode:"☀ लाइट",adminPanel:"अॅडमिन पॅनेल",loginSubtitle:"ओनर अकाउंट व्यवस्थापित करण्यासाठी लॉगिन करा.",adminId:"अॅडमिन आयडी",password:"पासवर्ड",signIn:"लॉगिन करा →",adminConsole:"अॅडमिन कन्सोल",dashboard:"डॅशबोर्ड",secureSession:"सुरक्षित अॅडमिन सेशन",signOut:"↪ लॉगआउट",ownerOverview:"ओनरचा आढावा",overviewSubtitle:"नोंदणीकृत डेअरी, लायसन्स आणि डिव्हाइस पाहा.",totalOwners:"एकूण ओनर",registeredAccounts:"नोंदणीकृत अकाउंट",activeOwners:"सक्रिय ओनर",ownerAccountStatus:"ओनर अकाउंटची स्थिती",activeLicenses:"सक्रिय लायसन्स",licenseRecords:"लायसन्स रेकॉर्ड",activeInstallations:"सक्रिय इन्स्टॉलेशन",deviceRecords:"डिव्हाइस रेकॉर्ड",ownerAccounts:"ओनर अकाउंट",selectOwner:"अकाउंटची माहिती पाहण्यासाठी ओनर निवडा.",searchPlaceholder:"आयडी, डेअरी, ओनर, मोबाईल किंवा ईमेल शोधा…",allStatuses:"सर्व स्थिती",active:"सक्रिय",inactive:"निष्क्रिय",customerId:"कस्टमर आयडी",dairyOwner:"डेअरी / ओनर",mobile:"मोबाईल",email:"ईमेल",plan:"प्लॅन",status:"स्थिती",created:"तयार केल्याची तारीख",loading:"लोड होत आहे…",backOwners:"← ओनर यादीकडे जा",owners:"ओनर",of:"पैकी",view:"पाहा →",noMatches:"ओनर अकाउंट सापडले नाही.",updated:"अपडेट",loginSuccess:"अॅडमिन लॉगिन यशस्वी झाले.",signedOut:"लॉगआउट झाले.",notLinked:"लिंक केलेले नाही",ownerDetail:"ओनर तपशील",accountSnapshot:"अकाउंट सारांश",activeCenters:"सक्रिय केंद्रे",masterRecords:"मास्टर रेकॉर्ड",payments:"पेमेंट",licenseStatus:"लायसन्स स्थिती",expiry:"मुदत समाप्ती",businessUnits:"बिझनेस युनिट / केंद्रे",licenseHistory:"लायसन्स इतिहास",type:"प्रकार",start:"सुरुवात",remainingDays:"शिल्लक दिवस",deviceInstallations:"डिव्हाइस इन्स्टॉलेशन",version:"व्हर्जन",deviceId:"डिव्हाइस आयडी",installed:"इन्स्टॉल तारीख",lastSeen:"शेवटचे दर्शन",notReported:"माहिती उपलब्ध नाही",noInstallations:"इन्स्टॉलेशन रेकॉर्ड उपलब्ध नाहीत.",noLicenses:"लायसन्स रेकॉर्ड उपलब्ध नाहीत.",noPayments:"पेमेंट रेकॉर्ड उपलब्ध नाहीत.",amount:"रक्कम",paymentStatus:"पेमेंट स्थिती",method:"पद्धत",transaction:"ट्रान्झॅक्शन आयडी",recordSummary:"सर्व्हर रेकॉर्ड सारांश",truncated:"अपूर्ण डेटा",module:"मॉड्यूल",center:"केंद्र",recordStatus:"रेकॉर्ड स्थिती",count:"संख्या",lastUpdated:"शेवटचे अपडेट",historicalCenter:"जुने / हटवलेले केंद्र",unassigned:"नियुक्त नाही",noRecords:"मास्टर रेकॉर्ड सापडले नाहीत.",totalReported:"एकूण रेकॉर्ड",summaryGrouped:"सारांश मॉड्यूल, स्थिती आणि युनिटनुसार आहे.",invalidCredentials:"अॅडमिन आयडी किंवा पासवर्ड चुकीचा आहे.",rateLimited:"अनेक चुकीचे प्रयत्न झाले. 15 मिनिटांनी पुन्हा प्रयत्न करा.",sessionExpired:"अॅडमिन सेशन संपले किंवा अवैध आहे. पुन्हा लॉगिन करा.",adminInactive:"अॅडमिन अकाउंट निष्क्रिय आहे.",passwordChange:"पुढे जाण्यापूर्वी पासवर्ड बदलणे आवश्यक आहे.",configMissing:"config.js मध्ये Supabase Legacy anon key नाही.",unknownError:"अनपेक्षित त्रुटी. पुन्हा प्रयत्न करा.",loginWait:"लॉगिन सुरू आहे…"}
};
const t=k=>(T[lang]&&T[lang][k])||T.en[k]||k;
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date=v=>v?new Date(v).toLocaleDateString(lang==="hi"?"hi-IN":lang==="mr"?"mr-IN":"en-IN",{day:"2-digit",month:"short",year:"numeric"}):"—";
function notice(s,err=false){$("toast").textContent=s;$("toast").className="toast show"+(err?" err":"");clearTimeout(notice.timer);notice.timer=setTimeout(()=>$("toast").className="toast",3500)}
function clear(){session=null;sessionStorage.removeItem(sk)}
function loginView(){$("login").classList.remove("hidden");$("app").classList.add("hidden")}
function appView(){$("login").classList.add("hidden");$("app").classList.remove("hidden");$("dashboard").classList.remove("hidden");$("detail").classList.add("hidden")}
function applyLanguage(){
 document.documentElement.lang=lang;
 document.querySelectorAll("[data-i18n]").forEach(el=>{const k=el.dataset.i18n;if(T[lang][k])el.textContent=t(k)});
 document.querySelectorAll("[data-i18n-placeholder]").forEach(el=>el.placeholder=t(el.dataset.i18nPlaceholder));
 $("languageSelect").value=lang;$("languageSelectApp").value=lang;updateThemeButtons();
 if(owners.length)renderOwners();
 renderWorkflowGuide();
 if(window.currentOwnerData)renderDetail(window.currentOwnerData);
}
function renderWorkflowGuide(){
 const copy={
  en:["Find an Owner","Search by Dairy, Owner name, mobile or Customer ID.","Open the Dairy","Select View to open the complete Owner account.","Choose a Center or Module","Use the Center Network and Business Modules to inspect records."],
  hi:["ओनर खोजें","डेयरी, ओनर का नाम, मोबाइल या कस्टमर आईडी से खोजें।","डेयरी खोलें","पूरे ओनर अकाउंट को देखने के लिए देखें चुनें।","सेंटर या मॉड्यूल चुनें","रिकॉर्ड देखने के लिए सेंटर नेटवर्क और बिजनेस मॉड्यूल चुनें।"],
  mr:["ओनर शोधा","डेअरी, ओनरचे नाव, मोबाईल किंवा कस्टमर आयडीने शोधा.","डेअरी उघडा","ओनरचे संपूर्ण अकाउंट पाहण्यासाठी पाहा निवडा.","केंद्र किंवा मॉड्यूल निवडा","रेकॉर्ड पाहण्यासाठी केंद्र नेटवर्क आणि बिझनेस मॉड्यूल निवडा."]
 };
 const c=copy[lang]||copy.en,el=$("workflowGuide");
 if(el)el.innerHTML=c.reduce((html,_,i)=>i%3===0?html+`<article><span>${Math.floor(i/3)+1}</span><div><b>${esc(c[i])}</b><small>${esc(c[i+1])}</small></div></article>`:html,"");
}
function updateThemeButtons(){
 const label=theme==="dark"?t("lightMode"):t("darkMode");
 [$("themeToggleLogin"),$("themeToggleApp")].forEach(b=>{if(b){b.textContent=label;b.setAttribute("aria-pressed",String(theme==="dark"));b.title=theme==="dark"?"Switch to light mode":"Switch to dark mode"}});
}
function setTheme(v){theme=v==="dark"?"dark":"light";document.documentElement.dataset.theme=theme;localStorage.setItem("yuvika_admin_theme_v1",theme);updateThemeButtons()}
function toggleTheme(){setTheme(theme==="dark"?"light":"dark")}
$("themeToggleLogin").addEventListener("click",toggleTheme);
$("themeToggleApp").addEventListener("click",toggleTheme);
function setLanguage(v){lang=T[v]?v:"en";localStorage.setItem("yuvika_admin_language",lang);applyLanguage()}
$("languageSelect").addEventListener("change",e=>setLanguage(e.target.value));
$("languageSelectApp").addEventListener("change",e=>setLanguage(e.target.value));
async function api(action,payload={},token=session?.token){
 if(!key||key.includes("PASTE_YOUR"))throw Error("CONFIG_MISSING");
 let h={"Content-Type":"application/json","apikey":key,"Authorization":"Bearer "+key};if(token)h["x-admin-session"]=token;
 let r=await fetch(url,{method:"POST",headers:h,body:JSON.stringify({action,...payload}),cache:"no-store"}),d={};try{d=await r.json()}catch{}
 if(!r.ok||d.success===false){let e=d.error||"HTTP_"+r.status;if(r.status===401||e==="SESSION_EXPIRED_OR_INVALID"||e==="ADMIN_INACTIVE"){clear();loginView()}throw Error(e)}return d
}
$("loginForm").addEventListener("submit",async e=>{e.preventDefault();let b=$("loginBtn");b.disabled=true;b.textContent=t("loginWait");try{let d=await api("login",{admin_id:$("adminId").value.trim(),password:$("password").value},null);session={token:d.token,expiresAt:d.expires_at};sessionStorage.setItem(sk,JSON.stringify(session));$("password").value="";appView();await dashboard();notice(t("loginSuccess"))}catch(x){notice(msg(x.message),true)}finally{b.disabled=false;b.textContent=t("signIn")}});
$("logout").onclick=async()=>{try{if(session)await api("logout")}catch{}clear();loginView();notice(t("signedOut"))};
$("refresh").onclick=dashboard;$("search").oninput=renderOwners;$("filter").onchange=renderOwners;
$("back").onclick=()=>{$("detail").classList.add("hidden");$("dashboard").classList.remove("hidden");$("pageTitle").textContent=t("dashboard")};
async function dashboard(){
 try{let d=await api("dashboard");owners=d.owners||[];licenses=d.licenses||[];installs=d.installations||[];
 $("total").textContent=d.total_owners??owners.length;$("active").textContent=owners.filter(x=>x.status==="ACTIVE").length;$("licenses").textContent=licenses.filter(x=>x.status==="ACTIVE").length;$("installs").textContent=installs.filter(x=>x.status==="ACTIVE").length;
 if($("updated"))$("updated").textContent=t("updated")+" "+new Date().toLocaleTimeString(lang==="hi"?"hi-IN":lang==="mr"?"mr-IN":"en-IN",{hour:"2-digit",minute:"2-digit"});renderOwners()
 }catch(e){notice(msg(e.message),true);$("ownerRows").innerHTML=`<tr><td colspan="8">${esc(msg(e.message))}</td></tr>`}
}
function renderOwners(){
 let q=$("search").value.toLowerCase(),f=$("filter").value,rows=owners.filter(o=>[o.customer_id,o.dairy_name,o.owner_name,o.mobile,o.email,o.plan].join(" ").toLowerCase().includes(q)&&(f==="ALL"||o.status===f));
 $("count").textContent=`${rows.length} ${t("of")} ${owners.length} ${t("owners")}`;
 $("ownerRows").innerHTML=rows.length?rows.map(o=>`<tr class="owner-click-row" data-owner-id="${esc(o.customer_id)}" tabindex="0" role="button" aria-label="Open ${esc(o.dairy_name)} owner details"><td class="id">${esc(o.customer_id)}</td><td><span class="dairy">${esc(o.dairy_name)}</span><span class="sub">${esc(o.owner_name)}</span></td><td>${esc(o.mobile||"—")}</td><td>${esc(o.email||t("notLinked"))}</td><td><span class="plan">${esc(o.plan)}</span></td><td><span class="pill">${esc(statusText(o.status))}</span></td><td>${date(o.created_at)}</td><td><button class="view-btn" data-id="${esc(o.customer_id)}">${t("view")}</button></td></tr>`).join(""):`<tr><td colspan="8">${t("noMatches")}</td></tr>`;
 // Open the complete Owner 360° page when any part of the row is clicked.
 $("ownerRows").querySelectorAll(".owner-click-row").forEach(row=>{
  const open=()=>loadDetail(row.dataset.ownerId);
  row.addEventListener("click",e=>{if(e.target.closest("button,a,input,select"))return;open()});
  row.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}});
 });
 $("ownerRows").querySelectorAll("[data-id]").forEach(b=>b.onclick=e=>{e.stopPropagation();loadDetail(b.dataset.id)})
}
function statusText(s){if(s==="ACTIVE")return t("active");if(s==="INACTIVE"||s==="REVOKED")return t("inactive");return s||"—"}
async function loadDetail(id){
 $("dashboard").classList.add("hidden");$("detail").classList.remove("hidden");$("pageTitle").textContent=t("ownerDetail");$("detailId").textContent=id;$("detailContent").textContent=t("loading");
 try{window.currentOwnerData=await api("owner_detail",{customer_id:id});renderDetail(window.currentOwnerData)}
 catch(e){$("detailContent").textContent=msg(e.message);notice(msg(e.message),true)}
}

function unitTreeHtml(units,parent=null,depth=0,allowDelete=false){
 const typeRank=x=>x.is_main_unit?0:x.unit_type==="CHILLING_CENTER"?1:x.unit_type==="COLLECTION_CENTER"?2:3;
 const children=units.filter(x=>(x.parent_unit_uid||null)===parent).sort((a,b)=>typeRank(a)-typeRank(b)||String(a.unit_name||a.unit_code||"").localeCompare(String(b.unit_name||b.unit_code||""),undefined,{numeric:true,sensitivity:"base"}));
 return children.map(x=>`<div class="adm-unit-node" style="margin-left:${Math.min(depth,5)*16}px"><div class="adm-unit-row"><button type="button" class="adm-unit-btn${x.is_main_unit?" adm-main-center":""}" data-unit="${esc(x.unit_uid)}"><span>${x.is_main_unit?"🏢":x.unit_type==="CHILLING_CENTER"?"❄️":"🏬"}</span><b>${esc(x.unit_name||x.unit_code||x.unit_uid)}</b><small>${esc(x.is_main_unit?"MAIN DAIRY":x.unit_type||"")}</small><em>${esc(statusText(x.is_active?"ACTIVE":"INACTIVE"))}</em></button>${allowDelete&&!x.is_main_unit&&x.is_active===false&&x.is_historical!==true?`<button type="button" class="adm-center-delete" data-delete-center="${esc(x.unit_uid)}" title="Permanently delete empty inactive center">Delete</button>`:""}</div>${unitTreeHtml(units,x.unit_uid,depth+1,allowDelete)}</div>`).join("");
}
function moduleLabel(name){
 const known={farmers:"Farmers",milk_collection:"Milk Collection",farmer_advance:"Farmer Advance",farmer_deduction:"Farmer Deduction",rate_chart_history:"Rate Chart History",milk_sale:"Milk Sale",cattle_feed:"Cattle Feed",cattle_feed_suppliers:"Supplier Master",cattle_feed_items:"Product Master",cattle_feed_purchases:"Stock / Purchase",cattle_feed_stock_lots:"Stock Lots",cattle_feed_supplier_transactions:"Supplier Transactions",cattle_feed_supplier_payments:"Supplier Payment History",cattle_feed_sales:"Cattle Feed Sales",cattle_feed_sale_settlements:"Sale Settlements",cattle_feed_transactions:"Stock Transactions",yuvika_payment_transaction:"Payment Transactions",center_claims:"Center Claims",center_operators:"Center Operators"};
 return known[name]||String(name||"").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());
}
function recordCell(v){
 if(v===null||v===undefined||v==="")return "—";
 if(typeof v==="boolean")return v?"Yes":"No";
 if(typeof v==="object")return esc(JSON.stringify(v));
 return esc(v);
}
function humanColumn(key){
 const labels={farmer_code:"Farmer Code",code:"Farmer Code",name:"Farmer Name",farmer_name:"Farmer Name",farmer_display_name:"Farmer Name",mobile:"Mobile",phone:"Mobile",milk_type:"Milk Type",address:"Address",unit_uid:"Center",unit_name:"Center",collection_date:"Date",sale_date:"Date",date:"Date",shift:"Shift",fat:"Fat",snf:"SNF",clr:"CLR",density:"Density",liter:"Liters",liters:"Liters",quantity:"Quantity (L)",rate:"Rate",amount:"Amount",total_amount:"Total Amount",payment_mode:"Payment Mode",payment_type:"Payment Type",status:"Status",remark:"Remark",remarks:"Remark",advance_amount:"Advance Amount",deduction_amount:"Deduction Amount",balance:"Balance",outstanding:"Outstanding",min_fat:"Min Fat",max_fat:"Max Fat",min_snf:"Min SNF",max_snf:"Max SNF",effective_date:"Effective Date",valid_from:"Valid From",valid_to:"Valid To",cow_rate:"Cow Rate",buffalo_rate:"Buffalo Rate",animal_type:"Milk Type",created_at:"Created On",supplier_uid:"Supplier ID",supplier_name:"Supplier Name",item_uid:"Product ID",item_name:"Product Name",feed_type:"Feed Type",unit_kg:"Pack Weight (KG)",unit_type:"Unit",purchase_rate:"Purchase Rate",sale_rate:"Sale Rate",minimum_stock:"Minimum Stock",purchase_date:"Purchase Date",purchase_uid:"Purchase ID",quantity:"Quantity",gross_amount:"Gross Amount",net_purchase_cost:"Net Purchase Cost",paid_amount:"Paid Amount",due_amount:"Due Amount",payment_status:"Payment Status",include_gst:"GST Included",cgst_percent:"CGST %",sgst_percent:"SGST %",cgst_amount:"CGST Amount",sgst_amount:"SGST Amount",other_cost:"Other Cost",freight_amount:"Freight",loading_amount:"Loading",remaining_quantity:"Remaining Quantity",original_quantity:"Original Quantity",target_name:"Sold To",target_type:"Target Type",target_code:"Target Code",target_uid:"Target ID",sale_uid:"Sale ID",net_amount:"Net Amount",discount_amount:"Discount",subsidy_amount:"Subsidy",cogs_amount:"Cost of Goods",cost_per_unit:"Cost per Unit",gross_profit:"Gross Profit",payment_date:"Payment Date",payment_method:"Payment Method",reference_no:"Reference No",transaction_type:"Transaction Type",remark:"Remark",is_active:"Active"};
 return labels[key]||String(key||"").replaceAll("_"," ").replace(/\b\w/g,c=>c.toUpperCase());
}

const ADMIN_TECH_KEYS=new Set([
 "id","customer_id","table_name","record_uid","master_key","payload_json",
 "record_data","data","payload","record_json","record","created_at",
 "updated_at","sync_status","sync_error","deleted_at"
]);
const ADMIN_COLUMN_PRESETS={
 farmers:["code","farmer_display_name","mobile","milk_type","address","unit_uid","status","bank","balance"],
 milk_collection:["date","collection_date","shift","farmer_code","code","farmer_name","name","milk_type","liter","liters","fat","snf","clr","rate","amount","unit_uid","status"],
 farmer_advance:["date","created_at","farmer_code","code","farmer_name","name","advance_amount","amount","payment_mode","remark","unit_uid","status"],
 farmer_deduction:["date","created_at","farmer_code","code","farmer_name","name","deduction_amount","amount","remark","unit_uid","status"],
 rate_chart_history:["milk_type","animal_type","shift","min_fat","max_fat","min_snf","max_snf","rate","cow_rate","buffalo_rate","effective_date","valid_from","valid_to","unit_uid"],
 milk_sale:["date","sale_date","shift","customer_name","party_name","milk_type","liter","quantity","rate","amount","payment_mode","status","unit_uid"],
 cattle_feed:["date","farmer_code","code","farmer_name","name","item_name","feed_name","quantity","rate","amount","balance","unit_uid","status"],
 cattle_feed_suppliers:["supplier_name","mobile","phone","address","upi_id","bank_name","bank_branch","account_holder","account_no","ifsc_code","is_active","unit_uid"],
 cattle_feed_items:["item_name","feed_type","supplier_name","supplier_uid","unit_kg","unit_type","purchase_rate","is_active","unit_uid"],
 cattle_feed_purchases:["purchase_date","supplier_name","supplier_uid","item_name","item_uid","quantity","unit_kg","unit_type","purchase_rate","gross_amount","net_purchase_cost","paid_amount","due_amount","payment_status","unit_uid"],
 cattle_feed_stock_lots:["item_name","item_uid","supplier_name","supplier_uid","purchase_uid","original_quantity","remaining_quantity","unit_kg","unit_type","purchase_rate","created_at","unit_uid"],
 cattle_feed_supplier_transactions:["date","supplier_name","supplier_uid","transaction_type","amount","payment_mode","reference_no","remark","unit_uid"],
 cattle_feed_supplier_payments:["payment_date","supplier_name","supplier_uid","purchase_uid","amount","payment_method","reference_no","remark","unit_uid"],
 cattle_feed_sales:["sale_date","target_type","target_code","target_name","item_name","item_uid","quantity","unit_kg","unit_type","sale_rate","gross_amount","discount_amount","subsidy_amount","net_amount","paid_amount","due_amount","payment_status","unit_uid"],
 cattle_feed_sale_settlements:["settlement_date","sale_uid","target_type","target_code","target_name","applied_amount","amount","payment_method","reference_no","unit_uid"],
 cattle_feed_transactions:["date","transaction_type","item_name","item_uid","quantity","rate","amount","reference_uid","remark","unit_uid"],
 yuvika_payment_transaction:["payment_date","party_name","purpose","flow_type","amount","payment_method","reference_no","linked_transaction_uid","status","unit_uid"]
};

const ADMIN_NAME_KEYS=["farmer_name","name","name_en","name_hi","name_mr","farmer_name_en","farmer_name_hi","farmer_name_mr"];
function unwrapBusinessRecord(row){
 let payload={};
 for(const k of ["payload_json","record_data","data","payload","record_json","record"]){
  const value=row?.[k];
  if(value&&typeof value==="object"&&!Array.isArray(value)){payload=value;break}
  if(typeof value==="string"){try{const parsed=JSON.parse(value);if(parsed&&typeof parsed==="object"&&!Array.isArray(parsed)){payload=parsed;break}}catch{}}
 }
 const merged={...row,...payload};
 if((row?.table_name||"")==="farmers"||merged.code!==undefined){
  merged.farmer_display_name=ADMIN_NAME_KEYS.map(k=>merged[k]).find(v=>v!==null&&v!==undefined&&String(v).trim()!=="")||"";
 }
 return merged;
}
function getAdminColumns(table,rows){
 const keys=[...new Set(rows.flatMap(r=>Object.keys(r)))].filter(k=>!ADMIN_TECH_KEYS.has(k)&&!k.startsWith("_"));
 if(table==="cattle_feed_items"){
  const productMasterFields=["item_name","feed_type","supplier_name","supplier_uid","unit_kg","unit_type","purchase_rate","is_active","unit_uid","record_status"];
  return productMasterFields.filter(k=>keys.includes(k));
 }
 const preset=ADMIN_COLUMN_PRESETS[table]||[];
 let ordered=preset.filter(k=>keys.includes(k));
 if(table==="milk_collection"){
  const codeKey=keys.includes("farmer_code")?"farmer_code":(keys.includes("code")?"code":"");
  const preferred=["date","collection_date","shift",codeKey,"farmer_name","milk_type","liter","liters","fat","snf","clr","rate","amount","unit_uid","status"].filter(Boolean);
  ordered=[...new Set(preferred)].filter(k=>keys.includes(k));
 }
 if(table==="farmers"){
  ordered=["code","farmer_display_name","mobile","milk_type","address","unit_uid","status","bank","balance"].filter(k=>keys.includes(k));
  ordered=ordered.filter(k=>!["name","farmer_name","name_en","name_hi","name_mr","farmer_name_en","farmer_name_hi","farmer_name_mr"].includes(k));
 }
 const rest=keys.filter(k=>!ordered.includes(k)&&!ADMIN_TECH_KEYS.has(k)&&!ADMIN_NAME_KEYS.includes(k));
 return [...ordered,...rest].slice(0,12);
}
function parseReportDate(v){
 if(v===null||v===undefined||v==="")return NaN;
 if(typeof v==="number")return v>1000000000000?v:new Date((v-25569)*86400000).getTime();
 const s=String(v).trim();
 let m=s.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
 if(m)return Date.UTC(+m[1],+m[2]-1,+m[3]);
 m=s.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
 if(m)return Date.UTC(+m[3],+m[2]-1,+m[1]);
 const t=Date.parse(s);return Number.isNaN(t)?NaN:t;
}
function sortAdminRows(table,rows){
 const dateKey=r=>r.collection_date??r.sale_date??r.effective_date??r.date??r.created_at??r.valid_from;
 const farmerKey=r=>Number(r.farmer_code??r.code??r.farmer_id??0);
 const shiftKey=r=>({MOR:0,MORNING:0,EVE:1,EVENING:1,BOTH:2}[String(r.shift||"").toUpperCase()]??9);
 return [...rows].sort((a,b)=>{
  if(table==="farmers"){
   const diff=farmerKey(a)-farmerKey(b);if(diff)return diff;
   return String(a.farmer_display_name||"").localeCompare(String(b.farmer_display_name||""));
  }
  const da=parseReportDate(dateKey(a)),db=parseReportDate(dateKey(b));
  if(Number.isFinite(da)||Number.isFinite(db)){if(!Number.isFinite(da))return 1;if(!Number.isFinite(db))return -1;if(da!==db)return db-da;}
  const fa=farmerKey(a),fb=farmerKey(b);if(fa!==fb)return fa-fb;
  if(table==="milk_collection"){const sh=shiftKey(a)-shiftKey(b);if(sh)return sh;}
  return 0;
 });
}
async function loadOwnerRecords(d,append=false){
 const table=$("admRecordTable")?.value||selectedRecordTable;
 const unit=$("admRecordUnit")?.value||selectedRecordUnit;
 if(!table)return;
 selectedRecordTable=table;selectedRecordUnit=unit;
 const target=$("admRecordsBody");if(!target)return;
 const cacheKey=`${d.customer?.customer_id||""}|${table}|${unit}`;
 try{
  if(!append){
   recordOffset=0;target.innerHTML=`<tr><td colspan="12">${t("loading")}</td></tr>`;
   ownerRecordsCache={key:cacheKey,rows:[],total:0};
   let offset=0,total=0,hasMore=true,pages=0,all=[];
   while(hasMore&&pages++<200){
    const result=await api("owner_records",{customer_id:d.customer?.customer_id,table_name:table,unit_uid:unit,record_status:"ACTIVE",offset,limit:100});
    const page=(result.rows||[]).map(unwrapBusinessRecord);
    all.push(...page);total=Number(result.total??all.length);
    hasMore=!!result.has_more&&page.length>0;offset+=page.length;
    if(all.length>=total)hasMore=false;
   }
   all=await enrichMilkCollectionFarmerNames(table,all,d,unit);all=await enrichCattleFeedRows(table,all,d,unit);ownerRecordsCache={key:cacheKey,rows:sortAdminRows(table,all),total};
   if(hasMore)notice("Showing the first 20,000 records. Narrow the Center filter for a complete report.",true);
  }else if(ownerRecordsCache.key!==cacheKey){
   return loadOwnerRecords(d,false);
  }
  const allRows=ownerRecordsCache.rows;
  const cols=getAdminColumns(table,allRows);
  const filterBar=document.querySelector(".adm-report-filters");
  if(filterBar)filterBar.style.display=table==="farmers"?"none":"";
  let visibleRows=[...allRows];
  const from=table==="farmers"?"":($("admDateFrom")?.value||""),to=table==="farmers"?"":($("admDateTo")?.value||""),query=table==="farmers"?"":($("admRecordSearch")?.value||"").trim().toLowerCase();
  reportFilters={from,to,search:query};
  const dateValue=r=>r.collection_date??r.sale_date??r.effective_date??r.date??r.created_at??r.valid_from;
  if(from)visibleRows=visibleRows.filter(r=>{const d=parseReportDate(dateValue(r));return Number.isFinite(d)&&d>=parseReportDate(from)});
  if(to)visibleRows=visibleRows.filter(r=>{const d=parseReportDate(dateValue(r));return Number.isFinite(d)&&d<=parseReportDate(to)+86399999});
  if(query)visibleRows=visibleRows.filter(r=>Object.entries(r).some(([k,v])=>!ADMIN_TECH_KEYS.has(k)&&String(v??"").toLowerCase().includes(query)));
  if(reportSort.key){const key=reportSort.key,dir=reportSort.dir;visibleRows.sort((a,b)=>{const av=a[key],bv=b[key];const an=Number(av),bn=Number(bv);let c;if(Number.isFinite(an)&&Number.isFinite(bn))c=an-bn;else c=String(av??"").localeCompare(String(bv??""),undefined,{numeric:true,sensitivity:"base"});return c*dir;});}
  const pageRows=visibleRows.slice(recordOffset,recordOffset+50);
  document.querySelector(".adm-record-viewer")?.setAttribute("data-current-table",table);
  const centerName=uid=>{
   const unitRecord=(d.business_units||[]).find(x=>x.unit_uid===uid);
   if(unitRecord?.unit_name)return unitRecord.unit_name;
   return uid?"Historical / Unmapped Center":"—";
  };
  const html=pageRows.map(row=>`<tr>${cols.map(k=>`<td>${k==="unit_uid"?recordCell(centerName(row[k])):recordCell(row[k])}</td>`).join("")}</tr>`).join("");
  if(!append){
   $("admRecordsHead").innerHTML=cols.map(k=>`<th><button type="button" class="adm-sort-header" data-sort-key="${esc(k)}">${esc(humanColumn(k))}${reportSort.key===k?(reportSort.dir===1?" ▲":" ▼"):" ↕"}</button></th>`).join("");
   $("admRecordsHead").querySelectorAll("[data-sort-key]").forEach(btn=>btn.onclick=()=>{const key=btn.dataset.sortKey;reportSort={key,dir:reportSort.key===key?-reportSort.dir:1};recordOffset=0;loadOwnerRecords(d)});
   target.innerHTML=html||`<tr><td colspan="${Math.max(cols.length,1)}">No active records found for this Center and module.</td></tr>`;
  }else target.insertAdjacentHTML("beforeend",html);
  recordOffset+=pageRows.length;
  $("admRecordsMeta").textContent=table==="farmers"?`${Math.min(recordOffset,visibleRows.length)} of ${ownerRecordsCache.total} farmer records · Sorted by Farmer Code`:`${Math.min(recordOffset,visibleRows.length)} of ${visibleRows.length} filtered records (${ownerRecordsCache.total} total) · Default: Date newest first`;
  $("admLoadMore").classList.toggle("hidden",recordOffset>=visibleRows.length);
 }catch(e){target.innerHTML=`<tr><td colspan="12">${esc(msg(e.message))}</td></tr>`;notice(msg(e.message),true)}
}

async function getAllCurrentReportRows(d){
 const table=$("admRecordTable")?.value||selectedRecordTable;
 const unit=$("admRecordUnit")?.value||selectedRecordUnit;
 if(!table)throw new Error("Please select a module first.");
 const key=`${d.customer?.customer_id||""}|${table}|${unit}`;
 if(ownerRecordsCache.key===key&&ownerRecordsCache.rows.length>=ownerRecordsCache.total){
  let rows=[...ownerRecordsCache.rows];
  const from=$("admDateFrom")?.value||"",to=$("admDateTo")?.value||"",query=($("admRecordSearch")?.value||"").trim().toLowerCase();
  const dateValue=r=>r.collection_date??r.sale_date??r.effective_date??r.date??r.created_at??r.valid_from;
  if(from)rows=rows.filter(r=>{const x=parseReportDate(dateValue(r));return Number.isFinite(x)&&x>=parseReportDate(from)});
  if(to)rows=rows.filter(r=>{const x=parseReportDate(dateValue(r));return Number.isFinite(x)&&x<=parseReportDate(to)+86399999});
  if(query)rows=rows.filter(r=>Object.entries(r).some(([k,v])=>!ADMIN_TECH_KEYS.has(k)&&String(v??"").toLowerCase().includes(query)));
  if(reportSort.key){const k=reportSort.key,dir=reportSort.dir;rows.sort((a,b)=>String(a[k]??"").localeCompare(String(b[k]??""),undefined,{numeric:true,sensitivity:"base"})*dir)}
  return {table,unit,rows};
 }
 let offset=0,all=[],total=null,guard=0,hasMore=true;
 while(hasMore&&guard++<200){
  const res=await api("owner_records",{customer_id:d.customer?.customer_id,table_name:table,unit_uid:unit,record_status:"ACTIVE",offset,limit:100});
  const rows=(res.rows||[]).map(unwrapBusinessRecord);all.push(...rows);
  total=Number(res.total??all.length);hasMore=!!res.has_more&&rows.length>0;offset+=rows.length;
  if(all.length>=total)hasMore=false;
 }
 if(total!==null&&all.length<total)notice(`Export contains ${all.length} of ${total} records. Narrow the Center filter to export the complete data.`,true);
 all=await enrichMilkCollectionFarmerNames(table,all,d,unit);all=await enrichCattleFeedRows(table,all,d,unit);return {table,unit,rows:sortAdminRows(table,all)};
}

function exportCell(v){
 if(v===null||v===undefined)return "";
 if(typeof v==="object")return JSON.stringify(v);
 return String(v);
}
function downloadBlob(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement("a");
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function exportReportFile(kind,report,d){
 const cols=getAdminColumns(report.table,report.rows);
 if(!cols.length){notice("No exportable columns found.",true);return}
 const units=d.business_units||[];
 const centerName=uid=>units.find(x=>x.unit_uid===uid)?.unit_name||(uid?"Historical / Unmapped Center":"");
 const values=row=>cols.map(k=>k==="unit_uid"?centerName(row[k]):exportCell(row[k]));
 const matrix=[cols.map(humanColumn),...report.rows.map(values)];
 const safe=(d.customer?.dairy_name||d.customer?.customer_id||"YUVIKA").replace(/[^\w-]+/g,"_");
 const stamp=new Date().toISOString().slice(0,10);
 const title=`${d.customer?.dairy_name||"Owner"} - ${humanColumn(report.table)}`;
 if(kind==="csv"){
  const csv=matrix.map(row=>row.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join("\r\n");
  downloadBlob(new Blob(["\ufeff",csv],{type:"text/csv;charset=utf-8"}),`${safe}_${report.table}_${stamp}.csv`);
 }else if(kind==="excel"){
  const xmlEscape=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const rowsXml=matrix.map(row=>`<Row>${row.map(v=>`<Cell><Data ss:Type="String">${xmlEscape(v)}</Data></Cell>`).join("")}</Row>`).join("");
  const workbook=`<?xml version="1.0" encoding="UTF-8"?><Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet"><Worksheet ss:Name="Report"><Table>${rowsXml}</Table></Worksheet></Workbook>`;
  downloadBlob(new Blob(["\ufeff",workbook],{type:"application/vnd.ms-excel;charset=utf-8"}),`${safe}_${report.table}_${stamp}.xls`);
 }else{
  const printWin=window.open("","_blank");
  if(!printWin){notice("Please allow pop-ups to create the PDF.",true);return}
  const html=`<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:12px Arial,sans-serif;color:#111;padding:20px}h2{margin:0 0 6px}p{margin:0 0 16px;color:#555}table{width:100%;border-collapse:collapse;font-size:10px}th,td{border:1px solid #999;padding:6px;text-align:left;overflow-wrap:anywhere}th{background:#e8edf5}thead{display:table-header-group}tr{page-break-inside:avoid}@page{size:A4 landscape;margin:12mm}</style></head><body><h2>${esc(title)}</h2><p>${esc(d.customer?.customer_id||"")} · ${report.rows.length} records · ${new Date().toLocaleString()}</p><table><thead><tr>${matrix[0].map(v=>`<th>${esc(v)}</th>`).join("")}</tr></thead><tbody>${matrix.slice(1).map(r=>`<tr>${r.map(v=>`<td>${esc(v)}</td>`).join("")}</tr>`).join("")}</tbody></table><script>window.onload=()=>window.print();</script></body></html>`;
  printWin.document.open();printWin.document.write(html);printWin.document.close();
 }
}

async function deleteInactiveCenter(customerId,unit){
 if(!unit||unit.is_main_unit||unit.is_active!==false||unit.is_historical===true||!unit.unit_uid){
  notice("Only a real inactive center can be deleted.",true);return;
 }
 const centerName=unit.unit_name||unit.unit_code||unit.unit_uid;
 try{
  notice("Checking center records…");
  const preview=await api("center_delete_preview",{customer_id:customerId,unit_uid:unit.unit_uid});
  if(preview.can_delete!==true){
   const reasons=Array.isArray(preview.blockers)&&preview.blockers.length?preview.blockers.join(", "):"Server preview did not approve deletion.";
   notice("Deletion blocked: "+reasons,true);return;
  }
  const details=preview.center||{};
  const shownName=details.unit_name||centerName;
  if(!window.confirm(`Permanently delete empty inactive center "${shownName}"?\\n\\nThis cannot be undone.`))return;
  const requiredPhrase=`DELETE ${customerId} ${unit.unit_uid}`;
  const typed=window.prompt(`Type this exact confirmation to continue:\\n${requiredPhrase}`);
  if(typed!==requiredPhrase){notice("Confirmation did not match. Center was not deleted.",true);return;}
  notice("Deleting center…");
  const result=await api("center_permanent_delete",{customer_id:customerId,unit_uid:unit.unit_uid,confirmation:requiredPhrase});
  if(result.success===true){
   notice("Empty inactive center permanently deleted.");
   await loadDetail(customerId);
  }else{
   notice("Center was not deleted. Server did not confirm success.",true);
  }
 }catch(e){notice("Center deletion failed: "+msg(e.message),true);}
}


const CATTLE_FEED_FUNCTIONS={
 supplier:{label:"Supplier Master",tables:["cattle_feed_suppliers"],primary:"cattle_feed_suppliers"},
 product:{label:"Product Master",tables:["cattle_feed_items"],primary:"cattle_feed_items"},
 stock:{label:"Stock / Purchase",tables:["cattle_feed_purchases","cattle_feed_stock_lots","cattle_feed_supplier_transactions","cattle_feed_supplier_payments","cattle_feed_transactions"],primary:"cattle_feed_purchases"},
 sale:{label:"Cattle Feed Sale",tables:["cattle_feed_sales","cattle_feed_sale_settlements"],primary:"cattle_feed_sales"},
 history:{label:"Paid Transaction History",tables:["cattle_feed_supplier_payments","cattle_feed_supplier_transactions","cattle_feed_sale_settlements","yuvika_payment_transaction"],primary:"cattle_feed_supplier_payments"}
};
let activeCattleFeedFunction="supplier";
let cattleFeedSupplierCache={key:"",map:{}};
async function getCattleFeedSupplierMap(d,unit){
 const key=`${d.customer?.customer_id||""}|${unit||"ALL"}`;
 if(cattleFeedSupplierCache.key===key)return cattleFeedSupplierCache.map;
 let offset=0,rows=[],hasMore=true,total=0,guard=0;
 while(hasMore&&guard++<200){
  const res=await api("owner_records",{customer_id:d.customer?.customer_id,table_name:"cattle_feed_suppliers",unit_uid:unit||"ALL",record_status:"ACTIVE",offset,limit:100});
  const page=(res.rows||[]).map(unwrapBusinessRecord);rows.push(...page);
  total=Number(res.total??rows.length);hasMore=!!res.has_more&&page.length>0;offset+=page.length;
  if(rows.length>=total)hasMore=false;
 }
 const map={};
 rows.forEach(r=>{const id=String(r.supplier_uid||"").trim();if(id)map[id]=r.supplier_name||r.name||id});
 cattleFeedSupplierCache={key,map};return map;
}
function updateCattleFeedFunctionTabs(d){
 const wrap=$("admCattleFeedFunctions"),note=$("admCattleFeedFunctionNote");
 const isFeed=document.querySelector('[data-owner-section="records"]')?.classList.contains("hidden")===false &&
   (document.querySelector('[data-owner-menu].active')?.dataset.ownerMenu==="feed");
 if(wrap)wrap.classList.toggle("hidden",!isFeed);
 if(note)note.classList.toggle("hidden",!isFeed);
 if(!isFeed)return;
 document.querySelectorAll("[data-cf-section]").forEach(b=>b.classList.toggle("active",b.dataset.cfSection===activeCattleFeedFunction));
 const allowed=CATTLE_FEED_FUNCTIONS[activeCattleFeedFunction]?.tables||[];
 const select=$("admRecordTable");if(!select)return;
 const current=select.value;
 const present=allowed.filter(x=>[...select.options].some(o=>o.value===x));
 const choices=present.length?present:allowed;
 select.innerHTML=choices.map(x=>`<option value="${esc(x)}">${esc(moduleLabel(x))}</option>`).join("");
 const preferred=CATTLE_FEED_FUNCTIONS[activeCattleFeedFunction]?.primary;
 select.value=choices.includes(current)?current:(choices.includes(preferred)?preferred:choices[0]||"");
 selectedRecordTable=select.value;
}
async function enrichMilkCollectionFarmerNames(table,rows,d,unit){
 if(table!=="milk_collection")return rows;
 const cacheKey=`${d.customer?.customer_id||""}|${unit||"ALL"}`;
 try{
  if(farmerNameCache.key!==cacheKey){
   let offset=0,all=[],total=0,hasMore=true,guard=0;
   while(hasMore&&guard++<200){
    const res=await api("owner_records",{customer_id:d.customer?.customer_id,table_name:"farmers",unit_uid:unit||"ALL",record_status:"ACTIVE",offset,limit:100});
    const page=(res.rows||[]).map(unwrapBusinessRecord);all.push(...page);
    total=Number(res.total??all.length);hasMore=!!res.has_more&&page.length>0;offset+=page.length;
    if(all.length>=total)hasMore=false;
   }
   const map={};
   all.forEach(f=>{
    const code=String(f.farmer_code??f.code??f.farmer_id??"").trim();
    const name=ADMIN_NAME_KEYS.map(k=>f[k]).find(v=>v!==null&&v!==undefined&&String(v).trim()!=="")||f.farmer_display_name||"";
    if(code&&name)map[code]=String(name).trim();
   });
   farmerNameCache={key:cacheKey,map};
  }
  return rows.map(r=>{
   const code=String(r.farmer_code??r.code??r.farmer_id??"").trim();
   const ownName=ADMIN_NAME_KEYS.map(k=>r[k]).find(v=>v!==null&&v!==undefined&&String(v).trim()!=="");
   return {...r,farmer_name:(ownName||r.farmer_display_name||farmerNameCache.map[code]||"")};
  });
 }catch(e){
  // Keep the report readable even if farmer master lookup is unavailable.
  return rows.map(r=>({...r,farmer_name:r.farmer_name||r.farmer_display_name||""}));
 }
}

async function enrichCattleFeedRows(table,rows,d,unit){
 if(table!=="cattle_feed_items"&&table!=="cattle_feed_purchases"&&table!=="cattle_feed_stock_lots"&&table!=="cattle_feed_sales"&&table!=="cattle_feed_supplier_payments"&&table!=="cattle_feed_supplier_transactions")return rows;
 try{
  const suppliers=await getCattleFeedSupplierMap(d,unit);
  let enriched=rows.map(r=>{
   const uid=String(r.supplier_uid||"").trim();
   return uid?{...r,supplier_name:r.supplier_name||suppliers[uid]||uid}:r;
  });
  // Product Master keeps initial rates at zero; Stock / Purchase stores the
  // actual purchase-time purchase_rate and sale_rate. Show the latest
  // purchase rates on the Product Master screen without modifying source rows.
  if(table==="cattle_feed_items"){
   let offset=0,purchases=[],total=0,hasMore=true,guard=0;
   while(hasMore&&guard++<200){
    const res=await api("owner_records",{customer_id:d.customer?.customer_id,table_name:"cattle_feed_purchases",unit_uid:unit||"ALL",record_status:"ACTIVE",offset,limit:100});
    const page=(res.rows||[]).map(unwrapBusinessRecord);purchases.push(...page);
    total=Number(res.total??purchases.length);hasMore=!!res.has_more&&page.length>0;offset+=page.length;
    if(purchases.length>=total)hasMore=false;
   }
   purchases.sort((a,b)=>{
    const ad=String(a.purchase_date||a.created_at||"");
    const bd=String(b.purchase_date||b.created_at||"");
    if(ad!==bd)return bd.localeCompare(ad);
    return Number(b.id||0)-Number(a.id||0);
   });
   const latestByItem={};
   for(const purchase of purchases){
    const itemUid=String(purchase.item_uid||"").trim();
    if(itemUid&&!latestByItem[itemUid])latestByItem[itemUid]=purchase;
   }
   enriched=enriched.map(r=>{
    const purchase=latestByItem[String(r.item_uid||"").trim()];
    if(!purchase)return r;
    const currentPurchase=Number(r.purchase_rate||0),currentSale=Number(r.sale_rate||0);
    const latestPurchase=Number(purchase.purchase_rate||0),latestSale=Number(purchase.sale_rate||0);
    return {
     ...r,
     purchase_rate:currentPurchase>0?currentPurchase:latestPurchase,
     sale_rate:currentSale>0?currentSale:latestSale
    };
   });
  }
  return enriched;
 }catch{return rows}
}

function bindOwnerRecordViewer(d,allUnits,activeUnits){
 const unitSelect=$("admRecordUnit"),tableSelect=$("admRecordTable");
 document.querySelectorAll("[data-cf-section]").forEach(btn=>btn.onclick=()=>{
  activeCattleFeedFunction=btn.dataset.cfSection||"supplier";
  updateCattleFeedFunctionTabs(d);recordOffset=0;reportSort={key:"",dir:1};loadOwnerRecords(d);
 });
 document.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>{
  selectedRecordUnit=b.dataset.unit;
  if(unitSelect)unitSelect.value=selectedRecordUnit;
  document.querySelectorAll(".adm-unit-btn").forEach(x=>x.classList.toggle("selected",x.dataset.unit===selectedRecordUnit));
  loadOwnerRecords(d);
 });
 if(unitSelect)unitSelect.onchange=()=>{selectedRecordUnit=unitSelect.value;loadOwnerRecords(d)};
 if(tableSelect)tableSelect.onchange=()=>{selectedRecordTable=tableSelect.value;loadOwnerRecords(d)};
 ["admDateFrom","admDateTo","admRecordSearch"].forEach(id=>$(id)?.addEventListener("change",()=>{recordOffset=0;loadOwnerRecords(d)}));
 $("admRecordSearch")?.addEventListener("keydown",e=>{if(e.key==="Enter"){recordOffset=0;loadOwnerRecords(d)}});
 $("admClearFilters")?.addEventListener("click",()=>{["admDateFrom","admDateTo","admRecordSearch"].forEach(id=>{if($(id))$(id).value=""});reportSort={key:"",dir:1};recordOffset=0;loadOwnerRecords(d)});
 $("admLoadMore").onclick=()=>loadOwnerRecords(d,true);
 const exportClick=kind=>async()=>{try{notice("Preparing report…");const report=await getAllCurrentReportRows(d);exportReportFile(kind,report,d);notice("Report prepared.");}catch(e){notice(msg(e.message),true)}};
 $("admExportCsv").onclick=exportClick("csv");
 $("admExportExcel").onclick=exportClick("excel");
 $("admExportPdf").onclick=exportClick("pdf");
 const inactiveBtn=$("admToggleInactive"),tree=$("admCenterTree");
 if(inactiveBtn&&tree)inactiveBtn.onclick=()=>{
  showInactiveCenters=!showInactiveCenters;
  const visibleUnits=showInactiveCenters?allUnits:activeUnits;
  tree.innerHTML=unitTreeHtml(visibleUnits,null,0,true)||"<p>No centers to display.</p>";
  tree.querySelectorAll("[data-delete-center]").forEach(btn=>btn.addEventListener("click",e=>{
   e.preventDefault();e.stopPropagation();
   const unit=(d.business_units||[]).find(x=>x.unit_uid===btn.dataset.deleteCenter);
   deleteInactiveCenter(d.customer?.customer_id,unit);
  }));
  inactiveBtn.textContent=showInactiveCenters?"Hide inactive / historical centers":"Show inactive / historical centers";
  document.querySelectorAll("[data-unit]").forEach(b=>b.onclick=()=>{
   selectedRecordUnit=b.dataset.unit;
   if(unitSelect){let opt=[...unitSelect.options].find(o=>o.value===selectedRecordUnit);if(!opt){opt=document.createElement("option");opt.value=selectedRecordUnit;opt.textContent=b.querySelector("b")?.textContent||"Historical / Unmapped Center";unitSelect.appendChild(opt)}unitSelect.value=selectedRecordUnit}
   loadOwnerRecords(d);
  });
 };
 loadOwnerRecords(d);
}

function renderDetail(d){
 const c=d.customer||{},a=d.owner_account||{},u=d.business_units||[],ls=d.licenses||[],ds=d.installations||[],ps=d.payments||[],rs=d.record_summary||[],active=u.filter(x=>x.is_active).length,lic=ls.find(x=>x.status==="ACTIVE");
 const knownUnitIds=new Set(u.map(x=>x.unit_uid));
 const historicalUnits=[...new Set(rs.map(x=>x.unit_uid).filter(x=>x&&!knownUnitIds.has(x)))].map(uid=>({unit_uid:uid,parent_unit_uid:null,unit_type:"HISTORICAL",unit_name:"Historical / Deleted Center",unit_code:"",is_main_unit:false,is_active:false,is_historical:true}));
 const allUnits=[...u,...historicalUnits]; showInactiveCenters=false; const activeUnits=allUnits.filter(x=>x.is_active===true);
 const unitHtml=u.map(x=>`<div class="unit"><b>${esc(x.unit_name)} · ${esc(x.unit_type)} · ${statusText(x.is_active?"ACTIVE":"INACTIVE")}</b><small>${esc(x.unit_uid)}</small></div>`).join("")||"—";
 const recordHtml=rs.map(r=>{let un=u.find(x=>x.unit_uid===r.unit_uid);return `<tr><td>${esc(moduleLabel(r.table_name))}</td><td>${esc(un?.unit_name||(r.unit_uid?t("historicalCenter"):t("unassigned")))}</td><td>${esc(statusText(r.record_status))}</td><td>${r.total}</td><td>${date(r.last_updated)}</td></tr>`}).join("");
 const moduleTotals=[...new Set(rs.map(r=>r.table_name).filter(Boolean))].map(name=>({name,total:rs.filter(r=>r.table_name===name).reduce((n,r)=>n+Number(r.total||0),0),active:rs.filter(r=>r.table_name===name&&r.record_status==="ACTIVE").reduce((n,r)=>n+Number(r.total||0),0)})).sort((a,b)=>a.name.localeCompare(b.name));
 const moduleCards=moduleTotals.map(m=>`<button class="adm-module-card" data-module-table="${esc(m.name)}"><span>${esc(moduleLabel(m.name))}</span><b>${m.total.toLocaleString()}</b><small>${m.active.toLocaleString()} active</small></button>`).join("");
 const menuText=lang==="hi"?{overview:"ओनर डैशबोर्ड",centers:"सेंटर नेटवर्क",modules:"सभी बिजनेस मॉड्यूल",farmers:"किसान विवरण",collection:"दूध कलेक्शन",account:"अकाउंट / बकाया",advance:"एडवांस",deduction:"कटौती",rate:"रेट चार्ट",sale:"मिल्क सेल",feed:"कैटल फीड",reports:"रिपोर्ट एवं सारांश",licenses:"लाइसेंस",devices:"डिवाइस",payments:"पेमेंट"}:lang==="mr"?{overview:"ओनर डॅशबोर्ड",centers:"केंद्र नेटवर्क",modules:"सर्व बिझनेस मॉड्यूल",farmers:"शेतकरी तपशील",collection:"दूध संकलन",account:"खाते / थकबाकी",advance:"अॅडव्हान्स",deduction:"कपात",rate:"दर पत्रक",sale:"दूध विक्री",feed:"पशुखाद्य",reports:"अहवाल व सारांश",licenses:"लायसन्स",devices:"डिव्हाइस",payments:"पेमेंट"}:{overview:"Owner Dashboard",centers:"Center Network",modules:"All Business Modules",farmers:"Farmer Details",collection:"Milk Collection",account:"Accounts & Outstanding",advance:"Advance",deduction:"Deduction",rate:"Rate Chart",sale:"Milk Sale",feed:"Cattle Feed",reports:"Reports & Summary",licenses:"License Management",devices:"Device Management",payments:"Payments"};
 const tableNames=[...new Set(rs.map(x=>x.table_name).filter(Boolean))];
 const findTable=(candidates)=>candidates.find(n=>tableNames.includes(n))||"";
 const menuItems=[["overview",null],["centers",null],["modules",null],["farmers",findTable(["farmers"])],["collection",findTable(["milk_collection"])],["account",findTable(["farmer_ledger","farmer_outstanding","farmer_balance","farmer_accounts","farmer_account_ledger"])],["advance",findTable(["farmer_advance"])],["deduction",findTable(["farmer_deduction"])],["rate",findTable(["rate_chart_history","rate_chart"])],["sale",findTable(["milk_sale"])],["feed",findTable(["cattle_feed_items","cattle_feed_suppliers","cattle_feed_purchases","cattle_feed_sales","cattle_feed_stock_lots","cattle_feed_supplier_payments","cattle_feed_supplier_transactions","cattle_feed_sale_settlements","cattle_feed_transactions"])],["reports",null],["licenses",null],["devices",null],["payments",null]];
 const menuIcon={overview:"▦",centers:"▤",modules:"▧",farmers:"♙",collection:"🥛",account:"₹",advance:"＋",deduction:"−",rate:"↗",sale:"🛒",feed:"🌾",reports:"▥",licenses:"▣",devices:"▯",payments:"₹"};
 const menuState=menuItems.map(([key,table])=>{const needsTable=!['overview','centers','modules','reports','licenses','devices','payments'].includes(key);const exists=!needsTable||!!table;const count=key==="feed"?rs.filter(x=>/^cattle_feed_/.test(x.table_name||"")).reduce((n,x)=>n+Number(x.total||0),0):(table?rs.filter(x=>x.table_name===table).reduce((n,x)=>n+Number(x.total||0),0):0);return {key,table,needsTable,exists,count};});
 const renderMenuItem=({key,table,needsTable,exists,count})=>`<button type="button" class="adm-owner-menu-btn${key==="overview"?" active":""}" data-owner-menu="${key}" ${table?`data-owner-table="${table}"`:""} ${exists?"":"disabled"} title="${exists?menuText[key]:"This module has no synced server records for this Owner"}"><span>${menuIcon[key]}</span><b>${menuText[key]}</b>${needsTable?`<small>${exists?count.toLocaleString():"Not synced"}</small>`:""}</button>`;
 const activeMenuHtml=menuState.filter(x=>x.exists).map(renderMenuItem).join("");
 const inactiveMenuHtml=menuState.filter(x=>!x.exists).map(renderMenuItem).join("");
 const menuHtml=`<div class="adm-menu-group"><div class="adm-menu-group-title">ACTIVE MODULES</div>${activeMenuHtml}</div>${inactiveMenuHtml?`<div class="adm-menu-group adm-menu-inactive"><div class="adm-menu-group-title">INACTIVE / NOT SYNCED</div>${inactiveMenuHtml}</div>`:""}`;
 $("detailContent").innerHTML=`
 <div class="adm-owner-shell"><aside class="adm-owner-menu"><h3>Dairy Menu</h3><p>${esc(c.dairy_name||c.customer_id||"")}</p>${menuHtml}</aside><main class="adm-owner-main"><div class="adm-owner-section-title" id="admSectionTitle">Owner Dashboard</div>
 <div class="detail-grid" data-owner-section="overview"><article class="card"><div class="owner-head"><div><h2>${esc(c.dairy_name)}</h2><p>${esc(c.owner_name)} · ${esc(c.customer_id)}</p></div><span class="pill">${esc(statusText(c.status))}</span></div><div class="info">
 <div><small>${t("mobile")}</small><b>${esc(c.mobile)}</b></div><div><small>${t("email")}</small><b>${esc(c.email||t("notLinked"))}</b></div><div><small>${t("plan")}</small><b>${esc(c.plan)}</b></div><div><small>${t("created")}</small><b>${date(c.created_at)}</b></div><div><small>User UID</small><b>${esc(a.user_uid)}</b></div><div><small>Role / Account</small><b>${esc(a.role)} / ${esc(statusText(a.status))}</b></div></div><div class="adm-owner-password-action"><button type="button" id="admResetOwnerPassword" class="view-btn">🔐 Reset Owner Password</button><small>Admin-only action · Current password stops working immediately</small></div></article>
 <article class="card"><h3>${t("accountSnapshot")}</h3><div class="mini"><div><b>${active}</b><span>${t("activeCenters")}</span></div><div><b>${d.total_master_records||0}</b><span>${t("masterRecords")}</span></div><div><b>${ps.length}</b><span>${t("payments")}</span></div></div><div class="info"><div><small>${t("licenseStatus")}</small><b>${esc(statusText(lic?.status)||"—")}</b></div><div><small>${t("expiry")}</small><b>${date(lic?.expiry_date)}</b></div></div></article></div>
 <article class="card adm-network-card" data-owner-section="centers"><div class="adm-section-heading"><div><h3>${t("businessUnits")} (${u.length})</h3><p>Open a center to view its records below.</p></div><span class="adm-count-chip">${active} active</span></div><div class="adm-network-tree">${unitTreeHtml(allUnits,null,0,true)||unitHtml||"—"}</div></article>
 <article class="card" data-owner-section="licenses"><h3>${t("licenseHistory")}</h3><div class="table-wrap"><table><thead><tr><th>${t("type")}</th><th>${t("status")}</th><th>${t("start")}</th><th>${t("expiry")}</th><th>${t("remainingDays")}</th></tr></thead><tbody>${ls.map(x=>`<tr><td>${esc(x.license_type)}</td><td>${esc(statusText(x.status))}</td><td>${date(x.start_date)}</td><td>${date(x.expiry_date)}</td><td>${esc(x.remaining_days)}</td></tr>`).join("")||`<tr><td colspan="5">${t("noLicenses")}</td></tr>`}</tbody></table></div></article>
 <article class="card" data-owner-section="devices"><h3>${t("deviceInstallations")} (${ds.length})</h3><div class="table-wrap"><table><thead><tr><th>${t("status")}</th><th>${t("version")}</th><th>${t("deviceId")}</th><th>${t("installed")}</th><th>${t("lastSeen")}</th><th>Admin Action</th></tr></thead><tbody>${ds.map(x=>{const installationId=x.installation_id||x.id||"";return `<tr><td>${esc(statusText(x.status))}</td><td>${esc(x.app_version||t("notReported"))}</td><td>${esc(x.device_id||t("notReported"))}</td><td>${date(x.installed_at)}</td><td>${date(x.last_seen_at)}</td><td>${x.status==="REVOKED"&&installationId?`<button type="button" class="view-btn" data-reactivate-installation="${esc(installationId)}">Reactivate</button>`:"—"}</td></tr>`}).join("")||`<tr><td colspan="6">${t("noInstallations")}</td></tr>`}</tbody></table></div><small>Only REVOKED installations show the Reactivate action. Admin session and exact confirmation are required.</small></article>
 <article class="card" data-owner-section="payments"><h3>${t("payments")}</h3><div class="table-wrap"><table><thead><tr><th>${t("created")}</th><th>${t("amount")}</th><th>${t("paymentStatus")}</th><th>${t("method")}</th><th>${t("transaction")}</th></tr></thead><tbody>${ps.map(x=>`<tr><td>${date(x.payment_date)}</td><td>${esc(x.amount)}</td><td>${esc(x.payment_status)}</td><td>${esc(x.payment_method)}</td><td>${esc(x.transaction_id)}</td></tr>`).join("")||`<tr><td colspan="5">${t("noPayments")}</td></tr>`}</tbody></table></div></article>
 <article class="card adm-modules-card" data-owner-section="modules"><div class="adm-section-heading"><div><h3>Business Modules</h3><p>Choose a module to inspect its synced records.</p></div><span class="adm-count-chip">${moduleTotals.length} modules</span></div><div class="adm-module-grid">${moduleCards||`<p>${t("noRecords")}</p>`}</div></article>
  <article class="card" data-owner-section="summary"><h3>${t("recordSummary")} ${d.record_summary_truncated?"— "+t("truncated"):""}</h3><div class="table-wrap"><table><thead><tr><th>${t("module")}</th><th>${t("center")}</th><th>${t("recordStatus")}</th><th>${t("count")}</th><th>${t("lastUpdated")}</th></tr></thead><tbody>${recordHtml||`<tr><td colspan="5">${t("noRecords")}</td></tr>`}</tbody></table></div><p>${t("totalReported")}: ${d.total_master_records||0}. ${t("summaryGrouped")}</p></article>
  <article class="card adm-record-viewer" data-owner-section="records"><h3 id="admRecordsTitle">Business Records · Read Only</h3>
   <p class="sub">Choose a module and Center. Only records synced to the YUVIKA Server are shown here.</p>
   <div class="adm-viewer-grid"><div class="adm-tree"><div class="adm-tree-head"><b>Center Network</b><span class="adm-center-count">${activeUnits.length} Active</span></div><button type="button" id="admToggleInactive" class="adm-inactive-toggle">Show inactive / historical centers</button><div id="admCenterTree">${unitTreeHtml(activeUnits,null)||`<p>No active centers found.</p>`}</div></div>
    <div class="adm-data">
     <div id="admCattleFeedFunctions" class="adm-cf-functions hidden" aria-label="Cattle Feed Functions">
      <button type="button" class="adm-cf-tab active" data-cf-section="supplier">Supplier Master</button>
      <button type="button" class="adm-cf-tab" data-cf-section="product">Product Master</button>
      <button type="button" class="adm-cf-tab" data-cf-section="stock">Stock / Purchase</button>
      <button type="button" class="adm-cf-tab" data-cf-section="sale">Cattle Feed Sale</button>
      <button type="button" class="adm-cf-tab" data-cf-section="history">Paid Transaction History</button>
     </div>
     <div id="admCattleFeedFunctionNote" class="adm-cf-note hidden">Read-only view of the selected Cattle Feed function. Select a Center to narrow the records.</div>
     <div class="adm-controls adm-export-controls"><select id="admRecordUnit"><option value="ALL">All Centers</option>${activeUnits.map(x=>`<option value="${esc(x.unit_uid)}">${esc(x.unit_name||x.unit_uid)}</option>`).join("")}</select><select id="admRecordTable">${[...new Set(rs.map(x=>x.table_name))].sort().map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")}</select><div class="adm-export-actions"><button type="button" id="admExportCsv" class="view-btn">⬇ CSV</button><button type="button" id="admExportExcel" class="view-btn">⬇ Excel</button><button type="button" id="admExportPdf" class="view-btn">⎙ PDF / Print</button></div></div><div class="adm-report-filters"><label>From Date<input type="date" id="admDateFrom"></label><label>To Date<input type="date" id="admDateTo"></label><label class="adm-report-search">Search records<input type="search" id="admRecordSearch" placeholder="Farmer code, name, mobile…"></label><button type="button" id="admClearFilters" class="view-btn">Clear Filters</button></div><div id="admRecordsMeta" class="adm-meta">Loading records…</div><div class="table-wrap"><table><thead><tr id="admRecordsHead"></tr></thead><tbody id="admRecordsBody"><tr><td>Loading…</td></tr></tbody></table></div><button id="admLoadMore" class="view-btn hidden">Load more</button></div>
   </div></article></main></div>`; 
  selectedRecordUnit="ALL";selectedRecordTable=[...new Set(rs.map(x=>x.table_name))].sort()[0]||"";
  bindOwnerRecordViewer(d,allUnits,activeUnits);
  $("admResetOwnerPassword")?.addEventListener("click",()=>resetOwnerPassword(d));
  $("detailContent").querySelectorAll("[data-reactivate-installation]").forEach(btn=>btn.addEventListener("click",()=>reactivateInstallation(d,btn.dataset.reactivateInstallation,btn)));
  $("detailContent").querySelectorAll("[data-delete-center]").forEach(btn=>btn.addEventListener("click",e=>{
   e.preventDefault();e.stopPropagation();
   const unit=u.find(x=>x.unit_uid===btn.dataset.deleteCenter);
   deleteInactiveCenter(c.customer_id||c.customerId||d.customer?.customer_id,unit);
  }));
  document.querySelectorAll("[data-owner-menu]").forEach(btn=>btn.addEventListener("click",()=>{
   if(btn.disabled)return;
   const key=btn.dataset.ownerMenu, table=btn.dataset.ownerTable;
   const heading=btn.querySelector("b")?.textContent||"Owner Details";const titleEl=$("admSectionTitle");if(titleEl)titleEl.textContent=heading;
   document.querySelectorAll(".adm-owner-menu-btn").forEach(x=>x.classList.toggle("active",x===btn));
   const sectionMap={overview:"overview",centers:"centers",modules:"modules",licenses:"licenses",devices:"devices",payments:"payments",reports:"summary"};
   const target=sectionMap[key]||"records";
   document.querySelectorAll("[data-owner-section]").forEach(el=>el.classList.toggle("hidden",el.dataset.ownerSection!==target));
   if(key==="feed"){
    activeCattleFeedFunction="supplier";
    updateCattleFeedFunctionTabs(d);
   }else{
    $("admCattleFeedFunctions")?.classList.add("hidden");
    $("admCattleFeedFunctionNote")?.classList.add("hidden");
   }
   if(table && key!=="feed"){
    const select=$("admRecordTable");
    if(select && [...select.options].some(o=>o.value===table)){select.value=table;selectedRecordTable=table;}
    const unitSelect=$("admRecordUnit");if(unitSelect)unitSelect.value="ALL";selectedRecordUnit="ALL";
    loadOwnerRecords(d);
   }else if(key==="feed"){
    const unitSelect=$("admRecordUnit");if(unitSelect)unitSelect.value="ALL";selectedRecordUnit="ALL";
    loadOwnerRecords(d);
   }
   if(key==="records")document.querySelector('[data-owner-section="records"]')?.scrollIntoView({behavior:"smooth",block:"start"});
  }));
  document.querySelectorAll("[data-module-table]").forEach(card=>card.addEventListener("click",()=>{
   const table=card.dataset.moduleTable, btn=document.querySelector(`[data-owner-menu][data-owner-table="${CSS.escape(table)}"]`);
   if(btn)btn.click(); else {document.querySelectorAll("[data-owner-section]").forEach(el=>el.classList.toggle("hidden",el.dataset.ownerSection!=="records"));const sel=$("admRecordTable");if(sel){sel.value=table;selectedRecordTable=table;loadOwnerRecords(d);}}
  }));
  document.querySelector('[data-owner-menu="overview"]')?.click();
}

async function reactivateInstallation(d,installationId,button){
 const customerId=String(d?.customer?.customer_id||"").trim();
 const id=String(installationId||"").trim();
 if(!/^YUV\d{6}$/.test(customerId)||!id){notice("Invalid customer or installation ID.",true);return}
 if(!session?.token){notice(t("sessionExpired"),true);loginView();return}
 const confirmation=`REACTIVATE ${customerId} ${id}`;
 if(!window.confirm(`Reactivate this revoked device for ${customerId}?\n\nThis will restore server authorization for this installation. It will not upload, download, or replace phone data.`))return;
 const typed=window.prompt(`Type this exact confirmation to continue:\n${confirmation}`);
 // Normalize accidental outer/repeated spaces and invisible zero-width characters.
 // The server still receives the canonical confirmation string generated above.
 const normalizeConfirmation=value=>String(value??"")
  .replace(/[\u200B-\u200D\uFEFF]/g,"")
  .trim().replace(/\s+/g," ").toUpperCase();
 if(normalizeConfirmation(typed)!==normalizeConfirmation(confirmation)){
  notice("Confirmation did not match. Device was not changed.",true);return
 }
 if(button){button.disabled=true;button.textContent="Reactivating…"}
 try{
  const result=await api("installation_reactivate",{customer_id:customerId,installation_id:id,confirmation});
  if(result.success===true){notice(`Installation reactivated for ${customerId}. Refreshing device status…`);await loadDetail(customerId)}
  else{notice("Server did not confirm reactivation. Device status was not changed.",true)}
 }catch(e){notice("Device reactivation failed: "+msg(e.message),true)}
 finally{if(button&&button.isConnected){button.disabled=false;button.textContent="Reactivate"}}
}

async function resetOwnerPassword(d){
 const customerId=String(d?.customer?.customer_id||"").trim();
 const ownerName=String(d?.customer?.owner_name||d?.customer?.dairy_name||customerId);
 if(!/^YUV\d{6}$/.test(customerId)){notice("Invalid Owner Customer ID.",true);return}
 if(!session?.token){notice(t("sessionExpired"),true);loginView();return}
 if(!window.confirm(`Reset password for ${ownerName} (${customerId})?\n\nThe current password will stop working immediately.`))return;
 const password=window.prompt("Enter a new temporary password (minimum 6 characters):");
 if(password===null)return;
 if(password.length<6||password.length>128){notice("Password must contain 6 to 128 characters.",true);return}
 const confirmPassword=window.prompt("Re-enter the new password to confirm:");
 if(confirmPassword===null)return;
 if(password!==confirmPassword){notice("Passwords do not match. Nothing was changed.",true);return}
 const button=$("admResetOwnerPassword");
 if(button){button.disabled=true;button.textContent="Resetting password…"}
 try{
  await api("owner_password_reset",{customer_id:customerId,new_password:password});
  notice(`Owner password reset successfully for ${customerId}. Share the temporary password securely with the Owner.`);
 }catch(e){notice("Owner password reset failed: "+msg(e.message),true)}
 finally{if(button){button.disabled=false;button.textContent="🔐 Reset Owner Password"}}
}

function msg(e){const map={INVALID_CREDENTIALS:"invalidCredentials",LOGIN_RATE_LIMITED:"rateLimited",SESSION_EXPIRED_OR_INVALID:"sessionExpired",ADMIN_INACTIVE:"adminInactive",PASSWORD_CHANGE_REQUIRED:"passwordChange",CONFIG_MISSING:"configMissing"};return map[e]?t(map[e]):(e||t("unknownError"))}

const admStyle=document.createElement("style");admStyle.textContent=`
.adm-owner-password-action{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px solid var(--border,var(--line))}.adm-owner-password-action small{font-size:11px;color:var(--muted)}

.adm-viewer-grid{display:grid;grid-template-columns:minmax(220px, .8fr) minmax(0,2fr);gap:18px;margin-top:14px}
.adm-tree,.adm-data{min-width:0;background:var(--card,transparent);border:1px solid var(--border,#dce2ec);border-radius:12px;padding:12px}
.adm-unit-node{margin-top:7px}.adm-unit-row{display:flex;align-items:stretch;gap:6px}.adm-unit-row .adm-unit-btn{flex:1;min-width:0}.adm-center-delete{border:1px solid #c94b4b;border-radius:8px;padding:0 10px;background:transparent;color:#c94b4b;font-weight:600;cursor:pointer}.adm-center-delete:hover{background:rgba(201,75,75,.1)}.adm-unit-btn{display:flex;align-items:center;gap:7px;width:100%;text-align:left;padding:9px;border:1px solid var(--border,#dce2ec);border-radius:8px;background:transparent;color:inherit;cursor:pointer}.adm-unit-btn small{opacity:.65}.adm-unit-btn em{margin-left:auto;font-size:11px;opacity:.7;font-style:normal}.adm-unit-btn.selected,.adm-unit-btn:hover{border-color:#4b78e8;background:rgba(65,110,230,.12)}
.adm-all-btn,.adm-controls select{padding:9px;border:1px solid var(--border,#dce2ec);border-radius:8px;background:var(--input,#fff);color:inherit;margin:8px 5px 4px 0}.adm-controls{display:flex;gap:8px;flex-wrap:wrap}.adm-controls select{min-width:150px}.adm-meta{font-size:12px;opacity:.7;margin:8px 0}.adm-data table{min-width:620px}.adm-record-viewer .sub{opacity:.7;font-size:13px}
@media(max-width:900px){.adm-viewer-grid{grid-template-columns:1fr}.adm-tree{max-height:300px;overflow:auto}}
.owner-click-row{cursor:pointer;transition:background .15s ease}
.owner-click-row:hover{background:rgba(76,125,220,.13)}
.owner-click-row:focus{outline:2px solid #4b78e8;outline-offset:-2px}
.owner-click-row .dairy{cursor:pointer}
`;


// Admin dashboard quick navigation: KPI cards focus the relevant Owner list filter.
document.querySelectorAll(".stats article").forEach((card,index)=>{card.tabIndex=0;card.setAttribute("role","button");card.addEventListener("click",()=>{if(index===1){$("filter").value="ACTIVE";renderOwners()}else if(index===0){$("filter").value="ALL";renderOwners()}else{notice(index===2?"License totals are shown in Owner details.":"Installation totals are shown in Owner details.")}});card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();card.click()}})});

admStyle.textContent+=`
.adm-cf-functions{display:flex;gap:7px;flex-wrap:wrap;margin:2px 0 12px;padding:8px;border:1px solid var(--border,#dce2ec);border-radius:10px;background:rgba(74,120,220,.06)}
.adm-cf-tab{border:1px solid var(--border,#dce2ec);border-radius:8px;padding:9px 12px;background:var(--card,#fff);color:inherit;font:600 12px inherit;cursor:pointer}
.adm-cf-tab:hover,.adm-cf-tab.active{background:rgba(74,120,220,.16);border-color:#4b78e8;color:inherit}
.adm-cf-note{font-size:12px;color:var(--muted);margin:0 0 10px}
html[data-theme="dark"] .adm-cf-functions{background:#172942;border-color:#304562}
html[data-theme="dark"] .adm-cf-tab{background:#142136;border-color:#304562;color:#e6edf7}
html[data-theme="dark"] .adm-cf-tab.active{background:#203b60;border-color:#5b8fe2}
@media(max-width:700px){.adm-cf-tab{flex:1 1 45%;text-align:center}}
`;
document.head.appendChild(admStyle);

setTheme(theme);
applyLanguage();
try{let s=JSON.parse(sessionStorage.getItem(sk)||"null");if(s?.token&&new Date(s.expiresAt)>new Date()){session=s;appView();dashboard()}else{sessionStorage.removeItem(sk);loginView()}}catch{loginView()}
})();
const ownerMenuStyle=document.createElement("style");ownerMenuStyle.textContent=`
.adm-owner-shell{display:grid;grid-template-columns:235px minmax(0,1fr);gap:16px;align-items:start}
.adm-owner-menu{position:sticky;top:12px;max-height:calc(100vh - 130px);overflow:auto;padding:14px;background:var(--card,rgba(20,35,58,.9));border:1px solid var(--border,#33445f);border-radius:14px}
.adm-owner-menu h3{margin:2px 4px 4px;font-size:16px}.adm-owner-menu>p{margin:0 4px 12px;font-size:12px;opacity:.65;overflow-wrap:anywhere}
.adm-owner-menu-btn{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:7px;width:100%;padding:10px 9px;margin:4px 0;text-align:left;border:1px solid transparent;border-radius:9px;background:transparent;color:inherit;cursor:pointer;font:inherit}
.adm-owner-menu-btn b{font-size:12px;font-weight:600}.adm-owner-menu-btn small{font-size:10px;opacity:.6}.adm-owner-menu-btn:hover,.adm-owner-menu-btn.active{background:rgba(74,120,220,.16);border-color:rgba(85,135,230,.42)}
.adm-owner-menu-btn:disabled{opacity:.38;cursor:not-allowed}.adm-owner-main{min-width:0}.adm-owner-main>[data-owner-section]{margin-bottom:14px}.adm-owner-main .hidden{display:none!important}
@media(max-width:950px){.adm-owner-shell{grid-template-columns:1fr}.adm-owner-menu{position:relative;top:auto;max-height:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}.adm-owner-menu h3,.adm-owner-menu>p{grid-column:1/-1}}
@media(max-width:560px){.adm-owner-menu{grid-template-columns:1fr}}
`;
document.head.appendChild(ownerMenuStyle);

const adminPolish=document.createElement("style");adminPolish.textContent=`
.adm-owner-shell{display:grid;grid-template-columns:245px minmax(0,1fr);gap:16px;align-items:start}.adm-owner-menu{position:sticky;top:14px;max-height:calc(100vh - 130px);overflow:auto;padding:14px;background:var(--card,#fff);border:1px solid var(--border,var(--line));border-radius:14px}.adm-owner-menu h3{margin:2px 4px 4px;font:800 15px Manrope}.adm-owner-menu>p{margin:0 4px 12px;font-size:11px;color:var(--muted);overflow-wrap:anywhere}.adm-owner-menu-btn{display:grid;grid-template-columns:24px minmax(0,1fr) auto;align-items:center;gap:7px;width:100%;padding:10px 9px;margin:3px 0;text-align:left;border:1px solid transparent;border-radius:9px;background:transparent;color:inherit;cursor:pointer;font:inherit}.adm-owner-menu-btn b{font-size:11px;font-weight:700}.adm-owner-menu-btn small{font-size:10px;opacity:.65}.adm-owner-menu-btn:hover,.adm-owner-menu-btn.active{background:rgba(74,120,220,.13);border-color:rgba(85,135,230,.4)}.adm-owner-menu-btn:disabled{opacity:.38;cursor:not-allowed}.adm-owner-main{min-width:0}.adm-owner-section-title{font:800 18px Manrope;margin:2px 0 14px}.adm-owner-main>[data-owner-section]{margin-bottom:14px}.adm-owner-main .hidden{display:none!important}.stats article{cursor:pointer}.stats article:focus{outline:2px solid var(--blue);outline-offset:2px}@media(max-width:950px){.adm-owner-shell{grid-template-columns:1fr}.adm-owner-menu{position:relative;top:auto;max-height:none;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px}.adm-owner-menu h3,.adm-owner-menu>p{grid-column:1/-1}}@media(max-width:560px){.adm-owner-menu{grid-template-columns:1fr}}
html[data-theme="dark"] .adm-owner-menu{background:#142136;border-color:#2a3b55}html[data-theme="dark"] .adm-owner-menu-btn:hover,html[data-theme="dark"] .adm-owner-menu-btn.active{background:#203653;border-color:#496ba8}
`;document.head.appendChild(adminPolish);
