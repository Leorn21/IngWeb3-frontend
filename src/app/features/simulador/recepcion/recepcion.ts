import { Component, computed, effect, inject, input, output } from '@angular/core';
import { FormArray, NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { OrdenSap } from '../../../core/api/circuito.models';
import { alMenosUno } from '../../../shared/formularios/validadores';

const MAXIMO_CISTERNAS = 6;

/**
 * Formulario de la orden que manda SAP (punto 1). Solo valida y emite la orden: no conoce la API. El simulador la
 * envía y, si el back la rechaza, le pasa el mensaje para mostrarlo (debajo del número si es una orden repetida).
 */
@Component({
  selector: 'app-recepcion',
  imports: [
    ReactiveFormsModule,
    MatButtonModule,
    MatFormFieldModule,
    MatIconModule,
    MatInputModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
  ],
  templateUrl: './recepcion.html',
  styleUrl: './recepcion.scss',
})
export class Recepcion {
  private readonly fb = inject(NonNullableFormBuilder);

  /** Mientras el simulador espera la respuesta del back. */
  readonly enviando = input(false);
  /** Mensaje del back si rechazó la orden. */
  readonly error = input<string | null>(null);
  readonly enviar = output<OrdenSap>();

  protected readonly maximoCisternas = MAXIMO_CISTERNAS;
  /** "Ya existe la orden número N": va debajo del número; el resto, en el aviso de arriba. */
  private readonly ordenRepetida = computed(() => /ya existe la orden/i.test(this.error() ?? ''));
  protected readonly errorGeneral = computed(() => (this.ordenRepetida() ? null : this.error()));

  readonly form = this.fb.group({
    numeroOrden: [
      null as number | null,
      [Validators.required, Validators.min(1), Validators.pattern(/^\d+$/)],
    ],
    fechaCargaPrevista: ['', Validators.required],
    preset: [null as number | null, [Validators.required, Validators.min(1)]],
    camion: this.fb.group(
      {
        codigoExterno: [''],
        patente: [''],
        descripcion: [''],
        cisternas: this.fb.array([this.nuevaCisterna()]),
      },
      { validators: alMenosUno('codigoExterno', 'patente') },
    ),
    chofer: this.fb.group(
      {
        codigoExterno: [''],
        nombre: ['', Validators.required],
        apellido: ['', Validators.required],
        documento: [''],
      },
      { validators: alMenosUno('codigoExterno', 'documento') },
    ),
    cliente: this.fb.group({
      codigoExterno: ['', Validators.required],
      razonSocial: ['', Validators.required],
      contacto: [''],
    }),
    producto: this.fb.group({
      codigoExterno: ['', Validators.required],
      nombre: ['', Validators.required],
      descripcion: [''],
    }),
  });

  protected get cisternas(): FormArray {
    return this.form.controls.camion.controls.cisternas;
  }

  constructor() {
    effect(() => {
      const error = this.error();
      if (error && this.ordenRepetida()) {
        this.form.controls.numeroOrden.setErrors({ servidor: error });
        this.form.controls.numeroOrden.markAsTouched();
      }
    });
  }

  protected agregarCisterna(): void {
    if (this.cisternas.length < MAXIMO_CISTERNAS) {
      this.cisternas.push(this.nuevaCisterna(`Cisterna ${this.cisternas.length + 1}`));
      this.form.markAsDirty();
    }
  }

  protected quitarCisterna(indice: number): void {
    if (this.cisternas.length > 1) {
      this.cisternas.removeAt(indice);
      this.form.markAsDirty();
    }
  }

  /**
   * Completa el formulario con una orden de prueba. Los códigos externos son siempre los mismos: SAP sincroniza
   * el camión, el chofer, el cliente y el producto en lugar de crear otros. El número de orden sale de la hora,
   * para que no se repita.
   */
  protected cargarEjemplo(): void {
    const manana = new Date();
    manana.setDate(manana.getDate() + 1);
    manana.setHours(8, 0, 0, 0);
    while (this.cisternas.length > 2) {
      this.cisternas.removeAt(this.cisternas.length - 1);
    }
    while (this.cisternas.length < 2) {
      this.cisternas.push(this.nuevaCisterna());
    }
    this.form.setValue({
      numeroOrden: Number(String(Date.now()).slice(-7)),
      fechaCargaPrevista: aTextoLocal(manana),
      preset: 10000,
      camion: {
        codigoExterno: 'SAP-CAM-01',
        patente: 'AB123CD',
        descripcion: 'Scania',
        cisternas: [
          { nombre: 'Cisterna 1', capacidadLitros: 10000 },
          { nombre: 'Cisterna 2', capacidadLitros: 5000 },
        ],
      },
      chofer: {
        codigoExterno: 'SAP-CHO-01',
        nombre: 'Juan',
        apellido: 'Pérez',
        documento: '30111222',
      },
      cliente: {
        codigoExterno: 'SAP-CLI-01',
        razonSocial: 'Refinor SRL',
        contacto: 'compras@refinor.com',
      },
      producto: { codigoExterno: 'SAP-PRO-01', nombre: 'Propano', descripcion: 'GLP propano' },
    });
    this.form.markAsDirty();
  }

  protected confirmar(): void {
    if (this.enviando()) {
      return;
    }
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.enviar.emit({
      numeroOrden: Number(v.numeroOrden),
      fechaCargaPrevista: v.fechaCargaPrevista,
      preset: Number(v.preset),
      camion: {
        codigoExterno: textoONull(v.camion.codigoExterno),
        patente: textoONull(v.camion.patente)?.toUpperCase() ?? null,
        descripcion: textoONull(v.camion.descripcion),
        cisternas: v.camion.cisternas.map(
          (c: { nombre: string; capacidadLitros: number | null }) => ({
            nombre: c.nombre.trim(),
            capacidadLitros: Number(c.capacidadLitros),
          }),
        ),
      },
      chofer: {
        codigoExterno: textoONull(v.chofer.codigoExterno),
        nombre: v.chofer.nombre.trim(),
        apellido: v.chofer.apellido.trim(),
        documento: textoONull(v.chofer.documento),
      },
      cliente: {
        codigoExterno: v.cliente.codigoExterno.trim(),
        razonSocial: v.cliente.razonSocial.trim(),
        contacto: textoONull(v.cliente.contacto),
      },
      producto: {
        codigoExterno: v.producto.codigoExterno.trim(),
        nombre: v.producto.nombre.trim(),
        descripcion: textoONull(v.producto.descripcion),
      },
    });
  }

  private nuevaCisterna(nombre = 'Cisterna 1') {
    return this.fb.group({
      nombre: [nombre, Validators.required],
      capacidadLitros: [null as number | null, [Validators.required, Validators.min(1)]],
    });
  }
}

function textoONull(texto: string): string | null {
  const limpio = texto.trim();
  return limpio === '' ? null : limpio;
}

/** "2026-12-15T08:00": el formato del input datetime-local y el que acepta el back (sin zona horaria). */
function aTextoLocal(fecha: Date): string {
  const dos = (n: number) => String(n).padStart(2, '0');
  return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}T${dos(fecha.getHours())}:${dos(fecha.getMinutes())}`;
}
