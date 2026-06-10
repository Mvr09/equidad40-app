# Modelo IET-P inicial

Este prototipo calcula un indice explicable de equidad terapeutica del paciente, IET-P, con datos sinteticos.

## Formula

```text
IETP = 0.40 * IC + 0.30 * IBE + 0.10 * IE + 0.20 * IS + corrector_equidad
```

Todos los subindices se limitan a valores entre 0 y 100. El IET-P final tambien queda entre 0 y 100.

## Subindices

- IC, necesidad clinica: gravedad, progresion, hospitalizaciones y demora.
- IBE, beneficio esperado: biomarcadores, adherencia y gravedad. Si el dataset trae `beneficio_esperado`, se usa directamente.
- IE, sostenibilidad/informacion economica: coste estimado y visitas previstas, con peso bajo para evitar que el coste excluya por si solo.
- IS, desventaja social y territorial: vulnerabilidad social, ruralidad, distancia y demora.

## Corrector de equidad

Suma 10 puntos si existe alta vulnerabilidad social, alta ruralidad, distancia elevada al centro o falta de seguimiento.

## Rutas recomendadas

- 75 o mas: Comite prioritario.
- 60 a 74.9: Valoracion preferente.
- 40 a 59.9: Seguimiento estrecho.
- Menos de 40: Ruta habitual.

## Limites

El modelo es docente y sintetico. No estima beneficio clinico real, supervivencia, respuesta terapeutica ni coste-efectividad. Cualquier uso en un entorno real exigiria validacion clinica, auditoria de sesgos, gobierno de datos y supervision humana.
