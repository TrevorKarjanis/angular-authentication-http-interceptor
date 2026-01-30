import { HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BrowserModule } from '@angular/platform-browser';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { RouterModule } from '@angular/router';

import { AppComponent } from './app.component';
import { AuthenticationHttpInterceptor } from './authentication.http-interceptor';

@NgModule({
  imports:      [
    BrowserModule,
    FormsModule,
    MatSnackBarModule,
    RouterModule
  ],
  declarations: [
    AppComponent
  ],
  providers: [{
    provide: HTTP_INTERCEPTORS,
    multi: true,
    useClass: AuthenticationHttpInterceptor
  }],
  bootstrap: [AppComponent]
})
export class AppModule { }
