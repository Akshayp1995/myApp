import { TestBed } from '@angular/core/testing';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { of } from 'rxjs';
import { AuthService } from './auth.service';

import { ShopService } from './shop.service';

describe('ShopService', () => {
  let service: ShopService;
  let firestoreMock: any;
  let authServiceMock: any;
  let setSpy: jasmine.Spy;
  let docSpy: jasmine.Spy;
  let collectionSpy: jasmine.Spy;
  let valueChangesSpy: jasmine.Spy;
  let whereSpy: jasmine.Spy;

  beforeEach(() => {
    // Spies for the Firestore chain
    setSpy = jasmine.createSpy('set').and.resolveTo(undefined);
    docSpy = jasmine.createSpy('doc').and.returnValue({ set: setSpy });
    valueChangesSpy = jasmine.createSpy('valueChanges').and.returnValue(of([]));
    whereSpy = jasmine.createSpy('where').and.returnValue({
      valueChanges: valueChangesSpy,
    });

    // Mock for AngularFirestore
    firestoreMock = {
      collection: jasmine.createSpy('collection').and.callFake((_path, queryFn) => {
        if (queryFn) {
          // This is for getShopByOwner
          const refMock = { where: whereSpy };
          queryFn(refMock);
          return { valueChanges: valueChangesSpy };
        }
        // This is for addShop
        return { doc: docSpy };
      }),
    };
    collectionSpy = firestoreMock.collection;

    // Mock for AuthService
    authServiceMock = {
      getCurrentUser: jasmine.createSpy('getCurrentUser'),
    };

    TestBed.configureTestingModule({
      providers: [
        ShopService,
        { provide: AngularFirestore, useValue: firestoreMock },
        { provide: AuthService, useValue: authServiceMock },
      ],
    });
    service = TestBed.inject(ShopService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('addShop', () => {
    const shopData = { name: 'Test Shop' };
    const user = { uid: 'test-uid' };

    it('should add a shop for a logged-in user', async () => {
      authServiceMock.getCurrentUser.and.returnValue(of(user as any));

      await service.addShop(shopData);

      expect(authServiceMock.getCurrentUser).toHaveBeenCalled();
      expect(collectionSpy).toHaveBeenCalledWith('shops');
      expect(docSpy).toHaveBeenCalledWith(user.uid);
      expect(setSpy).toHaveBeenCalledWith({
        ...shopData,
        ownerId: user.uid,
      });
    });

    it('should throw an error if user is not logged in', async () => {
      authServiceMock.getCurrentUser.and.returnValue(of(null));

      await expectAsync(service.addShop(shopData)).toBeRejectedWithError(
        'User not logged in'
      );
    });
  });

  describe('getShopByOwner', () => {
    it('should query shops by ownerId', () => {
      const ownerId = 'owner-123';
      const mockShops = [{ name: 'My Shop', ownerId }];
      valueChangesSpy.and.returnValue(of(mockShops));

      service.getShopByOwner(ownerId).subscribe(shops => {
        expect(shops).toEqual(mockShops);
      });

      expect(collectionSpy).toHaveBeenCalledWith('shops', jasmine.any(Function));
      expect(whereSpy).toHaveBeenCalledWith('ownerId', '==', ownerId);
      expect(valueChangesSpy).toHaveBeenCalled();
    });
  });
});
