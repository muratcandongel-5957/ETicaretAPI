import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AuthPageComponent } from './auth-page.component';

describe('Login form HTTP feedback', () => {
  it('renders the API error and releases the submit button after a failed login', async () => {
    TestBed.configureTestingModule({
      imports: [AuthPageComponent],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(AuthPageComponent);
    const requests = TestBed.inject(HttpTestingController);
    fixture.autoDetectChanges();
    requests.expectOne('/api/auth/providers').flush([]);
    fixture.componentInstance.email = 'user@example.com';
    fixture.componentInstance.password = 'WrongPassword123!';
    fixture.componentInstance.submit();
    requests.expectOne('/api/auth/login').flush({ errors: ['E-posta veya parola hatalı.'] },
      { status: 401, statusText: 'Unauthorized' });
    await fixture.whenStable();
    expect(fixture.componentInstance.busy).toBe(false);
    expect(fixture.nativeElement.querySelector('[role="alert"]').textContent).toContain('E-posta veya parola hatalı.');
    requests.verify();
  });
});
