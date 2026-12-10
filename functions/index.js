const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { setGlobalOptions } = require("firebase-functions/v2");
const admin = require("firebase-admin");

admin.initializeApp();
setGlobalOptions({ region: "us-central1", maxInstances: 10 });
const db = admin.firestore();
const ADMIN_EMAIL = "tharukaashinsa07@gmail.com";

// Server-owned catalog: never accept a price supplied by the browser.
const CATALOG = {
  "Free Fire(SG)": { "25 Diamonds": 95, "100 Diamonds": 350, "310 Diamonds": 1040, "520 Diamonds": 1720, "1060 Diamonds": 3380, "5600 Diamonds": 16850, "Weekly Membership": 590, "Monthly Membership": 2920 },
  "Blood Strike(Gold)": { "100+5 Gold": 275, "300+20 Gold": 335, "500+40 Gold": 1390, "1000+100 Gold": 2780, "2000+260 Gold": 5580, "5000+800 Gold": 13900 },
  "Car Parking Multiplayer": { "5K Coins": 300, "100K Coins": 640, "500K Coins": 950, "W16 Engine / Police Lights": 400 },
  "COD Mobile (Garena)": { "115 CP": 435, "253 CP": 1750, "529 CP": 1730, "794 CP": 2590, "1053 CP": 3450, "1323 CP": 4315, "2760 CP": 8625, "6440 CP": 17245, "9200 CP": 25860 },
  "PUBG Mobile(UC)": { "60 UC": 345, "325 (300+25) UC": 1765, "660 (600+60) UC": 3500, "1800 (1500+300) UC": 8550, "3850 (3000+850) UC": 16500, "8100 (6000+2100) UC": 35200 },
  "Apple USA": { "$2 US Gift Card": 750, "$5 US Gift Card": 1850, "$10 US Gift Card": 3600 }
};

function requireUser(request) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Please sign in first.");
  return request.auth;
}
function requireAdmin(request) {
  const auth = requireUser(request);
  if ((auth.token.email || "").toLowerCase() !== ADMIN_EMAIL) {
    throw new HttpsError("permission-denied", "Admin access required.");
  }
  return auth;
}
function validMoney(value) {
  return Number.isSafeInteger(value) && value > 0;
}

exports.ensureUserProfile = onCall(async (request) => {
  const auth = requireUser(request);
  const userRef = db.doc(`users/${auth.uid}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(userRef);
    if (!snap.exists) {
      tx.create(userRef, {
        balance: 0,
        email: auth.token.email || "",
        name: auth.token.name || "",
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
  });
  return { ok: true };
});

exports.placeWalletOrder = onCall(async (request) => {
  const auth = requireUser(request);
  const { game, packageName, playerId } = request.data || {};
  if (typeof game !== "string" || typeof packageName !== "string" || typeof playerId !== "string" || !playerId.trim() || playerId.trim().length > 100) {
    throw new HttpsError("invalid-argument", "Game, package, and a valid Player ID are required.");
  }
  const price = CATALOG[game]?.[packageName];
  if (!validMoney(price)) throw new HttpsError("invalid-argument", "Unknown game/package.");

  const userRef = db.doc(`users/${auth.uid}`);
  const orderRef = db.collection("orders").doc();
  await db.runTransaction(async (tx) => {
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError("failed-precondition", "Wallet profile is missing. Sign in again.");
    const balance = Number(userSnap.get("balance"));
    if (!Number.isFinite(balance) || balance < price) {
      throw new HttpsError("failed-precondition", "Insufficient wallet balance! Please add funds.");
    }
    tx.update(userRef, { balance: balance - price, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    tx.create(orderRef, {
      uid: auth.uid,
      userEmail: auth.token.email || "",
      userName: auth.token.name || "",
      game,
      packageName,
      price,
      playerId: playerId.trim(),
      status: "pending",
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
  });
  return { ok: true, orderId: orderRef.id, price };
});

exports.submitDepositRequest = onCall(async (request) => {
  const auth = requireUser(request);
  const amount = Number(request.data?.amount);
  const refId = typeof request.data?.refId === "string" ? request.data.refId.trim() : "";
  const method = request.data?.method === "Binance Pay" ? "Binance Pay" : "Bank / iPay";
  if (!Number.isSafeInteger(amount) || amount < 50 || amount > 10000000 || !refId || refId.length > 150) {
    throw new HttpsError("invalid-argument", "Enter a valid amount (minimum Rs. 50) and reference ID.");
  }
  const docRef = await db.collection("deposit_requests").add({
    uid: auth.uid, userName: auth.token.name || "", userEmail: auth.token.email || "",
    method, amount, refId, status: "pending", createdAt: admin.firestore.FieldValue.serverTimestamp()
  });
  return { ok: true, requestId: docRef.id };
});

exports.completeOrder = onCall(async (request) => {
  const auth = requireAdmin(request);
  const orderId = request.data?.orderId;
  if (typeof orderId !== "string" || !orderId) throw new HttpsError("invalid-argument", "Order ID required.");
  const ref = db.doc(`orders/${orderId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Order not found.");
    if (snap.get("status") !== "pending") throw new HttpsError("failed-precondition", "Order is no longer pending.");
    tx.update(ref, { status: "completed", completedAt: admin.firestore.FieldValue.serverTimestamp(), completedBy: auth.token.email });
  });
  return { ok: true };
});

