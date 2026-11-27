import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth.guard';
import { LoginComponent } from './features/login/login.component';
import { PatientsComponent } from './features/patients/patients.component';
import { AppointmentsComponent } from './features/appointments/appointments.component';
import { ConsultationComponent } from './features/consultation/consultation.component';
import { ReportsComponent } from './features/reports/reports.component';
import { QueueBoardComponent } from './features/queue/queue.component';
import { NotFoundComponent } from './features/not-found/not-found.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  {
    path: 'patients',
    component: PatientsComponent,
    canActivate: [authGuard, roleGuard(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])]
  },
  {
    path: 'appointments',
    component: AppointmentsComponent,
    canActivate: [authGuard, roleGuard(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])]
  },
  {
    path: 'queue',
    component: QueueBoardComponent,
    canActivate: [authGuard, roleGuard(['RECEPTIONIST', 'ADMIN', 'DOCTOR'])]
  },
  {
    path: 'consultation/:appointmentId',
    component: ConsultationComponent,
    canActivate: [authGuard, roleGuard(['DOCTOR', 'ADMIN'])]
  },
  {
    path: 'reports',
    component: ReportsComponent,
    canActivate: [authGuard, roleGuard(['ADMIN'])]
  },
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: '404', component: NotFoundComponent },
  { path: '**', component: NotFoundComponent }
];
