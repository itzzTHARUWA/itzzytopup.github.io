import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { getFunctions, httpsCallable } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-functions.js";

const firebaseConfig={apiKey:"AIzaSyDPpm_qciSNebF4ZW1HSp-qUQkT8LP_3Ek",authDomain:"itzzytopupstore.firebaseapp.com",projectId:"itzzytopupstore",storageBucket:"itzzytopupstore.firebasestorage.app",messagingSenderId:"204363256065",appId:"1:204363256065:web:24d16f55ef178285d20b00"};
const app=initializeApp(firebaseConfig); const auth=getAuth(app); const functions=getFunctions(app,"us-central1");
const placeWalletOrder=httpsCallable(functions,"placeWalletOrder");

const gamePackages={
"Free Fire(SG)":[["25 Diamonds",95],["100 Diamonds",350],["310 Diamonds",1040],["520 Diamonds",1720],["1060 Diamonds",3380],["5600 Diamonds",16850],["Weekly Membership",590],["Monthly Membership",2920]],
"Blood Strike(Gold)":[["100+5 Gold",275],["300+20 Gold",335],["500+40 Gold",1390],["1000+100 Gold",2780],["2000+260 Gold",5580],["5000+800 Gold",13900]],
"Car Parking Multiplayer":[["5K Coins",300],["100K Coins",640],["500K Coins",950],["W16 Engine / Police Lights",400]],
"COD Mobile (Garena)":[["115 CP",435],["253 CP",1750],["529 CP",1730],["794 CP",2590],["1053 CP",3450],["1323 CP",4315],["2760 CP",8625],["6440 CP",17245],["9200 CP",25860]],
"PUBG Mobile(UC)":[["60 UC",345],["325 (300+25) UC",1765],["660 (600+60) UC",3500],["1800 (1500+300) UC",8550],["3850 (3000+850) UC",16500],["8100 (6000+2100) UC",35200]],
"Apple USA":[["$2 US Gift Card",750],["$5 US Gift Card",1850],["$10 US Gift Card",3600]]
};
const params=new URLSearchParams(location.search); const game=params.get("game")||"Free Fire(SG)";
const productName=document.getElementById("productName"); const grid=document.getElementById("packageGrid"); const playerId=document.getElementById("playerId"); const orderButton=document.getElementById("orderButton"); const orderStatus=document.getElementById("orderStatus");
productName.textContent=game; let selectedPackage=null;

(gamePackages[game]||[]).forEach(([name,price])=>{const card=document.createElement("button");card.type="button";card.className="package-card";card.innerHTML=`<strong>${name}</strong><span>Rs. ${price.toLocaleString()}</span>`;card.addEventListener("click",()=>{document.querySelectorAll(".package-card").forEach(x=>x.classList.remove("selected"));card.classList.add("selected");selectedPackage={name,price};orderButton.disabled=false;});grid.appendChild(card);});

orderButton.addEventListener("click",async()=>{
 const id=playerId.value.trim(); if(!auth.currentUser){try{await signInWithPopup(auth,new GoogleAuthProvider());}catch(e){orderStatus.textContent="Login failed: "+e.message;return;}}
 if(!id){orderStatus.textContent="Please enter your Player ID";playerId.focus();return;} if(!selectedPackage){orderStatus.textContent="Please select a package";return;}
 orderButton.disabled=true;orderButton.textContent="Processing...";orderStatus.textContent="";
 try{await placeWalletOrder({game,packageName:selectedPackage.name,playerId:id});orderStatus.style.color="#00e676";orderStatus.textContent="✅ Order placed successfully! Your wallet was charged Rs. "+selectedPackage.price;playerId.value="";selectedPackage=null;document.querySelectorAll(".package-card").forEach(x=>x.classList.remove("selected"));}
 catch(e){orderStatus.style.color="#ff5252";orderStatus.textContent=e.message||"Could not place order.";}finally{orderButton.textContent="Buy with Wallet →";}
});