exports.cancelAndRefundOrder = onCall(async (request) => {
  const auth = requireAdmin(request);
  const orderId = request.data?.orderId;
  if (typeof orderId !== "string" || !orderId) throw new HttpsError("invalid-argument", "Order ID required.");
  const orderRef = db.doc(`orders/${orderId}`);
  await db.runTransaction(async (tx) => {
    const orderSnap = await tx.get(orderRef);
    if (!orderSnap.exists) throw new HttpsError("not-found", "Order not found.");
    const order = orderSnap.data();
    if (order.status !== "pending") throw new HttpsError("failed-precondition", "Only pending orders can be refunded.");
    if (typeof order.uid !== "string" || !validMoney(order.price)) throw new HttpsError("failed-precondition", "Invalid order data.");
    const userRef = db.doc(`users/${order.uid}`);
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError("failed-precondition", "Customer wallet is missing.");
    const balance = Number(userSnap.get("balance"));
    if (!Number.isFinite(balance) || balance < 0) throw new HttpsError("failed-precondition", "Invalid wallet balance.");
    tx.update(userRef, { balance: balance + order.price, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    tx.update(orderRef, { status: "cancelled", refundedAt: admin.firestore.FieldValue.serverTimestamp(), refundedBy: auth.token.email });
  });
  return { ok: true };
});

exports.approveDeposit = onCall(async (request) => {
  const auth = requireAdmin(request);
  const requestId = request.data?.requestId;
  if (typeof requestId !== "string" || !requestId) throw new HttpsError("invalid-argument", "Request ID required.");
  const requestRef = db.doc(`deposit_requests/${requestId}`);
  await db.runTransaction(async (tx) => {
    const reqSnap = await tx.get(requestRef);
    if (!reqSnap.exists) throw new HttpsError("not-found", "Deposit request not found.");
    const req = reqSnap.data();
    if (req.status !== "pending" || !validMoney(req.amount) || typeof req.uid !== "string") throw new HttpsError("failed-precondition", "Invalid or processed deposit request.");
    const userRef = db.doc(`users/${req.uid}`);
    const userSnap = await tx.get(userRef);
    if (!userSnap.exists) throw new HttpsError("failed-precondition", "Customer wallet is missing.");
    const balance = Number(userSnap.get("balance"));
    if (!Number.isFinite(balance) || balance < 0) throw new HttpsError("failed-precondition", "Invalid wallet balance.");
    tx.update(userRef, { balance: balance + req.amount, updatedAt: admin.firestore.FieldValue.serverTimestamp() });
    tx.update(requestRef, { status: "approved", approvedAt: admin.firestore.FieldValue.serverTimestamp(), approvedBy: auth.token.email });
  });
  return { ok: true };
});

exports.rejectDeposit = onCall(async (request) => {
  const auth = requireAdmin(request);
  const requestId = request.data?.requestId;
  if (typeof requestId !== "string" || !requestId) throw new HttpsError("invalid-argument", "Request ID required.");
  const ref = db.doc(`deposit_requests/${requestId}`);
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpsError("not-found", "Deposit request not found.");
    if (snap.get("status") !== "pending") throw new HttpsError("failed-precondition", "Request is no longer pending.");
    tx.update(ref, { status: "rejected", rejectedAt: admin.firestore.FieldValue.serverTimestamp(), rejectedBy: auth.token.email });
  });
  return { ok: true };
});
