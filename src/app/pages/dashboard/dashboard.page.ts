import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonicModule, NavController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { ShopService } from 'src/app/services/shop.service';
import { of, switchMap } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class DashboardPage implements OnInit {

  shop = { name: '', location: '' };
  myShop: any;

  constructor(
    private shopService: ShopService,
    private auth: AuthService,
    private navCtrl: NavController
  ) {}

  ngOnInit() {
    this.auth.getCurrentUser().pipe(
      switchMap(user => {
        if (user) {
          return this.shopService.getShopByOwner(user.uid);
        }
        // If no user, return an observable of null
        return of(null);
      })
    ).subscribe(data => {
      if (data) {
        this.myShop = data.length ? data[0] : null;
      } else {
        this.myShop = null;
      }
    });
  }

  saveShop() {
    this.shopService.addShop(this.shop);
  }

  async logout() {
    await this.auth.logout();
    this.navCtrl.navigateRoot('/login');
  }

}
