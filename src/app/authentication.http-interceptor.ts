import { HttpClient, HttpContextToken, HttpErrorResponse, HttpHandler, HttpInterceptor, HttpRequest } from '@angular/common/http';
import { Inject, Injectable, InjectionToken, Optional } from '@angular/core';
import { throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

import { Utility } from './utility';

export const ENCODE_URI_COMPONENT = new InjectionToken<typeof encodeURIComponent>('Encode URI Component', {
  factory: () => encodeURIComponent
});

export const LOCATION = new InjectionToken<Location>("Location", {
  factory: () => window.location
});

/**
 * Configure error options at the module or component specific level.
 * @property [authRedirect=/login] Redirect to sign in if a request fails with status code 401.
 */
export interface IHttpErrorOptions {
  authRedirect?: string | false;
}

export const HTTP_ERROR_OPTIONS = new InjectionToken<IHttpErrorOptions>('HTTP Error Options');

/**
 * A percent formatted path to sign in if the request fails with status code 401. Use "%0" for format with the return path.
 * The return path will be URL encoded.
 */
export const AUTH_REDIRECT = new HttpContextToken<string | false>(() => '/signin&redirect-url=%0');

/**
 * Add a timeout to HTTP requests.
 */
@Injectable()
export class AuthenticationHttpInterceptor implements HttpInterceptor {
  constructor(
    @Inject(ENCODE_URI_COMPONENT) private encode: typeof encodeURIComponent,
    private http: HttpClient,
    @Inject(HTTP_ERROR_OPTIONS) private location: Location,
    @Optional() @Inject(HTTP_ERROR_OPTIONS) private options: IHttpErrorOptions
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler) {
    let context = request.context;
    if (context.has(AUTH_REDIRECT)) context.get(AUTH_REDIRECT);
    else if (this.options?.authRedirect != null) context.set(AUTH_REDIRECT, this.options.authRedirect);

    return next.handle(request).pipe(catchError(error => {
      const redirect = context.get(AUTH_REDIRECT);
      if ((typeof redirect === 'string') && (error instanceof HttpErrorResponse) && (error.status === 401)) {
        return this.http.get('/niauth').pipe(map(() => { throw error; }), catchError(ping => {
          if (ping.status === 401) this.location.href = Utility.format(redirect, this.encode(this.location.pathname));
          return throwError(() => error);
        }))
      }

      return throwError(() => error);
    }));
  }
}