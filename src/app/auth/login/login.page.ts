import { Component, OnInit } from '@angular/core';
import { AlertController, NavController, IonicModule } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { firstValueFrom } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class LoginPage implements OnInit {

  email = '';
  password = '';

  constructor(
    private auth: AuthService,
    private navCtrl: NavController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
  }

  async login() {
    try {
      const res = await this.auth.login(this.email, this.password);
      const uid = res.user?.uid;
      if (!uid) {
        throw new Error('User not found');
      }
      const user: any = await firstValueFrom(this.auth.getUserRole(uid));
      if (user?.role === 'shopkeeper') {
        this.navCtrl.navigateForward('/dashboard');
      } else {
        this.navCtrl.navigateForward('/home');
      }
    } catch (err: any) {
      const alert = await this.alertCtrl.create({
        header: 'Login Failed',
        message: err.message,
        buttons: ['OK'],
      });
      await alert.present();
    }
  }
}
