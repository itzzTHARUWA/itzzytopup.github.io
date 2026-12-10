import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFirestore, doc, getDoc, setDoc, onSnapshot, collection, query, where, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

const firebaseConfig={apiKey:"AIzaSyDPpm_qciSNebF4ZW1HSp-qUQkT8LP_3Ek",authDomain:"itzzytopupstore.firebaseapp.com",projectId:"itzzytopupstore",storageBucket:"itzzytopupstore.firebasestorage.app",messagingSenderId:"204363256065",appId:"1:204363256065:web:24d16f55ef178285d20b00"};
const app=initializeApp(firebaseConfig); const auth=getAuth(app); const db=getFirestore(app);
const provider=new GoogleAuthProvider(); let walletUnsub=null,orderUnsub=null,method="Bank / iPay";

async function ensureUserProfile(user){
 const userRef=doc(db,"users",user.uid);const snap=await getDoc(userRef);
 if(!snap.exists())await setDoc(userRef,{balance:0,email:user.email||"",name:user.displayName||"",createdAt:serverTimestamp()});
 return userRef;
}

document.getElementById("login-btn").addEventListener("click",()=>signInWithPopup(auth,provider).catch(e=>alert(e.message)));
document.getElementById("logout-btn").addEventListener("click",()=>signOut(auth));
document.getElementById("open-add-funds").addEventListener("click",()=>{document.getElementById("add-funds-modal").style.display="flex";closeWalletMenu()});
document.getElementById("close-add-funds").addEventListener("click",()=>document.getElementById("add-funds-modal").style.display="none");
document.getElementById("tab-bank").addEventListener("click",()=>selectMethod("bank"));
document.getElementById("tab-binance").addEventListener("click",()=>selectMethod("binance"));
function selectMethod(type){method=type==="binance"?"Binance Pay":"Bank / iPay";const bank=type!=="binance";document.getElementById("info-bank").style.display=bank?"block":"none";document.getElementById("info-binance").style.display=bank?"none":"block";document.getElementById("tab-bank").style.background=bank?"#f59e0b":"#2a2a3d";document.getElementById("tab-binance").style.background=bank?"#2a2a3d":"#f59e0b";}

document.getElementById("submit-deposit-btn").addEventListener("click",async()=>{
 const amount=Number(document.getElementById("deposit-amount").value);const refId=document.getElementById("deposit-ref").value.trim();const msg=document.getElementById("deposit-msg");
 if(!auth.currentUser){msg.style.color="#ff5252";msg.textContent="Please sign in first.";return;}
 if(!Number.isSafeInteger(amount)||amount<50){msg.style.color="#ff5252";msg.textContent="Minimum Rs. 50 required.";return;}
 if(!refId||refId.length>120){msg.style.color="#ff5252";msg.textContent="Enter a valid Transaction / Reference ID.";return;}
 const btn=document.getElementById("submit-deposit-btn");btn.disabled=true;
 try{const requestRef=doc(collection(db,"deposit_requests"));await setDoc(requestRef,{uid:auth.currentUser.uid,amount,refId,method,status:"pending",createdAt:serverTimestamp()});msg.style.color="#00e676";msg.textContent="✅ Deposit request submitted for approval.";document.getElementById("deposit-amount").value="";document.getElementById("deposit-ref").value="";}
 catch(e){msg.style.color="#ff5252";msg.textContent=e.message||"Could not submit request.";}
 finally{btn.disabled=false;}
});

let walletActionsMenu=null;
function closeWalletMenu(){if(walletActionsMenu){walletActionsMenu.style.display="none";walletActionsMenu.hidden=true;document.getElementById("wallet-menu-toggle")?.setAttribute("aria-expanded","false");}}

