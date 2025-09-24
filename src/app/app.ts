import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ImgToBase64Component } from "./img-to-base64-component/img-to-base64-component";

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ImgToBase64Component],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('image2base64');
}
