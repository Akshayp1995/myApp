import { Injectable } from '@angular/core';
import {
  Auth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  UserCredential,
} from '@angular/fire/auth';
import {
  Firestore,
  doc,
  setDoc,
  docData,
  DocumentData,
} from '@angular/fire/firestore';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private auth: Auth, private firestore: Firestore) {}

  async register(email: string, password: string, role: string): Promise<void> {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    if (cred.user) {
      const userDocRef = doc(this.firestore, `users/${cred.user.uid}`);
      return setDoc(userDocRef, { email, role });
    }
  }

  login(email: string, password: string): Promise<UserCredential> {
    return signInWithEmailAndPassword(this.auth, email, password);
  }

  getUserRole(uid: string): Observable<DocumentData | undefined> {
    const userDocRef = doc(this.firestore, `users/${uid}`);
    return docData(userDocRef);
  }

  getCurrentUser() {
    return authState(this.auth);
  }

  logout() {
    return signOut(this.auth);
  }
}
