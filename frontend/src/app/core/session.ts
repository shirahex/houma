import { Injectable, signal } from '@angular/core';
import { Account } from './models';

/** Who is signed in. The session itself is a cookie that JavaScript cannot read. */
@Injectable({ providedIn: 'root' })
export class Session {
  private readonly account = signal<Account | null>(null);

  readonly user = this.account.asReadonly();

  start(account: Account): void {
    this.account.set(account);
  }

  end(): void {
    this.account.set(null);
  }
}
