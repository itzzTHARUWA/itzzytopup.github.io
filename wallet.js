import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, collection, query, where } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";

const firebaseConfig={apiKey:"AIzaSyDPpm_qciSNebF4ZW1HSp-qUQkT8LP_3Ek",authDomain:"itzzytopupstore.firebaseapp.com",projectId:"itzzytopupstore",storageBucket:"itzzytopupstore.firebasestorage.app",messagingSenderId:"204363256065",appId:"1:204363256065:web:24d16f55ef178285d20b00"};
const app=initializeApp(firebaseConfig); const auth=getAuth(app); const db=getFirestore(app); const functions=getFunctions(app,"us-central1");
const provider=new GoogleAuthProvider(); let walletUnsub=null,orderUnsub=null,method="Bank / iPay";
const ensureUserProfile=httpsCallable(functions,"ensureUserProfile"); const submitDeposit=httpsCallable(functions,"submitDepositRequest");

document.getElementById("login-btn").addEventListener("click",()=>signInWithPopup(auth,provider).catch(e=>alert(e.message)));
document.getElementById("logout-btn").addEventListener("click",()=>signOut(auth));
document.getElementById("open-add-funds").addEventListener("click",()=>{document.getElementById("add-funds-modal").style.display="flex"});
document.getElementById("close-add-funds").addEventListener("click",()=>document.getElementById("add-funds-modal").style.display="none");
document.getElementById("tab-bank").addEventListener("click",()=>selectMethod("bank")); document.getElementById("tab-binance").addEventListener("click",()=>selectMethod("binance"));
function selectMethod(type){method=type==="binance"?"Binance Pay":"Bank / iPay";const bank=type!=="binance";document.getElementById("info-bank").style.display=bank?"block":"none";document.getElementById("info-binance").style.display=bank?"none":"block";document.getElementById("tab-bank").style.background=bank?"#f59e0b":"#2a2a3d";document.getElementById("tab-binance").style.background=bank?"#2a2a3d":"#f59e0b";}
document.getElementById("submit-deposit-btn").addEventListener("click",async()=>{const amount=Number(document.getElementById("deposit-amount").value);const refId=document.getElementById("deposit-ref").value.trim();const msg=document.getElementById("deposit-msg");if(!Number.isSafeInteger(amount)||amount<50){msg.style.color="#ff5252";msg.textContent="Minimum Rs. 50 required.";return;}if(!refId){msg.style.color="#ff5252";msg.textContent="Transaction / Reference ID required.";return;}const btn=document.getElementById("submit-deposit-btn");btn.disabled=true;try{await submitDeposit({amount,refId,method});msg.style.color="#00e676";msg.textContent="✅ Deposit request submitted for approval.";document.getElementById("deposit-amount").value="";document.getElementById("deposit-ref").value="";}catch(e){msg.style.color="#ff5252";msg.textContent=e.message||"Could not submit request.";}finally{btn.disabled=false;}});

onAuthStateChanged(auth,async user=>{
 if(walletUnsub)walletUnsub();if(orderUnsub)orderUnsub();const loggedOut=document.getElementById("logged-out-view");const loggedIn=document.getElementById("logged-in-view");
 if(!user){loggedOut.style.display="block";loggedIn.style.display="none";document.getElementById("order-history-list").textContent="Sign in to view order history.";return;}
 loggedOut.style.display="none";loggedIn.style.display="flex";
 try{await ensureUserProfile();}catch(e){console.error(e);}
 const userRef=doc(db,"users",user.uid);walletUnsub=onSnapshot(userRef,snap=>{const balance=snap.exists()?Number(snap.data().balance)||0:0;document.getElementById("wallet-balance").textContent=balance.toFixed(2);});
 const oq=query(collection(db,"orders"),where("uid","==",user.uid));orderUnsub=onSnapshot(oq,snap=>{const rows=[];snap.forEach(d=>rows.push({id:d.id,...d.data()}));rows.sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));const list=document.getElementById("order-history-list");if(!rows.length){list.textContent="No orders yet.";return;}list.innerHTML="";rows.forEach(o=>{const card=document.createElement("div");card.style.cssText="background:#181824;border:1px solid #2e2e42;border-radius:10px;padding:12px;margin-bottom:10px";card.innerHTML=`<p><strong>${o.game||"-"}</strong> — ${o.packageName||"-"}</p><p style="margin:5px 0">Player ID: <code>${String(o.playerId||"").replace(/[<>]/g,"")}</code></p><p>Rs. ${Number(o.price||0).toFixed(2)} · <span style="color:${o.status==="completed"?"#00e676":o.status==="cancelled"?"#ff5252":"#f59e0b"}">${String(o.status||"pending")}</span></p>`;list.appendChild(card);});},e=>{document.getElementById("order-history-list").textContent="Could not load orders: "+e.message;});
});

// Put the wallet beside search in the header; remove the header and bottom-nav support shortcuts.
const headerRight=document.querySelector(".app-header .header-right");
const wallet=document.getElementById("top-right-wallet");
const search=document.getElementById("searchToggle");
if(headerRight&&wallet&&search){
  headerRight.querySelector(".profile-btn")?.remove();
  document.querySelector(".bottom-nav a[href^='https://wa.me']")?.remove();
  headerRight.style.setProperty("display","flex","important");
  headerRight.style.setProperty("align-items","center","important");
  headerRight.style.setProperty("gap","10px","important");
  wallet.style.setProperty("position","static","important");
  wallet.style.setProperty("top","auto","important");
  wallet.style.setProperty("right","auto","important");
  wallet.style.setProperty("z-index","auto","important");
  wallet.style.setProperty("padding","6px 10px","important");
  wallet.style.setProperty("gap","7px","important");
  wallet.style.setProperty("margin","0","important");
  headerRight.appendChild(wallet);
}
