export type Status = 'scheduled' | 'completed' | 'cancelled'
export interface Patient { id: number; full_name: string; phone: string | null; date_of_birth: string | null; gender: string | null; blood_type: string | null; created_at: string }
export interface Doctor { id: number; full_name: string; specialty: string | null; phone: string | null; user_id: string | null; created_at: string }
export interface Appointment { id: number; patient_id: number; doctor_id: number; appointment_date: string; status: Status; notes: string | null; patients?: { full_name: string } | null; doctors?: { full_name: string } | null }
export interface MedicalRecord { id: number; appointment_id: number | null; patient_id: number; doctor_id: number; diagnosis: string | null; prescription: string | null; created_at: string; patients?: { full_name: string } | null; doctors?: { full_name: string; specialty: string | null } | null }
