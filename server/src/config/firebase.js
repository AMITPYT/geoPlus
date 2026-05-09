const admin = require('firebase-admin');

try {
  const serviceAccount = {
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  };

  if (serviceAccount.projectId && serviceAccount.clientEmail && serviceAccount.privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
    });
    console.log('✅ Firebase Admin Initialized');
  } else {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
    });
    console.log('✅ Firebase Admin Initialized (Application Default)');
  }
} catch (error) {
  if (!/already exists/.test(error.message)) {
    console.error(`❌ Firebase Initialization Error: ${error.message}`);
  }
}

const db = admin.firestore();
const initializeFirebase = () => {};

module.exports = { initializeFirebase, db, admin };
