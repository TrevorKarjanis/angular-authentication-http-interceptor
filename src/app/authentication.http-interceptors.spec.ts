import { HttpClient, HttpContext, HTTP_INTERCEPTORS } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { fakeAsync, TestBed } from '@angular/core/testing';

import { AUTH_REDIRECT, AuthenticationHttpInterceptor, HTTP_ERROR_OPTIONS, IHttpErrorOptions, LOCATION } from './authentication.http-interceptor';

describe('AuthenticationHttpInterceptor', () => {
  let controller: HttpTestingController;
  let http: HttpClient;
  let location: jasmine.SpyObj<{ href: string, pathname: string }>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{
        provide: HTTP_ERROR_OPTIONS,
        useValue: { authRedirect: null } as IHttpErrorOptions
      }, {
        provide: HTTP_INTERCEPTORS,
        multi: true,
        useClass: AuthenticationHttpInterceptor
      }, {
        provide: LOCATION,
        useValue: jasmine.createSpyObj('Location', [], ['href', 'pathname'])
      }]
    });

    controller = TestBed.inject(HttpTestingController);
    http = TestBed.inject(HttpClient);
    location = TestBed.inject(LOCATION);
    location.href.set.and.callThrough();
    location.href.get.and.callThrough();
    location.pathname.get.and.returnValue('/');
  });

  it('should redirect by default', fakeAsync(() => {
    http.get('/').subscribe();
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectOne('/ping').error(new ProgressEvent('Unauthorized'), { status: 401 });

    expect(location.href).toBe('/signin&redirect-url=/');
  }));

  it('should URL encode the redirect URL', fakeAsync(() => {
    location.pathname.get.and.returnValue('#');
    http.get('/').subscribe();
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectOne('/ping').error(new ProgressEvent('Unauthorized'), { status: 401 });

    expect(location.href).toBe('/signin&redirect-url=%23');
  }));

  it('redirect path can be globally configure', fakeAsync(() => {
    TestBed.inject(HTTP_ERROR_OPTIONS).authRedirect = '/test&redirect-url=%0';
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectOne('/ping').error(new ProgressEvent('Unauthorized'), { status: 401 });
    expect(location.href).toBe('/test&redirect-url=/');
  }));

  it('redirect path can be globally disabled', fakeAsync(() => {
    TestBed.inject(HTTP_ERROR_OPTIONS).authRedirect = false;

    http.get('/').subscribe();
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectNone('/ping');

    expect(location.href).set.not.toHaveBeenCalled();
  }));

  it('redirect path can be configured with the request', fakeAsync(() => {
    http.get('/', { context: new HttpContext().set(AUTH_REDIRECT, '/test&redirect-url=%0') }).subscribe();
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectOne('/ping').error(new ProgressEvent('Unauthorized'), { status: 401 });
    
    expect(location.href).toBe('/test&redirect-url=/');
  }));

  it('redirect path can be disabled with the request', fakeAsync(() => {
    http.get('/', { context: new HttpContext().set(AUTH_REDIRECT, false) }).subscribe();
    controller.expectOne('/').error(new ProgressEvent('Unauthorized'), { status: 401 });
    controller.expectNone('/ping');

    expect(location.href).set.not.toHaveBeenCalled();
  }));
});
