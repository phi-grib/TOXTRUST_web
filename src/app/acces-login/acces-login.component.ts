
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-acces-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './acces-login.component.html',
  styleUrls: ['./acces-login.component.scss']
})
export class AccesLoginComponent {

  private readonly ACCESS_PASSWORD = 'Pitagoras73';

  password = '';
  showPassword = false;
  error = false;

  @Output() accessGranted = new EventEmitter<void>();

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  validatePassword(): void {
    if (this.password === this.ACCESS_PASSWORD) {
      sessionStorage.setItem('toxtrust_access', 'true');
      this.error = false;
      this.accessGranted.emit();
    } else {
      this.error = true;
    }
  }
}
