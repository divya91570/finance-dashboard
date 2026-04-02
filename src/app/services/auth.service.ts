import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { UserRole } from '../models/transaction.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserRoleSubject = new BehaviorSubject<UserRole>('viewer');
  public currentUserRole$: Observable<UserRole> = this.currentUserRoleSubject.asObservable();

  constructor() {
    // Check localStorage for saved role
    const savedRole = localStorage.getItem('userRole') as UserRole;
    if (savedRole && ['viewer', 'admin'].includes(savedRole)) {
      this.currentUserRoleSubject.next(savedRole);
    }
  }

  getCurrentRole(): UserRole {
    return this.currentUserRoleSubject.value;
  }

  setRole(role: UserRole): void {
    this.currentUserRoleSubject.next(role);
    localStorage.setItem('userRole', role);
  }

  isAdmin(): boolean {
    return this.getCurrentRole() === 'admin';
  }

  isViewer(): boolean {
    return this.getCurrentRole() === 'viewer';
  }
}
