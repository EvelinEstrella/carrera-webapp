import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { ValidatorService } from './tools/validator-service';
import { ErrorsService } from './tools/errors-service';
import { catchError, Observable, throwError } from 'rxjs';
import { environment } from '../../environments/environment';

export interface RegistroUser {
  id_usuario: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  confirmPassword?: string; // Solo para UI, no se envía al backend
  telefono: string;
  estado: string;
  ciudad: string;
  direccion: string;
  edad: number | null;
  curp: string;
  rfc: string;
  grado_estudios: string;
  terminos_condiciones: boolean;
}

export interface PerfilUsuarioUI {
  first_name: string;
  last_name: string;
  email: string;
  telefono: string;
  estado: string;
  ciudad: string;
  edad: number | null;

  // extras para UI
  codigo?: string;
  fecha_registro?: string; // ISO
  photoUrl?: string;
  rolEtiqueta?: string; // ej. "DOCENTE BUAP"
}

export type RegistroErrors = Partial<Record<keyof RegistroUser, string>>;

@Injectable({
  providedIn: 'root',
})
export class UsuariosService {
  constructor(
    private readonly http: HttpClient,
    private validatorService: ValidatorService,
    private errorsService: ErrorsService
  ) {}

  /* =========================================================
     1) ESQUEMA (modelo base)
     ========================================================= */
  public esquemaUser(): RegistroUser {
    return {
      id_usuario: '',
    first_name: '',
    last_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    telefono: '',
    estado: '',
    ciudad: '',
    direccion: '',
    edad: null,
    curp: '',
    rfc: '',
    grado_estudios: '',
    terminos_condiciones: false
    };
  }

  /* =========================================================
     2) VALIDACIÓN (centralizada)
     ========================================================= */

  public validarUsuario(user: RegistroUser): RegistroErrors {
    const errors: RegistroErrors = {};

    if (!user.first_name?.trim()) { //La funcion quita los espacios en blanco al inicio y al final, y verifica que no esté vacío
      errors.first_name = 'El nombre es obligatorio.';
    }

    if (!user.last_name?.trim()) {
      errors.last_name = 'Los apellidos son obligatorios.';
    }

    if (!user.email?.trim()) {
      errors.email = 'El correo electrónico es obligatorio.';
    } else if (!this.validatorService.email(user.email)) {
      errors.email = 'El correo electrónico no tiene un formato válido.';
    }

    if (!user.password?.trim()) {
      errors.password = 'La contraseña es obligatoria.';
    } else if (user.password.trim().length < 6) {
      errors.password = 'La contraseña debe tener al menos 6 caracteres.';
    }
    if (!user.confirmPassword?.trim()) {
      errors.confirmPassword = 'Debe confirmar la contraseña.';
    }
    else if (user.password !== user.confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden.';
    }

    if (!user.telefono?.trim()) {
      errors.telefono = 'El teléfono es obligatorio.';
    } else if (!this.validatorService.phoneMX(user.telefono)) {
      errors.telefono = 'El teléfono debe contener 10 dígitos.';
    }

    if (!user.ciudad?.trim()) {
      errors.ciudad = 'La ciudad es obligatoria.';
    }

    if (user.edad === null || user.edad === undefined) {
      errors.edad = 'Seleccione una edad.';
    }

    //validación del ID del usuario ...
    if (!user.id_usuario?.trim()) {
      errors.id_usuario = 'El ID de usuario es obligatorio.';
    } else if (!this.validatorService.idUsuario(user.id_usuario)) {
      errors.id_usuario = 'El ID debe ser alfanumérico de 4 a 8 caracteres sin espacios.';
    }
    //Validación del Estado
    if (!user.estado?.trim()) {
      errors.estado = 'Debe seleccionar un estado.';
    }

    //Validación de Dirección
    if (!user.direccion?.trim()) {
      errors.direccion = 'La dirección es obligatoria.';
    }
    //Validación de Grado de Estudios
    if (!user.grado_estudios?.trim()) {
        errors.grado_estudios = 'Seleccione un grado de estudios.';
      }


    //Validación de CURP (18 caracteres, formato específico)
    if (!user.curp?.trim()) {
      errors.curp = 'La CURP es obligatoria.';
    } else if (!this.validatorService.curp(user.curp)) {
      errors.curp = 'La CURP debe tener un formato válido (18 caracteres).';
    }

    // Validación de RFC (13 caracteres, formato específico)
    if (!user.rfc?.trim()) {
      errors.rfc = 'El RFC es obligatorio.';
    } else if (!this.validatorService.rfc(user.rfc)) {
      errors.rfc = 'El RFC debe tener un formato válido (13 caracteres).';
    }

    // Importante: esta validación la pide su UI
    if (!user.terminos_condiciones) {
      errors.terminos_condiciones = 'Debe aceptar los términos y condiciones.';
    }
    return errors;
  }

  /* =========================================================
     3) HTTP: REGISTRO DE USUARIO
     - Registro va aquí (no en Facade)
     - Tipado: recibe RegistroUser
     - Devuelve Observable para usar subscribe()
     ========================================================= */

  public registrarUser(user: RegistroUser): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http
      .post<any>(`${environment.url_api}/users/`, user, { headers })
      .pipe(
        catchError((error: HttpErrorResponse) => {
          // Ajuste fino según cómo responda su API
          const message =
            (typeof error.error === 'string' ? error.error : error.error?.message) ||
            error.message ||
            'No se pudo registrar el usuario.';

          return throwError(() => new Error(message));
        })
      );
  }
  /* =========================================================
     4) UI: PERFIL DUMMY (solo maquetación)
     ========================================================= */
  public getPerfilDummy(): PerfilUsuarioUI {
    return {
      first_name: 'Luis Yael',
      last_name: 'Méndez Sánchez',
      email: 'luis.mendezsanchez@correo.buap.mx',
      telefono: '2211908923',
      estado: 'Puebla',
      ciudad: 'Puebla',
      edad: 30,

      codigo: 'CARDUC-2026-LYMS-001',
      fecha_registro: '2026-02-09T12:00:00.000Z',
      photoUrl: 'assets/images/avatar.png',
      rolEtiqueta: 'DOCENTE BUAP',
    };
  }
}
