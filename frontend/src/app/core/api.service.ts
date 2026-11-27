import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Appointment,
  Consultation,
  Doctor,
  DoctorAppointmentCount,
  GenderDistribution,
  Page,
  Patient,
  TodaySummary
} from './models';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly baseUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // Doctors
  getDoctors(): Observable<Doctor[]> {
    return this.http.get<Doctor[]>(`${this.baseUrl}/doctors`);
  }

  // Patients
  registerPatient(patient: Patient): Observable<Patient> {
    return this.http.post<Patient>(`${this.baseUrl}/patients`, patient);
  }

  searchPatients(search: string = '', page: number = 0, size: number = 10): Observable<Page<Patient>> {
    let params = new HttpParams()
      .set('search', search)
      .set('page', page.toString())
      .set('size', size.toString());
    return this.http.get<Page<Patient>>(`${this.baseUrl}/patients`, { params });
  }

  getPatientById(id: number): Observable<Patient> {
    return this.http.get<Patient>(`${this.baseUrl}/patients/${id}`);
  }

  // Appointments
  bookAppointment(data: { patientId: number; doctorId: number; dateTime: string }): Observable<Appointment> {
    return this.http.post<Appointment>(`${this.baseUrl}/appointments`, data);
  }

  getTodayAppointments(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.baseUrl}/appointments/today`);
  }

  getAppointmentById(id: number): Observable<Appointment> {
    return this.http.get<Appointment>(`${this.baseUrl}/appointments/${id}`);
  }

  cancelAppointment(id: number): Observable<Appointment> {
    return this.http.patch<Appointment>(`${this.baseUrl}/appointments/${id}/cancel`, {});
  }

  // Consultations
  getConsultation(appointmentId: number): Observable<Consultation> {
    return this.http.get<Consultation>(`${this.baseUrl}/appointments/${appointmentId}/consultation`);
  }

  saveConsultationDraft(appointmentId: number, data: Partial<Consultation>): Observable<Consultation> {
    return this.http.put<Consultation>(`${this.baseUrl}/appointments/${appointmentId}/consultation`, data);
  }

  completeConsultation(appointmentId: number, data: Partial<Consultation>): Observable<Consultation> {
    return this.http.post<Consultation>(`${this.baseUrl}/appointments/${appointmentId}/consultation/complete`, data);
  }

  getPatientConsultations(patientId: number): Observable<Consultation[]> {
    return this.http.get<Consultation[]>(`${this.baseUrl}/patients/${patientId}/consultations`);
  }

  // Reports
  getTodaySummary(): Observable<TodaySummary> {
    return this.http.get<TodaySummary>(`${this.baseUrl}/reports/today-summary`);
  }

  getDoctorWiseReports(): Observable<DoctorAppointmentCount[]> {
    return this.http.get<DoctorAppointmentCount[]>(`${this.baseUrl}/reports/doctor-wise`);
  }

  getGenderDistribution(): Observable<GenderDistribution[]> {
    return this.http.get<GenderDistribution[]>(`${this.baseUrl}/reports/gender-distribution`);
  }
}
