import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import { UserRole } from '../models/transaction.model';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService]
    });
    service = TestBed.inject(AuthService);
    
    // Clear localStorage before each test
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('setRole', () => {
    it('should set current role and save to localStorage', () => {
      const role: UserRole = 'admin';
      
      service.setRole(role);
      
      service.currentUserRole$.subscribe(currentRole => {
        expect(currentRole).toBe(role);
      });
      
      expect(localStorage.getItem('userRole')).toBe(role);
    });

    it('should emit role change to subscribers', () => {
      let emittedRole: UserRole | undefined;
      
      service.currentUserRole$.subscribe(role => {
        emittedRole = role;
      });
      
      service.setRole('admin');
      
      expect(emittedRole).toBe('admin');
    });
  });

  describe('getCurrentRole', () => {
    it('should return current role', () => {
      service.setRole('viewer');
      
      const currentRole = service.getCurrentRole();
      
      expect(currentRole).toBe('viewer');
    });

    it('should return default role if no role set', () => {
      const currentRole = service.getCurrentRole();
      
      expect(currentRole).toBe('viewer');
    });
  });

  describe('isAdmin', () => {
    it('should return true when role is admin', () => {
      service.setRole('admin');
      
      expect(service.isAdmin()).toBe(true);
    });

    it('should return false when role is viewer', () => {
      service.setRole('viewer');
      
      expect(service.isAdmin()).toBe(false);
    });

    it('should return false when role is not set', () => {
      expect(service.isAdmin()).toBe(false);
    });
  });

  describe('isViewer', () => {
    it('should return true when role is viewer', () => {
      service.setRole('viewer');
      
      expect(service.isViewer()).toBe(true);
    });

    it('should return false when role is admin', () => {
      service.setRole('admin');
      
      expect(service.isViewer()).toBe(false);
    });
  });

  describe('localStorage persistence', () => {
    it('should load role from localStorage on initialization', () => {
      localStorage.setItem('userRole', 'admin');
      
      // Create new service instance to test initialization
      const newService = new AuthService();
      
      newService.currentUserRole$.subscribe(role => {
        expect(role).toBe('admin');
      });
    });

    it('should handle corrupted localStorage data', () => {
      localStorage.setItem('userRole', 'invalid_role');
      
      const newService = new AuthService();
      
      newService.currentUserRole$.subscribe(role => {
        expect(role).toBe('viewer'); // Should default to viewer
      });
    });
  });
});
