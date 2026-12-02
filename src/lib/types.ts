export type SessionStatus =
  | 'waiting_for_first_person' | 'waiting_for_second_person' | 'both_completed' | 'expired' | 'cancelled';
export type Role = 'creator' | 'guest';
export interface Participant { id: string; name: string; role: Role; completed: boolean }
export interface PhotoRow { participant_id: string; photo_url: string; position: number }
export interface SessionView {
  id: string; status: SessionStatus; created_at: string; expires_at: string;
  participants: Participant[]; photos: PhotoRow[];
}
export interface Identity { participantId: string; secret: string; role: Role; name: string }
