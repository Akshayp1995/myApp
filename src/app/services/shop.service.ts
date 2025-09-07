import { Injectable } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  query,
  setDoc,
  where,
} from '@angular/fire/firestore';
import { AuthService } from './auth.service';
import { firstValueFrom } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ShopService {
  constructor(private firestore: Firestore, private auth: AuthService) {}

  async addShop(shopData: any): Promise<void> {
    const u = await firstValueFrom(this.auth.getCurrentUser());
    if (u) {
      const shopDocRef = doc(this.firestore, `shops/${u.uid}`);
      return setDoc(shopDocRef, {
        ...shopData,
        ownerId: u.uid,
      });
    } else {
      throw new Error('User not logged in');
    }
  }

  getShopByOwner(ownerId: string) {
    const shopsCollection = collection(this.firestore, 'shops');
    const q = query(shopsCollection, where('ownerId', '==', ownerId));
    return collectionData(q);
  }
}
