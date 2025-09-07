import { Component, OnInit } from '@angular/core';
import { AlertController, NavController, IonicModule } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
})
export class RegisterPage implements OnInit {

  email = '';
  password = '';
  role = '';


  constructor(
    private auth: AuthService,
    private navCtrl: NavController,
    private alertCtrl: AlertController
  ) {}

  ngOnInit() {
  }

  async register() {
    try {
      await this.auth.register(this.email, this.password, this.role);
      const alert = await this.alertCtrl.create({
        header: 'Success',
        message: 'Registration Successful',
        buttons: ['OK'],
      });
      await alert.present();
      this.navCtrl.navigateForward('/login');
    } catch (err: any) {
      const alert = await this.alertCtrl.create({
        header: 'Registration Failed',
        message: err.message,
        buttons: ['OK'],
      });
      await alert.present();
    }
  }
}
