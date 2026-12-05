import { SetMetadata } from '@nestjs/common';

export type AppRole = 'SUPER_ADMIN' | 'INSTITUTE_ADMIN' | 'RECEPTIONIST' | 'ACCOUNTANT' | 'TEACHER' | 'STUDENT';
export const ROLES_KEY = 'roles';
export const Roles = (...roles: AppRole[]) => SetMetadata(ROLES_KEY, roles);
