export interface User {
  username: string;
  fullName: string;
  role: 'ADMIN' | 'RECEPTIONIST' | 'DOCTOR';
  token?: string;
}

export interface Patient {
  id?: number;
  name: string;
  gender: string;
  age: number;
  phone: string;
  createdAt?: string;
}

export interface Appointment {
  id?: number;
  patientId: number;
  patientName?: string;
  patientPhone?: string;
  patientAge?: number;
  patientGender?: string;
  doctorId: number;
  doctorName?: string;
  dateTime: string;
  status?: 'BOOKED' | 'COMPLETED' | 'CANCELLED';
  hasConsultation?: boolean;
}

export interface Doctor {
  id: number;
  username: string;
  fullName: string;
}

export interface Consultation {
  id?: number;
  appointmentId: number;
  bloodPressure?: string;
  temperature?: number;
  notes?: string;
  completedAt?: string;
  isCompleted?: boolean;
  appointmentDateTime?: string;
  doctorName?: string;
}

export interface TodaySummary {
  total: number;
  completed: number;
  pending: number;
  cancelled: number;
}

export interface DoctorAppointmentCount {
  doctorId: number;
  doctorName: string;
  count: number;
}

export interface GenderDistribution {
  gender: string;
  count: number;
}

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
}
