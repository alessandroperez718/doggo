export type Perfil = {
  id: string;
  nombre: string;
  colonia: string;
  foto_url: string | null;
  bio: string | null;
  creado_en: string;
};
export type PerfilRating = Perfil & {
  promedio: number;
  total_resenas: number;
  promedio_paseador: number;
  resenas_paseador: number;
  promedio_dueno: number;
  resenas_dueno: number;
  paseos_completados: number;
  paseos_como_dueno: number;
};
export type Mascota = {
  id: string;
  dueno_id: string;
  nombre: string;
  especie: "perro" | "gato" | "otro";
  raza: string | null;
  tamano: "chico" | "mediano" | "grande" | null;
  edad_anios: number | null;
  foto_url: string | null;
  notas: string | null;
};
export type Estado = "abierta" | "asignada" | "completada" | "cancelada";
export type Solicitud = {
  id: string;
  dueno_id: string;
  mascota_id: string;
  tipo: "paseo" | "cuidado";
  titulo: string;
  descripcion: string | null;
  fecha_hora: string;
  duracion_min: number;
  colonia: string;
  pago_mxn: number;
  estado: Estado;
  paseador_id: string | null;
  creado_en: string;
};
export type Resena = {
  id: string;
  solicitud_id: string;
  autor_id: string;
  destinatario_id: string;
  estrellas: number;
  comentario: string | null;
  creado_en: string;
};
export type Postulacion = {
  id: string;
  solicitud_id: string;
  paseador_id: string;
  mensaje: string | null;
  estado: "pendiente" | "aceptada" | "rechazada";
  creado_en: string;
};
