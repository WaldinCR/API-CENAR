# API-CENAR
API REST de AppCenar con Node.js, Express, MongoDB y JWT

## Revisión requerida de pull requests

El workflow `Reviewer approval gate` aplica estas reglas y publica el check `Reviewer approval policy`:

- Los PRs de `WaldinCR` necesitan una aprobación vigente de `walcito`.
- Los PRs de `danielmedinabatistas01` o `FranklinJoseBaez` necesitan una aprobación vigente de `WaldinCR`.
- Los PRs de cualquier otro autor no pasan la revisión.

Solo cuenta la última revisión enviada por la persona autorizada; debe estar en estado `APPROVED` y corresponder al commit HEAD actual del PR. Una revisión descartada, reemplazada por un estado posterior o hecha sobre un commit anterior no cuenta.

El workflow no descarga ni ejecuta código del PR y solo tiene permiso de lectura de PRs. Para exigirlo, agrega **Reviewer approval policy** como verificación requerida en la regla de protección de la rama de destino (por ejemplo, `main`), conservando el resto de la configuración existente. La protección de ramas no se modifica desde este repositorio.
