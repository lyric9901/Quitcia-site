// @/lib/firebase.ts - Fully Local Stub (Firebase Completely Removed)
import { getUserProfile } from "./localStore";

export const app = {};
export const auth: any = {
  currentUser: {
    uid: "local-user-id",
    email: "localuser@urgerelief.local",
    metadata: {
      creationTime: new Date().toISOString(),
    },
  },
};
export const googleProvider = {};
export const db = {};
export const messaging = null;