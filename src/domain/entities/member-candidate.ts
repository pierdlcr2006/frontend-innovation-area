// Candidato elegible para integrar una postulación (estudiante activo).
// Datos personales provienen de User Management; aquí solo lo necesario para
// listarlos y seleccionarlos al postular o editar.
export type MemberCandidate = {
  id: string;
  fullName: string;
  institutionalEmail?: string | null;
  dni?: string | null;
  phone?: string | null;
  userType?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  photoUrl?: string | null;
};