onAuthStateChanged(auth,async user=>{
 if(walletUnsub)walletUnsub();if(orderUnsub)orderUnsub();const loggedOut=document.getElementById("logged-out-view");const loggedIn=document.getElementById("logged-in-view");
 if(!user){loggedOut.style.display="block";loggedIn.style.display="none";closeWalletMenu();document.getElementById("order-history-list").textContent="Sign in to view order history.";return;}
 loggedOut.style.display="none";loggedIn.style.display="flex";
 try{await ensureUserProfile(user);}catch(e){console.error("Could not create wallet profile:",e);}
 const userRef=doc(db,"users",user.uid);walletUnsub=onSnapshot(userRef,snap=>{const balance=snap.exists()?Number(snap.data().balance)||0:0;document.getElementById("wallet-balance").textContent=balance.toFixed(2);});
 const oq=query(collection(db,"orders"),where("uid","==",user.uid));
 orderUnsub=onSnapshot(oq,snap=>{const rows=[];snap.forEach(d=>rows.push({id:d.id,...d.data()}));rows.sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));const list=document.getElementById("order-history-list");list.replaceChildren();if(!rows.length){list.textContent="No orders yet.";return;}rows.forEach(o=>{const card=document.createElement("div");card.style.cssText="background:#181824;border:1px solid #2e2e42;border-radius:10px;padding:12px;margin-bottom:10px";const title=document.createElement("p");const game=document.createElement("strong");game.textContent=o.game||"-";title.append(game,document.createTextNode(" — "+(o.packageName||"-")));const player=document.createElement("p");player.style.margin="5px 0";player.textContent="Player ID: "+(o.playerId||"");const status=document.createElement("p");status.textContent=`Rs. ${Number(o.price||0).toFixed(2)} · ${o.status||"pending"}`;status.style.color=o.status==="completed"?"#00e676":o.status==="cancelled"?"#ff5252":"#f59e0b";card.append(title,player,status);list.appendChild(card);});},e=>{document.getElementById("order-history-list").textContent="Could not load orders: "+e.message;});
});

const headerRight=document.querySelector(".app-header .header-right");const wallet=document.getElementById("top-right-wallet");const search=document.getElementById("searchToggle");const loggedInView=document.getElementById("logged-in-view");
if(headerRight&&wallet&&search&&loggedInView){
 headerRight.querySelector(".profile-btn")?.remove();document.querySelector(".bottom-nav a[href^='https://wa.me']")?.remove();headerRight.style.setProperty("display","flex","important");headerRight.style.setProperty("align-items","center","important");headerRight.style.setProperty("gap","8px","important");
 wallet.style.cssText+=";position:relative!important;top:auto!important;right:auto!important;z-index:10001!important;padding:0!important;gap:0!important;margin:0!important;background:transparent!important;border:0!important;box-shadow:none!important;overflow:visible!important";headerRight.appendChild(wallet);
 const balance=document.querySelector("#logged-in-view > span");const addButton=document.getElementById("open-add-funds");const logoutButton=document.getElementById("logout-btn");const toggle=document.createElement("button");
 toggle.id="wallet-menu-toggle";toggle.type="button";toggle.setAttribute("aria-label","Wallet options");toggle.setAttribute("aria-expanded","false");toggle.style.cssText="display:flex;align-items:center;gap:5px;padding:7px 10px;border:1px solid #2e2e42;border-radius:22px;background:#181824;color:#00e676;box-shadow:0 3px 10px rgba(0,0,0,.25);font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer";
 if(balance)toggle.appendChild(balance);const chevron=document.createElement("span");chevron.textContent="▾";chevron.setAttribute("aria-hidden","true");chevron.style.color="#aaa";toggle.appendChild(chevron);
 walletActionsMenu=document.createElement("div");walletActionsMenu.id="wallet-actions-menu";walletActionsMenu.hidden=true;walletActionsMenu.style.cssText="display:none;position:absolute;top:calc(100% + 8px);right:0;min-width:150px;padding:8px;background:#181824;border:1px solid #343449;border-radius:12px;box-shadow:0 8px 24px rgba(0,0,0,.45);flex-direction:column;gap:7px";
 if(addButton){addButton.style.cssText="width:100%;padding:9px 12px;border:0;border-radius:8px;background:#00c853;color:#fff;font-size:13px;font-weight:700;cursor:pointer";walletActionsMenu.appendChild(addButton);}if(logoutButton){logoutButton.textContent="Sign out";logoutButton.removeAttribute("title");logoutButton.style.cssText="width:100%;padding:9px 12px;border:1px solid #513131;border-radius:8px;background:#2a1b20;color:#ff7777;font-size:13px;font-weight:700;cursor:pointer";walletActionsMenu.appendChild(logoutButton);}
 loggedInView.style.cssText="display:none;align-items:center;gap:0;font-size:13px";loggedInView.append(toggle,walletActionsMenu);
 toggle.addEventListener("click",event=>{event.stopPropagation();const closed=walletActionsMenu.hidden||walletActionsMenu.style.display==="none";if(closed){walletActionsMenu.hidden=false;walletActionsMenu.style.display="flex";toggle.setAttribute("aria-expanded","true");}else closeWalletMenu();});
 walletActionsMenu.addEventListener("click",event=>event.stopPropagation());document.addEventListener("click",closeWalletMenu);document.addEventListener("keydown",event=>{if(event.key==="Escape")closeWalletMenu();});
}
