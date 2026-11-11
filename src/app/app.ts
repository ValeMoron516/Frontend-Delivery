import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UiIconComponent } from './shared/ui-icon.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet, UiIconComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  readonly appName = 'DeliveryApp';
}
